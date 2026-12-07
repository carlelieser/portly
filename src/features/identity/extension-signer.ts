import type { WindowNostr } from "nostr-tools/nip07";
import { verifyEvent, type NostrEvent } from "nostr-tools/pure";

import type { MinedEvent } from "@/features/pow/pow";

import type { Signer } from "./signer";

export class ExtensionSigner implements Signer {
  readonly kind = "extension";
  private readonly nostr: WindowNostr;

  constructor(nostr: WindowNostr) {
    this.nostr = nostr;
  }

  getPublicKey(): Promise<string> {
    return this.nostr.getPublicKey();
  }

  async signEvent(event: MinedEvent): Promise<NostrEvent> {
    const { kind, created_at, tags, content } = event;
    const signed = await this.nostr.signEvent({
      kind,
      created_at,
      tags,
      content,
    });
    const isUnchanged = signed.id === event.id && verifyEvent(signed);
    if (!isUnchanged) {
      throw new Error(
        `Sign event ${event.id}: the extension returned a different or invalid event`,
      );
    }
    return signed;
  }
}
