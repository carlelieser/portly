import { describe, expect, it } from "vitest";

import { runStep } from "./steps.ts";

describe("runStep", () => {
  it("reports what the step did", async () => {
    expect(await runStep("Pin", null, async () => "queued")).toEqual({
      name: "Pin",
      status: "done",
      detail: "queued",
    });
  });

  it("skips without running when there's a reason", async () => {
    let ran = false;
    const result = await runStep("Pin", "not configured", async () => {
      ran = true;
      return "";
    });

    expect(result).toEqual({
      name: "Pin",
      status: "skipped",
      detail: "not configured",
    });
    expect(ran).toBe(false);
  });

  it("records a failure with its cause", async () => {
    const result = await runStep("Kubo", null, async () => {
      throw new Error("fetch failed", { cause: new Error("ECONNREFUSED") });
    });

    expect(result).toEqual({
      name: "Kubo",
      status: "failed",
      detail: "fetch failed (ECONNREFUSED)",
    });
  });
});
