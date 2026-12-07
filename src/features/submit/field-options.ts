import type { Platform, ProjectType } from "@/features/reports/schema";

/** Shown as cards; the rest sit behind "More platforms". */
export const POPULAR_PLATFORMS: Platform[] = [
  "pc-windows",
  "pc-linux",
  "macos",
  "android",
  "ios",
  "web",
  "switch",
];

export const MORE_PLATFORMS: Platform[] = [
  "wii-u",
  "wii",
  "3ds",
  "ps-vita",
  "psp",
  "dreamcast",
  "other",
];

export const PROJECT_TYPE_DESCRIPTIONS: Record<ProjectType, string> = {
  decompilation:
    "Source rebuilt from the original binary, matching it exactly.",
  reimplementation: "Written from scratch to behave like the original.",
  recompilation: "The original binary translated to run natively.",
  "source-port": "Released source code adapted to a new platform.",
  engine: "A compatible engine that runs the original game data.",
};
