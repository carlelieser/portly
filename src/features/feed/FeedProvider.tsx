import { useEffect, useState, type ReactNode } from "react";

import { createFeedStore } from "./create-feed-store";
import { FeedContext } from "./feed-context";
import type { FeedStore } from "./feed-store";

interface FeedProviderProps {
  store?: FeedStore;
  children: ReactNode;
}

export function FeedProvider({ store, children }: FeedProviderProps) {
  const [feedStore] = useState(() => store ?? createFeedStore());
  useEffect(() => feedStore.start(), [feedStore]);
  return (
    <FeedContext.Provider value={feedStore}>{children}</FeedContext.Provider>
  );
}
