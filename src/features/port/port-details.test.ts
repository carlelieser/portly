import { describe, expect, it } from "vitest";

import type { Report } from "@/features/reports/report-event";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import { portDetails } from "./port-details";

const PORT = "portly:v1:sonic-mania:switch:sonic-mania-decomp";

function report(id: string, changes: Partial<Report>): Report {
  return {
    ...VALID_REPORT,
    id,
    pubkey: "a".repeat(64),
    createdAt: 100,
    portId: PORT,
    ...changes,
  };
}

const alice = (id: string, createdAt: number, status: Report["status"]) =>
  report(id, { pubkey: "a".repeat(64), createdAt, status });
const bob = (id: string, createdAt: number, status: Report["status"]) =>
  report(id, { pubkey: "b".repeat(64), createdAt, status });

describe("portDetails", () => {
  const aliceOld = alice("1", 100, "in-progress");
  const aliceNew = alice("3", 300, "playable");
  const bobLatest = bob("2", 200, "in-progress");
  const other = report("4", {
    portId: "portly:v1:other:web:x",
    createdAt: 400,
  });
  const feed = {
    reports: [aliceNew, bobLatest, other],
    history: [aliceOld, aliceNew, bobLatest, other],
  };

  it("uses the newest author report as the current status", () => {
    const details = portDetails(PORT, feed)!;

    expect(details.current.id).toBe("3");
    expect(details.authorReports.map((r) => r.id)).toEqual(["3", "2"]);
    expect(details.agreeingAuthors).toBe(1);
  });

  it("lists history newest first and marks status changes", () => {
    const details = portDetails(PORT, feed)!;

    expect(
      details.history.map((entry) => [entry.report.id, entry.previousStatus]),
    ).toEqual([
      ["3", "in-progress"],
      ["2", null],
      ["1", null],
    ]);
    expect(details.firstSeen).toBe(100);
  });

  it("returns null for ports with no reports", () => {
    expect(portDetails("portly:v1:none:web:none", feed)).toBeNull();
  });
});
