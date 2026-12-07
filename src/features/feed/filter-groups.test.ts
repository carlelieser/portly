import { describe, expect, it } from "vitest";

import { EMPTY_FILTERS } from "./feed-filters";
import {
  activeFilterCount,
  ANY,
  changeFor,
  FILTER_GROUPS,
  groupValue,
} from "./filter-groups";

describe("filter groups", () => {
  it("offers platform, type, status, then sort", () => {
    expect(FILTER_GROUPS.map((group) => group.key)).toEqual([
      "platform",
      "projectType",
      "status",
      "sort",
    ]);
  });

  it("clears a filter when 'any' is chosen", () => {
    expect(changeFor("platform", "pc-linux")).toEqual({ platform: "pc-linux" });
    expect(changeFor("platform", ANY)).toEqual({ platform: null });
  });

  it("never clears the sort", () => {
    expect(changeFor("sort", "game")).toEqual({ sort: "game" });
  });

  it("shows 'any' for an unset filter", () => {
    expect(groupValue(EMPTY_FILTERS, "status")).toBe(ANY);
    expect(groupValue({ ...EMPTY_FILTERS, status: "playable" }, "status")).toBe(
      "playable",
    );
  });

  it("counts narrowing filters but not the sort", () => {
    expect(activeFilterCount({ ...EMPTY_FILTERS, sort: "game" })).toBe(0);
    expect(
      activeFilterCount({
        ...EMPTY_FILTERS,
        platform: "pc-linux",
        status: "planned",
      }),
    ).toBe(2);
  });
});
