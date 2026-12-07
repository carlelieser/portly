import {
  finalizeEvent,
  generateSecretKey,
  type NostrEvent,
} from "nostr-tools/pure";

import type { Filter } from "nostr-tools/filter";

import { buildReportEvent } from "@/features/reports/report-event";
import { REPORT_KIND } from "@/features/reports/schema";
import type { ReportInput } from "@/features/reports/schema";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import type { ReportCache } from "../report-cache";
import { FeedStore, type RelayTransport } from "../feed-store";

type Handlers = Parameters<RelayTransport["subscribeMany"]>[2];

export class FakeTransport implements RelayTransport {
  handlers: Handlers | null = null;
  queries: Array<{ filter: Filter; handlers: Handlers }> = [];
  isClosed = false;
  connected = new Map<string, boolean>();
  published: NostrEvent[] = [];
  answers: Array<string | Error> = [];

  subscribeMany(_relays: string[], filter: Filter, handlers: Handlers) {
    // The feed asks for reports by topic; other queries share the kind.
    const isFeed =
      filter.kinds?.includes(REPORT_KIND) === true && "#t" in filter;
    if (!isFeed) {
      this.queries.push({ filter, handlers });
      return { close: () => {} };
    }
    this.handlers = handlers;
    return { close: () => (this.isClosed = true) };
  }

  /** Answers the oldest open query with these events, then EOSE. */
  answerQuery(events: NostrEvent[]): void {
    const query = this.queries.shift();
    events.forEach((event) => query?.handlers.onevent(event));
    query?.handlers.oneose();
  }

  publish(relays: string[], event: NostrEvent): Promise<string>[] {
    this.published.push(event);
    return relays.map((_url, i) => {
      const answer = this.answers[i] ?? "";
      return answer instanceof Error
        ? Promise.reject(answer)
        : Promise.resolve(answer);
    });
  }

  listConnectionStatus(): Map<string, boolean> {
    return this.connected;
  }

  emit(event: NostrEvent): void {
    this.handlers?.onevent(JSON.parse(JSON.stringify(event)) as NostrEvent);
  }

  eose(): void {
    this.handlers?.oneose();
  }
}

export class MemoryCache implements ReportCache {
  saved: NostrEvent[] = [];
  failure: Error | null = null;

  constructor(initial: NostrEvent[] = []) {
    this.saved = [...initial];
  }

  async load(): Promise<NostrEvent[]> {
    if (this.failure) throw this.failure;
    return [...this.saved];
  }

  async save(events: NostrEvent[]): Promise<void> {
    if (this.failure) throw this.failure;
    this.saved.push(...events);
  }
}

export interface SignedReportOptions {
  secretKey?: Uint8Array;
  createdAt?: number;
  changes?: Partial<ReportInput>;
}

export function signedReport({
  secretKey,
  createdAt = 1_765_000_000,
  changes,
}: SignedReportOptions = {}) {
  return finalizeEvent(
    buildReportEvent({ ...VALID_REPORT, ...changes }, createdAt),
    secretKey ?? generateSecretKey(),
  );
}

export function fakeFeedStore(relays: string[] = ["wss://one.example"]) {
  const transport = new FakeTransport();
  const cache = new MemoryCache();
  const store = new FeedStore({ relays, transport, cache, minPowBits: 0 });
  return { store, transport, cache };
}
