import { openDB, type IDBPDatabase } from "idb";

const DB_NAME = "portly";
const DB_VERSION = 2;

export const EVENTS_STORE = "events";
export const IDENTITY_STORE = "identity";

let database: Promise<IDBPDatabase> | null = null;

function openDatabase(): Promise<IDBPDatabase> {
  return new Promise((resolve, reject) => {
    const opening = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1)
          db.createObjectStore(EVENTS_STORE, { keyPath: "id" });
        if (oldVersion < 2) db.createObjectStore(IDENTITY_STORE);
      },
      blocked() {
        reject(
          new Error(
            `Open ${DB_NAME} v${DB_VERSION}: another Portly tab is using older storage; close it and reload`,
          ),
        );
      },
      blocking() {
        void opening.then((db) => db.close());
      },
    });
    opening.then(resolve, reject);
  });
}

export function openPortlyDb(): Promise<IDBPDatabase> {
  database ??= openDatabase().catch((error: unknown) => {
    database = null;
    throw error;
  });
  return database;
}
