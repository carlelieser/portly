import type { NostrEvent } from "nostr-tools/pure";

import type { MinedEvent } from "@/features/pow/pow";

export type SignerKind = "extension" | "local";

export interface Signer {
  readonly kind: SignerKind;
  getPublicKey(): Promise<string>;
  signEvent(event: MinedEvent): Promise<NostrEvent>;
}
