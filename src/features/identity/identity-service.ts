import type { WindowNostr } from "nostr-tools/nip07";

import { ExtensionSigner } from "./extension-signer";
import type { LocalSigner } from "./local-signer";
import type { Signer } from "./signer";

export type Identity =
  { kind: "extension" } | { kind: "local"; pubkey: string } | { kind: "new" };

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

  async identity(): Promise<Identity> {
    if (this.findExtension()) return { kind: "extension" };
    const pubkey = await this.localSigner.existingPublicKey();
    return pubkey ? { kind: "local", pubkey } : { kind: "new" };
  }
}
