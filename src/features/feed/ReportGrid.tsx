import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportCard } from "@/features/reports/ReportCard";

import type { PortSummary } from "./report-index";

const PAGE_SIZE = 24;
const SKELETON_COUNT = 9;
const GRID_CLASSES = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";

export function ReportGridSkeleton() {
  return (
    <div className={GRID_CLASSES} aria-busy="true" aria-label="Loading reports">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <Skeleton key={i} className="h-40 rounded-xl" />
      ))}
    </div>
  );
}

export function ReportGrid({ ports }: { ports: PortSummary[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  return (
    <div className="space-y-6">
      <div className={GRID_CLASSES}>
        {ports.slice(0, visibleCount).map((port) => (
          <ReportCard key={port.portId} port={port} />
        ))}
      </div>
      {ports.length > visibleCount ? (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          >
            Load more
          </Button>
        </div>
      ) : null}
    </div>
  );
}
