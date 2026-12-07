import { describe, expect, it } from "vitest";

import type { Report } from "@/features/reports/report-event";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import { RATE_LIMIT, withinRateLimit } from "./rate-limit";

const HOUR = RATE_LIMIT.windowSeconds;

function report(pubkey: string, createdAt: number): Report {
  return {
    ...VALID_REPORT,
    id: `${pubkey}-${createdAt}`,
    portId: "portly:v1:doom:web:doom",
    pubkey,
    createdAt,
  };
}

function burst(pubkey: string, count: number, start = 0): Report[] {
  return Array.from({ length: count }, (_, i) => report(pubkey, start + i));
}

describe("withinRateLimit", () => {
  it("keeps the first five reports an author makes in an hour", () => {
    const kept = withinRateLimit(burst("alice", 7));

    expect(kept.map((r) => r.createdAt).sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it("gives the same result whatever order reports arrive in", () => {
    const reports = burst("alice", 8);

    const forward = withinRateLimit(reports).map((r) => r.id);
    const backward = withinRateLimit([...reports].reverse()).map((r) => r.id);

    expect(new Set(backward)).toEqual(new Set(forward));
  });

  it("allows more once the hour has passed", () => {
    const reports = [...burst("alice", 5), ...burst("alice", 2, HOUR)];

    expect(withinRateLimit(reports)).toHaveLength(7);
  });

  it("limits each author separately", () => {
    const reports = [...burst("alice", 6), ...burst("bob", 6)];

    const kept = withinRateLimit(reports);

    expect(kept.filter((r) => r.pubkey === "alice")).toHaveLength(5);
    expect(kept.filter((r) => r.pubkey === "bob")).toHaveLength(5);
  });
});
