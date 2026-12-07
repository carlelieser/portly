import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { portIdFor } from "@/features/reports/port-id";
import type { Report } from "@/features/reports/report-event";
import {
  PLATFORMS,
  PROJECT_TYPES,
  reportInputSchema,
  type Platform,
  type ProjectType,
  type ReportInput,
} from "@/features/reports/schema";
import { slugify } from "@/features/reports/slug";
import type { PortStatus } from "@/features/reports/status";

export interface ReportDraft {
  game: string;
  platform: Platform | "";
  platformName: string;
  project: string;
  projectType: ProjectType | "";
  status: PortStatus | "";
  title: string;
  link: string;
  version: string;
  issues: string;
  notes: string;
  requiresOriginalFiles: boolean;
}

export const EMPTY_DRAFT: ReportDraft = {
  game: "",
  platform: "",
  platformName: "",
  project: "",
  projectType: "",
  status: "",
  title: "",
  link: "",
  version: "",
  issues: "",
  notes: "",
  requiresOriginalFiles: false,
};

export const draftResolver = zodResolver(
  reportInputSchema,
) as unknown as Resolver<ReportDraft, unknown, ReportInput>;

function oneOf<T extends string>(options: readonly T[], value: string | null) {
  return options.find((option) => option === value) ?? "";
}

export function draftFromParams(params: URLSearchParams): ReportDraft {
  return {
    ...EMPTY_DRAFT,
    game: params.get("game") ?? "",
    platform: oneOf(PLATFORMS, params.get("platform")),
    platformName: params.get("platformName") ?? "",
    project: params.get("project") ?? "",
    projectType: oneOf(PROJECT_TYPES, params.get("type")),
  };
}

export function draftPortId(draft: ReportDraft): string | null {
  const { game, platform, platformName, project } = draft;
  if (platform === "") return null;
  const hasNames = slugify(game) !== "" && slugify(project) !== "";
  const hasPlatformName = platform !== "other" || slugify(platformName) !== "";
  if (!hasNames || !hasPlatformName) return null;
  return portIdFor({ game, platform, platformName, project });
}

export function previewReport(draft: ReportDraft, pubkey: string): Report {
  const platformName = draft.platform ? draft.platformName : "Platform";
  return {
    id: "preview",
    pubkey,
    createdAt: Math.floor(Date.now() / 1000),
    portId: draftPortId(draft) ?? "",
    game: draft.game.trim() || "Game",
    platform: draft.platform || "other",
    platformName: platformName.trim() || undefined,
    project: draft.project.trim() || "Project",
    projectType: draft.projectType || "source-port",
    status: draft.status || "planned",
    title: draft.title.trim() || "Headline",
    link: draft.link.trim(),
    requiresOriginalFiles: true,
  };
}

export function knownGames(reports: Report[]): string[] {
  const bySlug = new Map(
    reports.map((report) => [slugify(report.game), report.game]),
  );
  return [...bySlug.values()].sort((a, b) => a.localeCompare(b));
}
