import { useEffect, useMemo, type ReactNode } from "react";

import type { RelaySetting } from "@/features/preferences/preferences";
import { usePreferences } from "@/features/preferences/preferences-context";
import { defaultRelaySettings } from "@/features/relays/relay-config";

import { createFeedStore } from "./create-feed-store";
import { FeedContext } from "./feed-context";
import type { FeedStore } from "./feed-store";

interface FeedProviderProps {
  store?: FeedStore;
  children: ReactNode;
}

/** Reconnects with a fresh store whenever the relay settings change. */
export function FeedProvider({ store, children }: FeedProviderProps) {
  const { relays } = usePreferences();
  // Keyed by value: the relays array is a new object after a cross-tab reload.
  const relayKey = JSON.stringify(relays ?? defaultRelaySettings());
  const feedStore = useMemo(
    () => store ?? createFeedStore(JSON.parse(relayKey) as RelaySetting[]),
    [store, relayKey],
  );
  useEffect(() => feedStore.start(), [feedStore]);
  return (
    <FeedContext.Provider value={feedStore}>{children}</FeedContext.Provider>
  );
}
