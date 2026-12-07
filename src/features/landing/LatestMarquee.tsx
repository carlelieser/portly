import { ArrowRight, Inbox } from "lucide-react";
import { Link } from "react-router";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";
import { Skeleton } from "@/components/ui/skeleton";
import type { PortSummary } from "@/features/feed/report-index";
import { ReportCard } from "@/features/reports/ReportCard";

const SKELETON_COUNT = 6;

function CardRow({
  ports,
  reverse = false,
}: {
  ports: PortSummary[];
  reverse?: boolean;
}) {
  return (
    <Marquee pauseOnHover reverse={reverse} className="[--duration:60s]">
      {ports.map((port) => (
        <div key={port.portId} className="w-80">
          <ReportCard port={port} />
        </div>
      ))}
    </Marquee>
  );
}

function MarqueeSkeleton() {
  return (
    <div
      className="flex gap-4 overflow-hidden"
      aria-label="Loading reports"
      role="status"
    >
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <Skeleton key={i} className="h-40 w-80 shrink-0 rounded-xl" />
      ))}
    </div>
  );
}

interface LatestMarqueeProps {
  ports: PortSummary[];
  isLoading: boolean;
}

function MarqueeBody({ ports, isLoading }: LatestMarqueeProps) {
  if (ports.length > 0) {
    const half = Math.ceil(ports.length / 2);
    return (
      <div className="relative -mx-4 space-y-4 [mask-image:linear-gradient(to_right,transparent,white_10%,white_90%,transparent)]">
        <CardRow ports={ports} />
        <div className="hidden lg:block">
          <CardRow
            ports={[...ports.slice(half), ...ports.slice(0, half)]}
            reverse
          />
        </div>
      </div>
    );
  }
  if (isLoading) return <MarqueeSkeleton />;
  return (
    <EmptyState
      Icon={Inbox}
      title="No reports yet — be the first"
      hint="Know how a port is going? Share it."
    >
      <Button asChild>
        <Link to="/submit">Submit a report</Link>
      </Button>
    </EmptyState>
  );
}

export function LatestMarquee(props: LatestMarqueeProps) {
  return (
    <section className="space-y-6" aria-labelledby="happening-now">
      <div className="flex items-end justify-between gap-4">
        <h2 id="happening-now" className="text-3xl font-semibold">
          Happening now
        </h2>
        <Button variant="link" className="text-link" asChild>
          <Link to="/reports">
            View all <ArrowRight />
          </Link>
        </Button>
      </div>
      <MarqueeBody {...props} />
    </section>
  );
}
