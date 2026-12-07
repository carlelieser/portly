import type { NostrEvent } from "nostr-tools/pure";

import { EVENTS_STORE, openPortlyDb } from "@/lib/portly-db";

export interface ReportCache {
  load(): Promise<NostrEvent[]>;
  save(events: NostrEvent[]): Promise<void>;
}

export class IndexedDbReportCache implements ReportCache {
  async load(): Promise<NostrEvent[]> {
    const db = await openPortlyDb();
    return (await db.getAll(EVENTS_STORE)) as NostrEvent[];
  }

  async save(events: NostrEvent[]): Promise<void> {
    const db = await openPortlyDb();
    const transaction = db.transaction(EVENTS_STORE, "readwrite");
    await Promise.all([
      ...events.map((event) => transaction.store.put(event)),
      transaction.done,
    ]);
  }
}
