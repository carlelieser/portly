import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  type NostrEvent,
} from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import {
  arweaveTxFor,
  buildReleaseEvent,
  releaseFilter,
} from "./release-event";

const CID = "bafybeidwkf43cqkhe4bobbk57tngakadhyezf4ch2lerp7smank7yna7sq";
const TX = "k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4";
const releaseKey = generateSecretKey();
const RELEASE = getPublicKey(releaseKey);

function announce(
  txId: string,
  { key = releaseKey, cid = CID, createdAt = 1 } = {},
): NostrEvent {
  return finalizeEvent(
    { ...buildReleaseEvent(cid, txId), created_at: createdAt },
    key,
  );
}

describe("release events", () => {
  it("finds the Arweave ID announced for a CID", () => {
    expect(arweaveTxFor([announce(TX)], RELEASE, CID)).toBe(TX);
  });

  it("asks relays only for the release key's event for that CID", () => {
    expect(releaseFilter(RELEASE, CID)).toEqual({
      kinds: [30078],
      authors: [RELEASE],
      "#d": [`portly:release:${CID}`],
    });
  });

  it("ignores announcements signed by anyone else", () => {
    const forged = announce(TX, { key: generateSecretKey() });
    expect(arweaveTxFor([forged], RELEASE, CID)).toBeNull();
  });

  it("ignores announcements for another build", () => {
    const other = announce(TX, { cid: "bafyother" });
    expect(arweaveTxFor([other], RELEASE, CID)).toBeNull();
  });

  it("ignores values that aren't Arweave IDs", () => {
    expect(
      arweaveTxFor([announce("javascript:alert(1)")], RELEASE, CID),
    ).toBeNull();
  });

  it("prefers the newest announcement", () => {
    const newer = TX.replace("k8", "z9");
    const events = [announce(TX), announce(newer, { createdAt: 2 })];
    expect(arweaveTxFor(events, RELEASE, CID)).toBe(newer);
  });
});
