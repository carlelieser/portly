export function portPath(portId: string): string {
  return `/port/${encodeURIComponent(portId)}`;
}

export function submitPathFor(report: {
  game: string;
  platform: string;
  platformName?: string;
  project: string;
  projectType?: string;
}): string {
  const params = new URLSearchParams({
    game: report.game,
    platform: report.platform,
    project: report.project,
  });
  if (report.projectType) params.set("type", report.projectType);
  if (report.platformName) params.set("platformName", report.platformName);
  return `/submit?${params.toString()}`;
}
