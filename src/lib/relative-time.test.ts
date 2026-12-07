import { describe, expect, it } from "vitest";

import { formatRelativeTime } from "./relative-time";

const NOW_MS = 1_765_000_000_000;
const NOW = NOW_MS / 1000;

describe("formatRelativeTime", () => {
  it.each([
    [NOW - 20, "just now"],
    [NOW - 5 * 60, "5 min. ago"],
    [NOW - 3 * 3600, "3 hr. ago"],
    [NOW - 86_400, "yesterday"],
    [NOW - 14 * 86_400, "2 wk. ago"],
  ])("formats %i as %s", (timestamp, expected) => {
    expect(formatRelativeTime(timestamp, NOW_MS)).toBe(expected);
  });
});
