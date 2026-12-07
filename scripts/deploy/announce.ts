import { SimplePool } from "nostr-tools/pool";
import { finalizeEvent } from "nostr-tools/pure";

import { buildReleaseEvent } from "../../src/features/build/release-event.ts";
import { readReleaseKey } from "./release-key.ts";

/**
 * Signs the release announcement (CID → Arweave ID) with the release key and
 * sends it to `relays`. Returns how many accepted it; throws if none did.
 */
export async function announceRelease(
  cid: string,
  arweaveTxId: string,
  keyPath: string,
  relays: string[],
): Promise<number> {
  const key = await readReleaseKey(keyPath);
  const event = finalizeEvent(buildReleaseEvent(cid, arweaveTxId), key);
  const pool = new SimplePool();
  try {
    const results = await Promise.allSettled(pool.publish(relays, event));
    const accepted = results.filter((r) => r.status === "fulfilled").length;
    if (accepted === 0) {
      const reasons = results.map((r) =>
        r.status === "rejected" ? String(r.reason) : "",
      );
      throw new Error(`No relay accepted it: ${reasons.join("; ")}`);
    }
    return accepted;
  } finally {
    pool.close(relays);
  }
}
