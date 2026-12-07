import { describe, expect, it } from "vitest";

import type { FeedSnapshot } from "@/features/feed/feed-store";
import type { Report } from "@/features/reports/report-event";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import { featuredPort, landingStats, latestPorts } from "./landing-data";

const NOW = 2_000_000_000;
const DAY = 24 * 60 * 60;

function report(id: string, portId: string, createdAt: number): Report {
  return {
    ...VALID_REPORT,
    id,
    pubkey: id.repeat(64).slice(0, 64),
    portId,
    createdAt,
  };
}

function feed(reports: Report[], history: Report[] = reports): FeedSnapshot {
  return {
    isLoading: false,
    reports,
    history,
    liveReports: [],
    relays: [
      { url: "wss://a.example", isConnected: true },
      { url: "wss://b.example", isConnected: false },
    ],
    cacheIssue: null,
  };
}

describe("landingStats", () => {
  it("counts ports, every valid report, and connected relays", () => {
    const current = [
      report("a", "p1", NOW),
      report("b", "p1", NOW),
      report("c", "p2", NOW),
    ];
    const replaced = report("d", "p2", NOW - DAY);

    expect(landingStats(feed(current, [...current, replaced]))).toEqual({
      ports: 2,
      reports: 4,
      relaysOnline: 1,
    });
  });
});

describe("latestPorts", () => {
  it("lists one entry per port, most recently updated first", () => {
    const reports = [
      report("a", "old", NOW - DAY),
      report("b", "new", NOW),
      report("c", "old", NOW - 2 * DAY),
    ];

    expect(latestPorts(feed(reports)).map((port) => port.portId)).toEqual([
      "new",
      "old",
    ]);
  });
});

describe("featuredPort", () => {
  it("picks the port with the most reports this week", () => {
    const reports = [
      report("a", "busy", NOW - DAY),
      report("b", "busy", NOW - 2 * DAY),
      report("c", "quiet", NOW),
      report("d", "stale", NOW - 30 * DAY),
      report("e", "stale", NOW - 31 * DAY),
      report("f", "stale", NOW - 32 * DAY),
    ];

    expect(featuredPort(feed(reports), { now: NOW })?.portId).toBe("busy");
  });

  it("is empty when nothing happened this week", () => {
    expect(
      featuredPort(feed([report("a", "stale", NOW - 30 * DAY)]), { now: NOW }),
    ).toBeNull();
  });
});
