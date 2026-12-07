import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  type NostrEvent,
} from "nostr-tools/pure";

import type { MinedEvent } from "@/features/pow/pow";
import { IDENTITY_STORE, openPortlyDb } from "@/lib/portly-db";

import type { Signer } from "./signer";

export interface KeyStore {
  load(): Promise<Uint8Array | null>;
  save(secretKey: Uint8Array): Promise<void>;
}

const SECRET_KEY = "secretKey";

export class IndexedDbKeyStore implements KeyStore {
  async load(): Promise<Uint8Array | null> {
    const db = await openPortlyDb();
    return ((await db.get(IDENTITY_STORE, SECRET_KEY)) as Uint8Array) ?? null;
  }

  async save(secretKey: Uint8Array): Promise<void> {
    const db = await openPortlyDb();
    await db.put(IDENTITY_STORE, secretKey, SECRET_KEY);
  }
}

export class LocalSigner implements Signer {
  readonly kind = "local";
  private readonly keyStore: KeyStore;
  private secretKey: Promise<Uint8Array> | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(keyStore: KeyStore) {
    this.keyStore = keyStore;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async existingPublicKey(): Promise<string | null> {
    const secretKey = await this.keyStore.load();
    return secretKey ? getPublicKey(secretKey) : null;
  }

  async getPublicKey(): Promise<string> {
    return getPublicKey(await this.key());
  }

  async signEvent(event: MinedEvent): Promise<NostrEvent> {
    return finalizeEvent(event, await this.key());
  }

  exportSecretKey(): Promise<Uint8Array | null> {
    return this.keyStore.load();
  }

  /** Switches to another key; the old one is gone unless backed up. */
  async replaceKey(secretKey: Uint8Array): Promise<void> {
    await this.keyStore.save(secretKey);
    this.secretKey = Promise.resolve(secretKey);
    this.notify();
  }

  private key(): Promise<Uint8Array> {
    this.secretKey ??= this.loadOrCreate().catch((error: unknown) => {
      this.secretKey = null;
      throw error;
    });
    return this.secretKey;
  }

  private async loadOrCreate(): Promise<Uint8Array> {
    const existing = await this.keyStore.load();
    if (existing) return existing;
    const created = generateSecretKey();
    await this.keyStore.save(created);
    this.notify();
    return created;
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}
