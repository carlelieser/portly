import { describe, expect, it } from "vitest";

import { relayHealth } from "./relay-health";

describe("relayHealth", () => {
  it.each([
    [{ connected: 0, total: 0 }, "unconfigured"],
    [{ connected: 0, total: 6 }, "offline"],
    [{ connected: 2, total: 6 }, "degraded"],
    [{ connected: 3, total: 6 }, "healthy"],
    [{ connected: 2, total: 2 }, "healthy"],
  ] as const)("%o is %s", (counts, expected) => {
    expect(relayHealth(counts)).toBe(expected);
  });
});
