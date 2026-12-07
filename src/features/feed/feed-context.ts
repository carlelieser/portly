import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

import { moderateFeed } from "@/features/curation/curation";
import { useCuration } from "@/features/curation/use-curation";

import type { FeedSnapshot, FeedStore } from "./feed-store";

export const FeedContext = createContext<FeedStore | null>(null);

export function useFeedStore(): FeedStore {
  const store = useContext(FeedContext);
  if (!store)
    throw new Error("useFeedStore: no FeedProvider above this component");
  return store;
}

/** The feed with muted authors removed. */
export function useFeed(): FeedSnapshot {
  const store = useFeedStore();
  const feed = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const { muted } = useCuration();
  return useMemo(() => moderateFeed(feed, muted), [feed, muted]);
}
