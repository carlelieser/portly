import { describe, expect, it } from "vitest";

import type { Report } from "@/features/reports/report-event";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import {
  applyFilters,
  EMPTY_FILTERS,
  filtersFromParams,
  hasActiveFilters,
  paramsFromFilters,
  type FeedFilters,
} from "./feed-filters";
import { summarizePorts, type PortSummary } from "./report-index";

let sequence = 0;
function report(changes: Partial<Report>): Report {
  sequence += 1;
  return {
    ...VALID_REPORT,
    id: `id-${sequence}`,
    pubkey: `author-${sequence}`,
    createdAt: sequence,
    portId: `port-${changes.game ?? "x"}`,
    ...changes,
  };
}

const PORTS: PortSummary[] = summarizePorts([
  report({
    game: "Sonic Mania",
    status: "playable",
    platform: "switch",
    createdAt: 300,
  }),
  report({
    game: "Super Metroid",
    status: "complete",
    platform: "pc-linux",
    createdAt: 100,
  }),
  report({
    game: "Super Metroid",
    status: "complete",
    platform: "pc-linux",
    createdAt: 50,
  }),
  report({
    game: "Perfect Dark",
    status: "in-progress",
    projectType: "recompilation",
    platform: "web",
    createdAt: 200,
  }),
]);

function games(filters: Partial<FeedFilters>): string[] {
  return applyFilters(PORTS, { ...EMPTY_FILTERS, ...filters }).map(
    (port) => port.current.game,
  );
}

describe("summarizePorts", () => {
  it("groups reports by port with the newest as current", () => {
    const metroid = PORTS.find((port) => port.portId === "port-Super Metroid");

    expect(metroid).toMatchObject({
      reportCount: 2,
      authorCount: 2,
      updatedAt: 100,
      current: { createdAt: 100 },
    });
  });

  it("prefers a trusted author's report as current", () => {
    const older = report({ game: "Doom", createdAt: 50 });
    const newer = report({ game: "Doom", createdAt: 90 });
    const trusted = new Set([older.pubkey]);

    const [doom] = summarizePorts([older, newer], trusted);

    expect(doom).toMatchObject({ current: older, updatedAt: 90 });
  });
});

describe("applyFilters", () => {
  it("sorts by newest update by default", () => {
    expect(games({})).toEqual(["Sonic Mania", "Perfect Dark", "Super Metroid"]);
  });

  it("sorts by report count and by game name", () => {
    expect(games({ sort: "most-reports" })[0]).toBe("Super Metroid");
    expect(games({ sort: "game" })).toEqual([
      "Perfect Dark",
      "Sonic Mania",
      "Super Metroid",
    ]);
  });

  it("searches game and project names case-insensitively", () => {
    expect(games({ query: "  super " })).toEqual(["Super Metroid"]);
  });

  it("filters by status, platform, and project type together", () => {
    expect(games({ status: "complete" })).toEqual(["Super Metroid"]);
    expect(games({ platform: "switch" })).toEqual(["Sonic Mania"]);
    expect(
      games({ projectType: "recompilation", status: "in-progress" }),
    ).toEqual(["Perfect Dark"]);
    expect(games({ projectType: "recompilation", status: "complete" })).toEqual(
      [],
    );
  });
});

describe("URL params", () => {
  it("round-trips filters", () => {
    const filters: FeedFilters = {
      query: "mania",
      status: "playable",
      platform: "switch",
      projectType: "decompilation",
      sort: "game",
    };

    expect(filtersFromParams(paramsFromFilters(filters))).toEqual(filters);
  });

  it("ignores unknown values and omits defaults", () => {
    expect(
      filtersFromParams(
        new URLSearchParams("status=done&platform=n64&sort=random"),
      ),
    ).toEqual(EMPTY_FILTERS);
    expect(paramsFromFilters(EMPTY_FILTERS).toString()).toBe("");
  });

  it("knows when filters are active, ignoring sort", () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, sort: "game" })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, status: "planned" })).toBe(
      true,
    );
  });
});
