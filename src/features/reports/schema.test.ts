import { describe, expect, it } from "vitest";

import { LIMITS, linkProblem, reportInputSchema } from "./schema";
import { VALID_REPORT } from "./testing/report-fixtures";

function issuesFor(input: unknown): Record<string, string> {
  const result = reportInputSchema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
}

describe("reportInputSchema", () => {
  it("accepts a complete valid report", () => {
    expect(reportInputSchema.safeParse(VALID_REPORT).success).toBe(true);
  });

  it("trims text fields", () => {
    const parsed = reportInputSchema.parse({
      ...VALID_REPORT,
      game: "  Sonic Mania  ",
    });

    expect(parsed.game).toBe("Sonic Mania");
  });

  it("treats blank optional fields as absent", () => {
    const parsed = reportInputSchema.parse({
      ...VALID_REPORT,
      platformName: "",
      version: "  ",
      notes: "",
    });

    expect(parsed.platformName).toBeUndefined();
    expect(parsed.version).toBeUndefined();
    expect(parsed.notes).toBeUndefined();
  });

  it("names the missing choice", () => {
    expect(issuesFor({ ...VALID_REPORT, platform: "" })).toMatchObject({
      platform: "Choose a platform",
    });
  });

  it.each(["game", "project", "title", "link"] as const)(
    "requires %s",
    (field) => {
      expect(issuesFor({ ...VALID_REPORT, [field]: " " })).toHaveProperty(
        field,
      );
    },
  );

  it("rejects names with no letters or numbers", () => {
    expect(issuesFor({ ...VALID_REPORT, game: "!!!" })).toEqual({
      game: "Must contain letters or numbers",
    });
  });

  it.each([
    ["game", LIMITS.game],
    ["title", LIMITS.title],
    ["issues", LIMITS.issues],
  ] as const)("limits %s to %i characters", (field, max) => {
    expect(issuesFor({ ...VALID_REPORT, [field]: "a".repeat(max) })).toEqual(
      {},
    );
    expect(
      issuesFor({ ...VALID_REPORT, [field]: "a".repeat(max + 1) }),
    ).toHaveProperty(field);
  });

  it("rejects unknown statuses, platforms, and project types", () => {
    const issues = issuesFor({
      ...VALID_REPORT,
      status: "done",
      platform: "n64",
      projectType: "rom",
    });

    expect(Object.keys(issues).sort()).toEqual([
      "platform",
      "projectType",
      "status",
    ]);
  });

  it("requires the original-files confirmation", () => {
    expect(
      issuesFor({ ...VALID_REPORT, requiresOriginalFiles: false }),
    ).toHaveProperty("requiresOriginalFiles");
  });

  it("requires a platform name only for other platforms", () => {
    expect(issuesFor({ ...VALID_REPORT, platform: "other" })).toEqual({
      platformName: "Name the platform",
    });
    expect(
      issuesFor({ ...VALID_REPORT, platform: "other", platformName: "Saturn" }),
    ).toEqual({});
    expect(
      issuesFor({ ...VALID_REPORT, platformName: "Saturn" }),
    ).toHaveProperty("platformName");
  });
});

describe("linkProblem", () => {
  it.each([
    "https://github.com/owner/repo",
    "https://git.sr.ht/~owner/repo",
    "https://git.example.org/owner/repo",
    "https://forgejo.my-port.dev/team/port",
    "https://example.com/blog/2024/progress-update.html",
  ])("allows %s", (link) => {
    expect(linkProblem(link)).toBeNull();
  });

  const LOCAL = "Links must point to a public website, not a local address";

  it.each([
    ["not a url", "Enter a full URL starting with https://"],
    ["http://github.com/owner/repo", "Links must use https://"],
    [
      "https://user:pass@github.com/owner/repo",
      "Links can't contain a username or password",
    ],
    ["https://localhost/repo", LOCAL],
    ["https://192.168.1.20/repo", LOCAL],
    ["https://0x7f.1/repo", LOCAL],
    ["https://[::1]/repo", LOCAL],
    ["https://nas.local/repo", LOCAL],
    ["https://git.corp.internal/repo", LOCAL],
    ["https://intranet/repo", LOCAL],
    [
      "https://example.com/files/rom.zip",
      "Link to the project's page, not a file download (.zip)",
    ],
    [
      "https://raw.githubusercontent.com/owner/repo/main/game.ISO",
      "Link to the project's page, not a file download (.iso)",
    ],
    [
      "https://example.org/dl/title.nsp?mirror=2",
      "Link to the project's page, not a file download (.nsp)",
    ],
  ])("rejects %s", (link, message) => {
    expect(linkProblem(link)).toEqual(message);
  });
});
