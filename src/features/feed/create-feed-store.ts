import { SimplePool } from "nostr-tools/pool";

import { configuredRelays } from "@/features/relays/relay-config";

import { FeedStore } from "./feed-store";
import { IndexedDbReportCache } from "./report-cache";

export function createFeedStore(): FeedStore {
  return new FeedStore({
    relays: configuredRelays(import.meta.env.VITE_RELAYS),
    transport: new SimplePool({ enableReconnect: true }),
    cache: new IndexedDbReportCache(),
  });
}
