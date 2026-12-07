import { createContext, useContext, useSyncExternalStore } from "react";

import type { FeedSnapshot, FeedStore } from "./feed-store";

export const FeedContext = createContext<FeedStore | null>(null);

export function useFeedStore(): FeedStore {
  const store = useContext(FeedContext);
  if (!store)
    throw new Error("useFeedStore: no FeedProvider above this component");
  return store;
}

export function useFeed(): FeedSnapshot {
  const store = useFeedStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
