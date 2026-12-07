import { Link } from "react-router";

import type { PortSummary } from "@/features/feed/report-index";

import { portPath } from "./paths";
import { ReportCardBody } from "./ReportCardBody";

export const REPORT_CARD_CLASSES =
  "flex flex-col gap-3 rounded-xl border bg-card p-4";

export function ReportCard({ port }: { port: PortSummary }) {
  return (
    <Link
      to={portPath(port.portId)}
      className={`group ${REPORT_CARD_CLASSES} transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`}
      data-testid="report-card"
    >
      <ReportCardBody report={port.current} />
    </Link>
  );
}
