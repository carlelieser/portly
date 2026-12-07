import type { FeedSnapshot } from "@/features/feed/feed-store";
import { summarizePorts, type PortSummary } from "@/features/feed/report-index";

export interface LandingStats {
  ports: number;
  reports: number;
  relaysOnline: number;
}

const WEEK_SECONDS = 7 * 24 * 60 * 60;
const MARQUEE_SIZE = 12;

export function landingStats(feed: FeedSnapshot): LandingStats {
  return {
    ports: new Set(feed.reports.map((report) => report.portId)).size,
    reports: feed.history.length,
    relaysOnline: feed.relays.filter((relay) => relay.isConnected).length,
  };
}

const NO_AUTHORS: ReadonlySet<string> = new Set();

function byUpdate(a: PortSummary, b: PortSummary): number {
  return b.updatedAt - a.updatedAt || a.portId.localeCompare(b.portId);
}

export function latestPorts(
  feed: FeedSnapshot,
  trusted = NO_AUTHORS,
): PortSummary[] {
  return summarizePorts(feed.reports, trusted)
    .sort(byUpdate)
    .slice(0, MARQUEE_SIZE);
}

/** The port with the most reports this week; newest update breaks ties. */
interface FeaturedOptions {
  trusted?: ReadonlySet<string>;
  now?: number;
}

export function featuredPort(
  feed: FeedSnapshot,
  {
    trusted = NO_AUTHORS,
    now = Math.floor(Date.now() / 1000),
  }: FeaturedOptions = {},
): PortSummary | null {
  const weekly = new Map<string, number>();
  for (const report of feed.history) {
    if (now - report.createdAt > WEEK_SECONDS) continue;
    weekly.set(report.portId, (weekly.get(report.portId) ?? 0) + 1);
  }
  const ranked = summarizePorts(feed.reports, trusted)
    .filter((port) => weekly.has(port.portId))
    .sort((a, b) => {
      const byActivity = weekly.get(b.portId)! - weekly.get(a.portId)!;
      if (byActivity !== 0) return byActivity;
      return byUpdate(a, b);
    });
  return ranked[0] ?? null;
}
