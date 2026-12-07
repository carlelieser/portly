import { Plus } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Meteors } from "@/components/ui/meteors";

function countLabel(count: number, one: string, other: string): string {
  return `${count} ${count === 1 ? one : other}`;
}

interface ReportsBannerProps {
  portCount: number;
  reportCount: number;
}

/** Full-width page banner: spans the viewport, content stays on the grid. */
export function ReportsBanner({ portCount, reportCount }: ReportsBannerProps) {
  return (
    <section className="relative mx-[calc(50%-50vw)] -mt-10 overflow-hidden border-b bg-linear-to-b from-muted/60 to-background">
      <Meteors number={24} />
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-14 md:px-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">
            {countLabel(portCount, "port", "ports")} tracked ·{" "}
            {countLabel(reportCount, "report", "reports")}
          </p>
        </div>
        <Button asChild>
          <Link to="/submit">
            <Plus /> Submit report
          </Link>
        </Button>
      </div>
    </section>
  );
}
