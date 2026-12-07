import { z } from "zod";

import { slugify } from "./slug";
import { PORT_STATUSES } from "./status";

export const REPORT_KIND = 30078;
export const SCHEMA_VERSION = "1";
export const APP_TAG = "portly";

export const PLATFORMS = [
  "pc-windows",
  "pc-linux",
  "macos",
  "android",
  "ios",
  "web",
  "switch",
  "wii-u",
  "wii",
  "3ds",
  "ps-vita",
  "psp",
  "dreamcast",
  "other",
] as const;

export const PROJECT_TYPES = [
  "decompilation",
  "reimplementation",
  "recompilation",
  "source-port",
  "engine",
] as const;

// Changed only by app releases; see docs/architecture.md §6.
export const LINK_HOSTS = [
  "github.com",
  "gitlab.com",
  "codeberg.org",
  "sr.ht",
  "git.sr.ht",
] as const;

export const LIMITS = {
  game: 120,
  platformName: 40,
  project: 80,
  title: 140,
  version: 64,
  issues: 2000,
  notes: 2000,
} as const;

const LINK_HOST_SET: ReadonlySet<string> = new Set(LINK_HOSTS);

export function linkProblem(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "Enter a full URL starting with https://";
  }
  if (url.protocol !== "https:") return "Links must use https://";
  const hasCredentials = url.username !== "" || url.password !== "";
  if (hasCredentials) return "Links can't contain a username or password";
  if (!LINK_HOST_SET.has(url.hostname))
    return `Links must point to ${LINK_HOSTS.join(", ")}`;
  return null;
}

const trimmed = (max: number) =>
  z.string().trim().min(1, "Required").max(max, `At most ${max} characters`);
const named = (max: number) =>
  trimmed(max).refine(
    (value) => slugify(value) !== "",
    "Must contain letters or numbers",
  );
const blankAsAbsent = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
const optionalText = (max: number) =>
  z.preprocess(
    blankAsAbsent,
    z.string().trim().max(max, `At most ${max} characters`).optional(),
  );

export const reportInputSchema = z
  .object({
    game: named(LIMITS.game),
    platform: z.enum(PLATFORMS, "Choose a platform"),
    platformName: optionalText(LIMITS.platformName),
    project: named(LIMITS.project),
    projectType: z.enum(PROJECT_TYPES, "Choose a project type"),
    status: z.enum(PORT_STATUSES, "Choose a status"),
    title: trimmed(LIMITS.title),
    link: z
      .string()
      .trim()
      .superRefine((value, context) => {
        const problem = linkProblem(value);
        if (problem) context.addIssue({ code: "custom", message: problem });
      }),
    requiresOriginalFiles: z.literal(
      true,
      "Only projects that need the player's own game files can be listed",
    ),
    issues: optionalText(LIMITS.issues),
    version: optionalText(LIMITS.version),
    notes: optionalText(LIMITS.notes),
  })
  .superRefine((input, context) => {
    const isOther = input.platform === "other";
    const hasName = slugify(input.platformName ?? "") !== "";
    if (isOther && !hasName) {
      context.addIssue({
        code: "custom",
        path: ["platformName"],
        message: "Name the platform",
      });
    }
    if (!isOther && hasName) {
      context.addIssue({
        code: "custom",
        path: ["platformName"],
        message: "Only used when the platform is Other",
      });
    }
  });

export type ReportInput = z.infer<typeof reportInputSchema>;
export type Platform = (typeof PLATFORMS)[number];
export type ProjectType = (typeof PROJECT_TYPES)[number];
