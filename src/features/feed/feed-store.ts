import type { Filter } from "nostr-tools/filter";
import type { NostrEvent } from "nostr-tools/pure";
import { normalizeURL } from "nostr-tools/utils";

import { parseReportEvent, type Report } from "@/features/reports/report-event";
import {
  isPublished,
  publishToRelays,
  type PublishTransport,
  type RelayOutcome,
} from "@/features/publish/relay-publisher";
import { APP_TAG, REPORT_KIND } from "@/features/reports/schema";

import type { ReportCache } from "./report-cache";
import { latestPerAuthor, ReportIndex, type IndexChange } from "./report-index";

export interface RelayConnection {
  url: string;
  isConnected: boolean;
}

export interface FeedSnapshot {
  isLoading: boolean;
  reports: Report[];
  history: Report[];
  liveReports: Report[];
  relays: RelayConnection[];
  cacheIssue: string | null;
}

export interface RelayTransport extends PublishTransport {
  subscribeMany(
    relays: string[],
    filter: Filter,
    handlers: {
      onevent: (event: NostrEvent) => void;
      oneose: () => void;
      maxWait?: number;
    },
  ): { close: () => void };
  listConnectionStatus(): Map<string, boolean>;
}

export interface FeedStoreOptions {
  /** Relays to read from. */
  relays: string[];
  /** Relays to publish to; defaults to the read relays. */
  writeRelays?: string[];
  transport: RelayTransport;
  cache: ReportCache;
  minPowBits?: number;
}

export const REPORT_FILTER: Filter = {
  kinds: [REPORT_KIND],
  "#t": [APP_TAG],
  limit: 1000,
};
const MAX_WAIT_MS = 6000;
const STATUS_POLL_MS = 2000;
const EMIT_DELAY_MS = 50;
const MAX_LIVE_REPORTS = 10;
const QUERY_WAIT_MS = 4000;

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class FeedStore {
  private readonly index = new ReportIndex();
  private readonly listeners = new Set<() => void>();
  private snapshot: FeedSnapshot;
  private emitTimer: ReturnType<typeof setTimeout> | null = null;
  private live: Report[] = [];
  private stopHandlers: Array<() => void> = [];
  private readonly options: FeedStoreOptions;

  constructor(options: FeedStoreOptions) {
    this.options = options;
    this.snapshot = {
      isLoading: true,
      reports: [],
      history: [],
      liveReports: [],
      relays: this.allRelays().map((url) => ({ url, isConnected: false })),
      cacheIssue: null,
    };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): FeedSnapshot => this.snapshot;

  start(): () => void {
    void this.loadCache();
    const subscription = this.options.transport.subscribeMany(
      this.options.relays,
      REPORT_FILTER,
      {
        onevent: (event) => this.ingest(event),
        oneose: () => this.finishLoading(),
        maxWait: MAX_WAIT_MS,
      },
    );
    const statusTimer = setInterval(() => this.refreshRelays(), STATUS_POLL_MS);
    this.stopHandlers = [
      () => subscription.close(),
      () => clearInterval(statusTimer),
    ];
    return () => this.stop();
  }

  async publish(
    event: NostrEvent,
    onOutcome: (outcome: RelayOutcome) => void,
  ): Promise<RelayOutcome[]> {
    const { writeRelays, relays, transport } = this.options;
    const outcomes = await publishToRelays(
      event,
      { relays: writeRelays ?? relays, transport },
      onOutcome,
    );
    if (isPublished(outcomes)) this.ingest(event);
    return outcomes;
  }

  /** One-off read of stored events, e.g. someone's curation lists. */
  query(filter: Filter): Promise<NostrEvent[]> {
    const events: NostrEvent[] = [];
    let isDone = false;
    let subscription: { close: () => void } | null = null;
    return new Promise((resolve) => {
      const finish = () => {
        if (isDone) return;
        isDone = true;
        clearTimeout(timer);
        subscription?.close();
        resolve(events);
      };
      const timer = setTimeout(finish, QUERY_WAIT_MS);
      subscription = this.options.transport.subscribeMany(
        this.options.relays,
        filter,
        {
          onevent: (event) => events.push(event),
          oneose: finish,
          maxWait: QUERY_WAIT_MS,
        },
      );
      if (isDone) subscription.close();
    });
  }

  stop(): void {
    this.stopHandlers.forEach((handler) => handler());
    this.stopHandlers = [];
    if (this.emitTimer) clearTimeout(this.emitTimer);
  }

  private async loadCache(): Promise<void> {
    try {
      const events = await this.options.cache.load();
      events.forEach((event) => this.addEvent(event));
      this.scheduleEmit();
    } catch (error) {
      this.update({
        cacheIssue: `Couldn't read cached reports: ${describe(error)}`,
      });
    }
  }

  private ingest(event: NostrEvent): void {
    const { report, change } = this.addEvent(event);
    if (!report || change === "duplicate") return;
    void this.persist(event);
    const isLive = change === "current" && !this.snapshot.isLoading;
    if (isLive) this.live = [report, ...this.live].slice(0, MAX_LIVE_REPORTS);
    this.scheduleEmit();
  }

  private addEvent(event: NostrEvent): {
    report: Report | null;
    change: IndexChange | null;
  } {
    const result = parseReportEvent(event, this.options.minPowBits);
    if (!result.ok) return { report: null, change: null };
    return { report: result.report, change: this.index.add(result.report) };
  }

  private async persist(event: NostrEvent): Promise<void> {
    try {
      await this.options.cache.save([event]);
    } catch (error) {
      this.update({ cacheIssue: `Couldn't cache reports: ${describe(error)}` });
    }
  }

  private finishLoading(): void {
    this.refreshRelays();
    this.update({ isLoading: false, ...this.indexed() });
  }

  private refreshRelays(): void {
    const status = this.options.transport.listConnectionStatus();
    const relays = this.allRelays().map((url) => ({
      url,
      isConnected: status.get(normalizeURL(url)) === true,
    }));
    const hasChanged = relays.some(
      (relay, i) => relay.isConnected !== this.snapshot.relays[i]?.isConnected,
    );
    if (hasChanged) this.update({ relays });
  }

  private scheduleEmit(): void {
    this.emitTimer ??= setTimeout(() => {
      this.emitTimer = null;
      this.update(this.indexed());
    }, EMIT_DELAY_MS);
  }

  private indexed(): Pick<FeedSnapshot, "reports" | "history" | "liveReports"> {
    const history = this.index.history();
    const allowed = new Set(history.map((report) => report.id));
    return {
      reports: latestPerAuthor(history),
      history,
      liveReports: this.live.filter((report) => allowed.has(report.id)),
    };
  }

  private allRelays(): string[] {
    const { relays, writeRelays = [] } = this.options;
    return [...new Set([...relays, ...writeRelays])];
  }

  private update(changes: Partial<FeedSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    this.listeners.forEach((listener) => listener());
  }
}
