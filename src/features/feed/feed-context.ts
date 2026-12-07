import { createContext, useContext, useSyncExternalStore } from "react";

import type { FeedSnapshot, FeedStore } from "./feed-store";

export const FeedContext = createContext<FeedStore | null>(null);

export function useFeed(): FeedSnapshot {
  const store = useContext(FeedContext);
  if (!store) throw new Error("useFeed: no FeedProvider above this component");
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
