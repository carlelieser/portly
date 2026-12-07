import type { Report } from "@/features/reports/report-event";

import { withinRateLimit } from "./rate-limit";

export interface PortSummary {
  portId: string;
  /** The port's current report: newest trusted, else newest overall. */
  current: Report;
  updatedAt: number;
  reportCount: number;
  authorCount: number;
}

const NO_AUTHORS: ReadonlySet<string> = new Set();

function authorPortKey(report: Report): string {
  return `${report.pubkey}:${report.portId}`;
}

// NIP-01 addressable events: newest wins; equal timestamps keep the lowest id.
export function isNewer(candidate: Report, current: Report): boolean {
  if (candidate.createdAt !== current.createdAt)
    return candidate.createdAt > current.createdAt;
  return candidate.id < current.id;
}

function newest(reports: Report[]): Report {
  return reports.reduce((best, report) =>
    isNewer(report, best) ? report : best,
  );
}

/** Each author's newest report per port. */
export function latestPerAuthor(reports: Report[]): Report[] {
  const latest = new Map<string, Report>();
  for (const report of reports) {
    const key = authorPortKey(report);
    const current = latest.get(key);
    if (current === undefined || isNewer(report, current))
      latest.set(key, report);
  }
  return [...latest.values()];
}

/** docs/architecture.md §4: the newest trusted report; with none trusted, the newest. */
export function currentReport(
  reports: Report[],
  trusted: ReadonlySet<string> = NO_AUTHORS,
): Report {
  const trustedReports = reports.filter((report) => trusted.has(report.pubkey));
  return newest(trustedReports.length > 0 ? trustedReports : reports);
}

/** current: now the author's latest for its port; past: kept for history only. */
export type IndexChange = "current" | "past" | "duplicate";

export class ReportIndex {
  private readonly byAuthorPort = new Map<string, Report>();
  private readonly byId = new Map<string, Report>();

  add(report: Report): IndexChange {
    if (this.byId.has(report.id)) return "duplicate";
    this.byId.set(report.id, report);
    const key = authorPortKey(report);
    const current = this.byAuthorPort.get(key);
    const isReplacement = current === undefined || isNewer(report, current);
    if (!isReplacement) return "past";
    this.byAuthorPort.set(key, report);
    return "current";
  }

  /** Every report within the rate limit, including ones later replaced. */
  history(): Report[] {
    return withinRateLimit([...this.byId.values()]);
  }
}

export function summarizePorts(
  reports: Report[],
  trusted: ReadonlySet<string> = NO_AUTHORS,
): PortSummary[] {
  const byPort = new Map<string, Report[]>();
  for (const report of reports) {
    byPort.set(report.portId, [...(byPort.get(report.portId) ?? []), report]);
  }
  return [...byPort.entries()].map(([portId, portReports]) => ({
    portId,
    current: currentReport(portReports, trusted),
    updatedAt: newest(portReports).createdAt,
    reportCount: portReports.length,
    authorCount: new Set(portReports.map((report) => report.pubkey)).size,
  }));
}
