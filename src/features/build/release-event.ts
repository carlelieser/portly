import type { Filter } from "nostr-tools/filter";
import type { EventTemplate, NostrEvent } from "nostr-tools/pure";

/**
 * Each release announces its Arweave upload on Nostr, signed by the release
 * key. A copy served from IPFS can't contain its own Arweave ID (the ID exists
 * only after upload), so it looks the ID up by its CID instead.
 */

// NIP-78 app data: addressable, so one event per CID.
export const RELEASE_KIND = 30078;

/**
 * The release key's public half (npub1k48lfy0wrvk0sjjg0xlaygm7ay7y2sel3vt82hqg4gaz9e4mntqsknat8f).
 * Only announcements it signed are trusted.
 */
export const RELEASE_PUBKEY: string | null =
  "b54ff491ee1b2cf84a4879bfd2237ee93c45433f8b16755c08aa3a22e6bb9ac1";

const ARWEAVE_TX_PATTERN = /^[A-Za-z0-9_-]{43}$/;

function releaseTag(cid: string): string {
  return `portly:release:${cid}`;
}

export function buildReleaseEvent(
  cid: string,
  arweaveTxId: string,
): EventTemplate {
  return {
    kind: RELEASE_KIND,
    created_at: Math.floor(Date.now() / 1000),
    tags: [
      ["d", releaseTag(cid)],
      ["arweave", arweaveTxId],
    ],
    content: "",
  };
}

export function releaseFilter(pubkey: string, cid: string): Filter {
  return { kinds: [RELEASE_KIND], authors: [pubkey], "#d": [releaseTag(cid)] };
}

function arweaveTag(event: NostrEvent): string | null {
  const value = event.tags.find(([name]) => name === "arweave")?.[1];
  return value && ARWEAVE_TX_PATTERN.test(value) ? value : null;
}

/** The Arweave ID the release key announced for this CID, if any. */
export function arweaveTxFor(
  events: NostrEvent[],
  pubkey: string,
  cid: string,
): string | null {
  const announced = events
    .filter((event) => event.pubkey === pubkey && event.kind === RELEASE_KIND)
    .filter((event) =>
      event.tags.some(([n, v]) => n === "d" && v === releaseTag(cid)),
    )
    .sort((a, b) => b.created_at - a.created_at);
  for (const event of announced) {
    const txId = arweaveTag(event);
    if (txId) return txId;
  }
  return null;
}
