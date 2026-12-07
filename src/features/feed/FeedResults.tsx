import { FileSearch, Inbox } from "lucide-react";
import { Link } from "react-router";

import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import type { FeedSnapshot } from "./feed-store";
import type { PortSummary } from "./report-index";
import { ReportGrid, ReportGridSkeleton } from "./ReportGrid";

interface FeedResultsProps {
  feed: FeedSnapshot;
  allPorts: PortSummary[];
  visiblePorts: PortSummary[];
  filterKey: string;
  onClearFilters: () => void;
}

function NoRelays() {
  return (
    <ErrorState
      title="Couldn't reach any relay"
      description="Check your connection or try other relays in Settings."
    >
      <Button variant="outline" onClick={() => window.location.reload()}>
        Retry
      </Button>
      <Button variant="outline" asChild>
        <Link to="/settings">Relay settings</Link>
      </Button>
    </ErrorState>
  );
}

export function FeedResults({
  feed,
  allPorts,
  visiblePorts,
  filterKey,
  onClearFilters,
}: FeedResultsProps) {
  const isOffline =
    !feed.isLoading && feed.relays.every((relay) => !relay.isConnected);
  if (feed.isLoading && allPorts.length === 0) return <ReportGridSkeleton />;
  if (isOffline && allPorts.length === 0) return <NoRelays />;
  if (allPorts.length === 0) {
    return (
      <EmptyState
        Icon={Inbox}
        title="No reports yet"
        hint="Be the first to report how a port is going."
      >
        <Button asChild>
          <Link to="/submit">Submit the first report</Link>
        </Button>
      </EmptyState>
    );
  }
  if (visiblePorts.length === 0) {
    return (
      <EmptyState
        Icon={FileSearch}
        title="No ports match these filters"
        hint="Try a different search or filter."
      >
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }
  return (
    <div className="space-y-4">
      {isOffline ? (
        <Alert>
          <AlertDescription>
            Relays are unreachable. Showing cached reports.
          </AlertDescription>
        </Alert>
      ) : null}
      <ReportGrid key={filterKey} ports={visiblePorts} />
    </div>
  );
}
