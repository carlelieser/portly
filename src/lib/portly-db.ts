import { openDB, type IDBPDatabase } from "idb";

const DB_NAME = "portly";
const DB_VERSION = 2;

export const EVENTS_STORE = "events";
export const IDENTITY_STORE = "identity";

let database: Promise<IDBPDatabase> | null = null;

export function openPortlyDb(): Promise<IDBPDatabase> {
  database ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) db.createObjectStore(EVENTS_STORE, { keyPath: "id" });
      if (oldVersion < 2) db.createObjectStore(IDENTITY_STORE);
    },
  });
  return database;
}
