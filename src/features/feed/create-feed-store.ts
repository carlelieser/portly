import { SimplePool } from "nostr-tools/pool";

import type { RelaySetting } from "@/features/preferences/preferences";
import { readRelays, writeRelays } from "@/features/relays/relay-config";

import { FeedStore } from "./feed-store";
import { IndexedDbReportCache } from "./report-cache";

export function createFeedStore(relays: RelaySetting[]): FeedStore {
  return new FeedStore({
    relays: readRelays(relays),
    writeRelays: writeRelays(relays),
    transport: new SimplePool({ enableReconnect: true }),
    cache: new IndexedDbReportCache(),
  });
}
