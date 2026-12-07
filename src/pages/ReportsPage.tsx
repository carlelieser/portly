import { useMemo } from "react";
import { useSearchParams } from "react-router";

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
import { ReportsBanner } from "@/features/feed/ReportsBanner";
import { summarizePorts } from "@/features/feed/report-index";
import { UnfilteredNotice } from "@/features/feed/UnfilteredNotice";
import { usePageMeta } from "@/features/seo/use-page-meta";

export function ReportsPage() {
  usePageMeta({
    title: "Reports",
    description:
      "Browse every tracked community game port by platform and status, with the latest report for each.",
  });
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
      <ReportsBanner
        portCount={allPorts.length}
        reportCount={feed.reports.length}
      />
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
