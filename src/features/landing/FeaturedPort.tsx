import { BorderBeam } from "@/components/ui/border-beam";
import type { PortSummary } from "@/features/feed/report-index";
import { portPath } from "@/features/reports/paths";
import { REPORT_CARD_CLASSES } from "@/features/reports/ReportCard";
import { ReportCardBody } from "@/features/reports/ReportCardBody";
import { countLabel } from "@/lib/format-count";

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
          {countLabel(port.reportCount, "report", "reports")} from{" "}
          {countLabel(port.authorCount, "author", "authors")}
        </p>
      </div>
      <div
        className={`group relative overflow-hidden text-left ${REPORT_CARD_CLASSES} p-6 transition-colors hover:border-foreground/20 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring`}
        data-testid="featured-port"
      >
        <ReportCardBody report={port.current} href={portPath(port.portId)} />
        <BorderBeam size={120} duration={10} />
      </div>
    </section>
  );
}
