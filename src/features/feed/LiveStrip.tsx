import { Link } from "react-router";

import { AnimatedList } from "@/components/ui/animated-list";
import type { Report } from "@/features/reports/report-event";
import { platformLabel } from "@/features/reports/labels";
import { portPath } from "@/features/reports/paths";
import { StatusBadge } from "@/features/reports/StatusBadge";

const VISIBLE = 3;

export function LiveStrip({ reports }: { reports: Report[] }) {
  if (reports.length === 0) return null;
  return (
    <section aria-label="Live reports" className="rounded-xl border p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-medium">
        <span
          className="size-2 animate-pulse rounded-full bg-status-complete"
          aria-hidden="true"
        />
        Live
      </h2>
      <AnimatedList delay={0} className="gap-2">
        {reports.slice(0, VISIBLE).map((report) => (
          <Link
            key={report.id}
            to={portPath(report.portId)}
            className="flex w-full items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2 text-sm hover:bg-muted"
          >
            <span className="truncate">
              <span className="font-medium">{report.game}</span>
              <span className="text-muted-foreground">
                {" "}
                · {platformLabel(report)} · {report.title}
              </span>
            </span>
            <StatusBadge status={report.status} />
          </Link>
        ))}
      </AnimatedList>
    </section>
  );
}
