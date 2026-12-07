import { openDB, type IDBPDatabase } from "idb";
import type { NostrEvent } from "nostr-tools/pure";

export interface ReportCache {
  load(): Promise<NostrEvent[]>;
  save(events: NostrEvent[]): Promise<void>;
}

const DB_NAME = "portly";
const STORE = "events";

export class IndexedDbReportCache implements ReportCache {
  private database: Promise<IDBPDatabase> | null = null;

  private open(): Promise<IDBPDatabase> {
    this.database ??= openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore(STORE, { keyPath: "id" });
      },
    });
    return this.database;
  }

  async load(): Promise<NostrEvent[]> {
    const db = await this.open();
    return (await db.getAll(STORE)) as NostrEvent[];
  }

  async save(events: NostrEvent[]): Promise<void> {
    const db = await this.open();
    const transaction = db.transaction(STORE, "readwrite");
    await Promise.all([
      ...events.map((event) => transaction.store.put(event)),
      transaction.done,
    ]);
  }
}
