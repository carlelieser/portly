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
function isNewer(candidate: Report, current: Report): boolean {
  if (candidate.createdAt !== current.createdAt)
    return candidate.createdAt > current.createdAt;
  return candidate.id < current.id;
}

export class ReportIndex {
  private readonly byAuthorPort = new Map<string, Report>();

  /** Returns true when the report changed what the index holds. */
  add(report: Report): boolean {
    const key = authorPortKey(report);
    const current = this.byAuthorPort.get(key);
    const isReplacement = current === undefined || isNewer(report, current);
    if (isReplacement) this.byAuthorPort.set(key, report);
    return isReplacement;
  }

  reports(): Report[] {
    return [...this.byAuthorPort.values()];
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
