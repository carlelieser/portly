import { Link } from "react-router";

import { BorderBeam } from "@/components/ui/border-beam";
import type { PortSummary } from "@/features/feed/report-index";
import { portPath } from "@/features/reports/paths";
import { REPORT_CARD_CLASSES } from "@/features/reports/ReportCard";
import { ReportCardBody } from "@/features/reports/ReportCardBody";

export function FeaturedPort({ port }: { port: PortSummary }) {
  return (
    <section
      className="mx-auto max-w-xl space-y-6 text-center"
      aria-labelledby="featured-port"
    >
      <div className="space-y-2">
        <h2 id="featured-port" className="text-3xl font-semibold">
          Most active this week
        </h2>
        <p className="text-muted-foreground">
          {port.reportCount} {port.reportCount === 1 ? "report" : "reports"}{" "}
          from {port.authorCount}{" "}
          {port.authorCount === 1 ? "author" : "authors"}
        </p>
      </div>
      <Link
        to={portPath(port.portId)}
        className={`group relative overflow-hidden text-left ${REPORT_CARD_CLASSES} p-6 transition-colors hover:border-foreground/20`}
        data-testid="featured-port"
      >
        <ReportCardBody report={port.current} />
        <BorderBeam size={120} duration={10} />
      </Link>
    </section>
  );
}
