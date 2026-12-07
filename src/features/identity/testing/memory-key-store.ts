import type { KeyStore } from "../local-signer";

export class MemoryKeyStore implements KeyStore {
  secretKey: Uint8Array | null = null;
  saves = 0;

  async load(): Promise<Uint8Array | null> {
    return this.secretKey;
  }

  async save(secretKey: Uint8Array): Promise<void> {
    this.saves += 1;
    this.secretKey = secretKey;
  }
}
