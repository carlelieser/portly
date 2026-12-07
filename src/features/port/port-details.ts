import { currentReport, isNewer } from "@/features/feed/report-index";
import type { Report } from "@/features/reports/report-event";
import type { PortStatus } from "@/features/reports/status";

export interface HistoryEntry {
  report: Report;
  /** Set when this report changed the port's status from the one before it. */
  previousStatus: PortStatus | null;
}

export interface PortDetails {
  portId: string;
  current: Report;
  authorReports: Report[];
  agreeingAuthors: number;
  history: HistoryEntry[];
  firstSeen: number;
}

function newestFirst(reports: Report[]): Report[] {
  return [...reports].sort((a, b) => (isNewer(a, b) ? -1 : 1));
}

function historyEntries(reports: Report[]): HistoryEntry[] {
  const chronological = newestFirst(reports).reverse();
  const entries = chronological.map((report, i) => {
    const before = chronological[i - 1];
    const hasChanged = before !== undefined && before.status !== report.status;
    return { report, previousStatus: hasChanged ? before.status : null };
  });
  return entries.reverse();
}

/** Trusted authors first, then newest. */
function byStanding(reports: Report[], trusted: ReadonlySet<string>): Report[] {
  const isTrusted = (report: Report) => trusted.has(report.pubkey);
  return [
    ...newestFirst(reports.filter(isTrusted)),
    ...newestFirst(reports.filter((report) => !isTrusted(report))),
  ];
}

export function portDetails(
  portId: string,
  { reports, history }: { reports: Report[]; history: Report[] },
  trusted: ReadonlySet<string> = new Set(),
): PortDetails | null {
  const portReports = reports.filter((report) => report.portId === portId);
  if (portReports.length === 0) return null;
  const current = currentReport(portReports, trusted);
  const authorReports = byStanding(portReports, trusted);
  const portHistory = history.filter((report) => report.portId === portId);
  return {
    portId,
    current,
    authorReports,
    agreeingAuthors: authorReports.filter(
      (report) => report.status === current.status,
    ).length,
    history: historyEntries(portHistory),
    firstSeen: Math.min(...portHistory.map((report) => report.createdAt)),
  };
}
