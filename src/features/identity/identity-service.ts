import type { WindowNostr } from "nostr-tools/nip07";
import { decode, nsecEncode } from "nostr-tools/nip19";
import { generateSecretKey } from "nostr-tools/pure";

import { ExtensionSigner } from "./extension-signer";
import type { LocalSigner } from "./local-signer";
import type { Signer } from "./signer";

export type Identity =
  { kind: "extension" } | { kind: "local"; pubkey: string } | { kind: "new" };

function secretKeyFrom(nsec: string): Uint8Array {
  let decoded: ReturnType<typeof decode>;
  try {
    decoded = decode(nsec.trim());
  } catch (error) {
    throw new Error(`Not a valid private key: ${String(error)}`);
  }
  if (decoded.type !== "nsec")
    throw new Error(`Expected a private key (nsec), got ${decoded.type}`);
  return decoded.data;
}

export class IdentityService {
  private readonly localSigner: LocalSigner;
  private readonly findExtension: () => WindowNostr | undefined;

  constructor(
    localSigner: LocalSigner,
    findExtension: () => WindowNostr | undefined = () => window.nostr,
  ) {
    this.localSigner = localSigner;
    this.findExtension = findExtension;
  }

  subscribe(listener: () => void): () => void {
    return this.localSigner.subscribe(listener);
  }

  signer(): Signer {
    const extension = this.findExtension();
    return extension ? new ExtensionSigner(extension) : this.localSigner;
  }

  /** The local key as an nsec, or null before one exists. */
  async backupKey(): Promise<string | null> {
    const secretKey = await this.localSigner.exportSecretKey();
    return secretKey ? nsecEncode(secretKey) : null;
  }

  async importKey(nsec: string): Promise<void> {
    await this.localSigner.replaceKey(secretKeyFrom(nsec));
  }

  createNewIdentity(): Promise<void> {
    return this.localSigner.replaceKey(generateSecretKey());
  }

  async identity(): Promise<Identity> {
    if (this.findExtension()) return { kind: "extension" };
    const pubkey = await this.localSigner.existingPublicKey();
    return pubkey ? { kind: "local", pubkey } : { kind: "new" };
  }
}
