import { Plus } from "lucide-react";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";

import { Button } from "@/components/ui/button";
import { useCuration } from "@/features/curation/use-curation";
import { useFeed } from "@/features/feed/feed-context";
import {
  applyFilters,
  EMPTY_FILTERS,
  filtersFromParams,
  paramsFromFilters,
  type FeedFilters,
} from "@/features/feed/feed-filters";
import { FeedResults } from "@/features/feed/FeedResults";
import { FilterBar } from "@/features/feed/FilterBar";
import { LiveStrip } from "@/features/feed/LiveStrip";
import { summarizePorts } from "@/features/feed/report-index";
import { UnfilteredNotice } from "@/features/feed/UnfilteredNotice";

export function ReportsPage() {
  const feed = useFeed();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => filtersFromParams(searchParams),
    [searchParams],
  );
  const { trusted } = useCuration();
  const allPorts = useMemo(
    () => summarizePorts(feed.reports, trusted),
    [feed.reports, trusted],
  );
  const visiblePorts = useMemo(
    () => applyFilters(allPorts, filters),
    [allPorts, filters],
  );
  const setFilters = (next: FeedFilters) =>
    setSearchParams(paramsFromFilters(next), { replace: true });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Reports</h1>
          <p className="text-sm text-muted-foreground">
            {allPorts.length} {allPorts.length === 1 ? "port" : "ports"}
          </p>
        </div>
        <Button asChild>
          <Link to="/submit">
            <Plus /> Submit report
          </Link>
        </Button>
      </header>
      <FilterBar
        filters={filters}
        onChange={(changes) => setFilters({ ...filters, ...changes })}
      />
      <UnfilteredNotice />
      <LiveStrip reports={feed.liveReports} />
      <FeedResults
        feed={feed}
        allPorts={allPorts}
        visiblePorts={visiblePorts}
        filterKey={searchParams.toString()}
        onClearFilters={() =>
          setFilters({ ...EMPTY_FILTERS, sort: filters.sort })
        }
      />
    </div>
  );
}
