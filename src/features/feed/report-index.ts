import type { Report } from "@/features/reports/report-event";

export interface PortSummary {
  portId: string;
  latest: Report;
  reportCount: number;
  authorCount: number;
}

function authorPortKey(report: Report): string {
  return `${report.pubkey}:${report.portId}`;
}

// NIP-01 addressable events: newest wins; equal timestamps keep the lowest id.
export function isNewer(candidate: Report, current: Report): boolean {
  if (candidate.createdAt !== current.createdAt)
    return candidate.createdAt > current.createdAt;
  return candidate.id < current.id;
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

  /** Each author's latest report per port. */
  reports(): Report[] {
    return [...this.byAuthorPort.values()];
  }

  /** Every report seen, including ones later replaced. */
  history(): Report[] {
    return [...this.byId.values()];
  }
}

export function summarizePorts(reports: Report[]): PortSummary[] {
  const byPort = new Map<string, Report[]>();
  for (const report of reports) {
    byPort.set(report.portId, [...(byPort.get(report.portId) ?? []), report]);
  }
  return [...byPort.entries()].map(([portId, portReports]) => {
    const latest = portReports.reduce((best, report) =>
      isNewer(report, best) ? report : best,
    );
    const authorCount = new Set(portReports.map((report) => report.pubkey))
      .size;
    return { portId, latest, reportCount: portReports.length, authorCount };
  });
}
