import { useMemo } from "react";
import { useParams } from "react-router";

import { useFeed } from "@/features/feed/feed-context";
import { NoRelays } from "@/features/feed/NoRelays";
import { portDetails } from "@/features/port/port-details";
import { PortSkeleton } from "@/features/port/PortSkeleton";
import { PortView } from "@/features/port/PortView";
import { UnknownPort } from "@/features/port/UnknownPort";

export function PortPage() {
  const { id = "" } = useParams();
  const { reports, history, isLoading, relays } = useFeed();
  const details = useMemo(
    () => portDetails(id, { reports, history }),
    [id, reports, history],
  );
  const isOffline = !isLoading && relays.every((relay) => !relay.isConnected);
  if (details) return <PortView details={details} isOffline={isOffline} />;
  if (isLoading) return <PortSkeleton />;
  if (isOffline) return <NoRelays />;
  return <UnknownPort portId={id} />;
}
