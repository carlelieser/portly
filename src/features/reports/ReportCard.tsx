import type { PortSummary } from "@/features/feed/report-index";

import { portPath } from "./paths";
import { ReportCardBody } from "./ReportCardBody";

export const REPORT_CARD_CLASSES =
  "flex flex-col gap-3 rounded-xl border bg-card p-4";

/** A port's card; the title link covers it, see ReportCardBody's `href`. */
export function ReportCard({ port }: { port: PortSummary }) {
  return (
    <div
      className={`group relative ${REPORT_CARD_CLASSES} transition-colors hover:border-foreground/20 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring`}
      data-testid="report-card"
    >
      <ReportCardBody report={port.current} href={portPath(port.portId)} />
    </div>
  );
}
