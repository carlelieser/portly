import { describe, expect, it } from "vitest";

import { countLabel, formatCount } from "./format-count";

describe("formatCount", () => {
  it("groups thousands", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(999)).toBe("999");
    expect(formatCount(12345)).toBe("12,345");
    expect(formatCount(1234567)).toBe("1,234,567");
  });
});

describe("countLabel", () => {
  it("uses the singular only for exactly one", () => {
    expect(countLabel(1, "report", "reports")).toBe("1 report");
    expect(countLabel(0, "report", "reports")).toBe("0 reports");
    expect(countLabel(12345, "report", "reports")).toBe("12,345 reports");
  });
});
