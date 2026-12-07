import type { Platform, ProjectType } from "./schema";

export const PLATFORM_LABELS: Record<Platform, string> = {
  "pc-windows": "Windows",
  "pc-linux": "Linux",
  macos: "macOS",
  android: "Android",
  ios: "iOS",
  web: "Web",
  switch: "Switch",
  "wii-u": "Wii U",
  wii: "Wii",
  "3ds": "3DS",
  "ps-vita": "PS Vita",
  psp: "PSP",
  dreamcast: "Dreamcast",
  other: "Other",
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  decompilation: "Decompilation",
  reimplementation: "Reimplementation",
  recompilation: "Recompilation",
  "source-port": "Source port",
  engine: "Engine",
};

export function platformLabel(report: {
  platform: Platform;
  platformName?: string;
}): string {
  return report.platformName ?? PLATFORM_LABELS[report.platform];
}
