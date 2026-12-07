import { CloudOff } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCount } from "@/lib/format-count";

import { AuthorReports } from "./AuthorReports";
import { HistoryTimeline } from "./HistoryTimeline";
import { LatestReport } from "./LatestReport";
import type { PortDetails } from "./port-details";
import { PortDetailsCard } from "./PortDetailsCard";
import { PortHeader } from "./PortHeader";

function PortTabs({ details }: { details: PortDetails }) {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="reports">
          Reports ({formatCount(details.authorReports.length)})
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="pt-4">
        <LatestReport report={details.current} />
      </TabsContent>
      <TabsContent value="history" className="pt-4">
        <HistoryTimeline entries={details.history} />
      </TabsContent>
      <TabsContent value="reports" className="pt-4">
        <AuthorReports reports={details.authorReports} />
      </TabsContent>
    </Tabs>
  );
}

interface PortViewProps {
  details: PortDetails;
  isOffline: boolean;
}

export function PortView({ details, isOffline }: PortViewProps) {
  return (
    <div className="space-y-8">
      <PortHeader details={details} />
      {isOffline ? (
        <Alert>
          <CloudOff />
          <AlertDescription>
            Showing cached data. No relay is reachable right now.
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="order-2 lg:order-1">
          <PortTabs details={details} />
        </div>
        <aside className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-20">
            <PortDetailsCard details={details} />
          </div>
        </aside>
      </div>
    </div>
  );
}
