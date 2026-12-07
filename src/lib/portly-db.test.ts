import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it, vi } from "vitest";

type PortlyDb = typeof import("./portly-db");

function rawOpen(version: number): Promise<IDBDatabase | "blocked"> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("portly", version);
    request.onsuccess = () => resolve(request.result);
    request.onblocked = () => resolve("blocked");
    request.onupgradeneeded = (event) => {
      if (event.oldVersion === 0)
        request.result.createObjectStore("events", { keyPath: "id" });
    };
    request.onerror = () => reject(request.error);
  });
}

describe("openPortlyDb", () => {
  let portlyDb: PortlyDb;

  beforeEach(async () => {
    globalThis.indexedDB = new IDBFactory();
    vi.resetModules();
    portlyDb = await import("./portly-db");
  });

  it("fails clearly while another tab holds older storage, then recovers", async () => {
    const olderTab = (await rawOpen(1)) as IDBDatabase;

    await expect(portlyDb.openPortlyDb()).rejects.toThrow(/another Portly tab/);

    olderTab.close();
    const db = await portlyDb.openPortlyDb();
    expect([...db.objectStoreNames]).toEqual(["events", "identity"]);
  });

  it("steps aside when a newer version needs the database", async () => {
    await portlyDb.openPortlyDb();

    const newer = await rawOpen(3);

    expect(newer).not.toBe("blocked");
  });
});
