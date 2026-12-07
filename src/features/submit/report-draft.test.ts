import { describe, expect, it } from "vitest";

import { submitPathFor } from "@/features/reports/paths";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import { draftFromParams } from "./report-draft";

function paramsOf(path: string): URLSearchParams {
  return new URLSearchParams(path.split("?")[1]);
}

describe("submit prefill", () => {
  it("round-trips a port's identity through the submit URL", () => {
    const report = {
      ...VALID_REPORT,
      platform: "other" as const,
      platformName: "PlayStation 2",
    };

    expect(draftFromParams(paramsOf(submitPathFor(report)))).toMatchObject({
      game: report.game,
      platform: "other",
      platformName: "PlayStation 2",
      project: report.project,
      projectType: report.projectType,
      status: "",
    });
  });

  it("ignores unknown platforms and project types", () => {
    const draft = draftFromParams(
      new URLSearchParams({ platform: "n64", type: "fan-game" }),
    );

    expect(draft).toMatchObject({ platform: "", projectType: "" });
  });
});
