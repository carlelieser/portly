import { useMemo } from "react";
import { useParams } from "react-router";

import { useCuration } from "@/features/curation/use-curation";
import { useFeed } from "@/features/feed/feed-context";
import { NoRelays } from "@/features/feed/NoRelays";
import { portDetails } from "@/features/port/port-details";
import { PortSkeleton } from "@/features/port/PortSkeleton";
import { PortView } from "@/features/port/PortView";
import { UnknownPort } from "@/features/port/UnknownPort";
import { usePageMeta } from "@/features/seo/use-page-meta";

import { portMeta } from "./port-meta";

export function PortPage() {
  const { id = "" } = useParams();
  const { reports, history, isLoading, relays } = useFeed();
  const { trusted } = useCuration();
  const details = useMemo(
    () => portDetails(id, { reports, history }, trusted),
    [id, reports, history, trusted],
  );
  const isOffline = !isLoading && relays.every((relay) => !relay.isConnected);
  usePageMeta(portMeta(details));
  if (details) return <PortView details={details} isOffline={isOffline} />;
  if (isLoading) return <PortSkeleton />;
  if (isOffline) return <NoRelays />;
  return <UnknownPort portId={id} />;
}
