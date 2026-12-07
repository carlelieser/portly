import type { Report } from "@/features/reports/report-event";

export const RATE_LIMIT = { maxReports: 5, windowSeconds: 60 * 60 };

function chronologically(a: Report, b: Report): number {
  return a.createdAt - b.createdAt || a.id.localeCompare(b.id);
}

function allowedForAuthor(reports: Report[]): Report[] {
  const kept: Report[] = [];
  for (const report of [...reports].sort(chronologically)) {
    const windowStart = report.createdAt - RATE_LIMIT.windowSeconds;
    const recent = kept.filter((past) => past.createdAt > windowStart).length;
    if (recent < RATE_LIMIT.maxReports) kept.push(report);
  }
  return kept;
}

/**
 * Drops an author's reports past RATE_LIMIT.maxReports in any rolling hour.
 * Decided by timestamps, so the result doesn't depend on arrival order.
 */
export function withinRateLimit(reports: Report[]): Report[] {
  const byAuthor = new Map<string, Report[]>();
  for (const report of reports) {
    const authorReports = byAuthor.get(report.pubkey) ?? [];
    authorReports.push(report);
    byAuthor.set(report.pubkey, authorReports);
  }
  return [...byAuthor.values()].flatMap(allowedForAuthor);
}
