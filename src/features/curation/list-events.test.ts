import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
} from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import { buildListEvent, listsFromEvents } from "./list-events";

const ALICE = "a".repeat(64);
const BOB = "b".repeat(64);

function publisher() {
  const secretKey = generateSecretKey();
  return { secretKey, pubkey: getPublicKey(secretKey) };
}

describe("listsFromEvents", () => {
  it("reads the newest trusted and muted lists", () => {
    const { secretKey, pubkey } = publisher();
    const events = [
      finalizeEvent(buildListEvent("trusted", [BOB], 100), secretKey),
      finalizeEvent(buildListEvent("trusted", [ALICE], 200), secretKey),
      finalizeEvent(buildListEvent("muted", [BOB, BOB], 150), secretKey),
    ];

    expect(listsFromEvents(events, pubkey)).toEqual({
      trusted: [ALICE],
      muted: [BOB],
    });
  });

  it("ignores lists signed by someone else", () => {
    const { pubkey } = publisher();
    const impostor = publisher();
    const events = [
      finalizeEvent(buildListEvent("muted", [BOB]), impostor.secretKey),
    ];

    expect(listsFromEvents(events, pubkey)).toBeNull();
  });

  it("ignores tampered lists", () => {
    const { secretKey, pubkey } = publisher();
    const signed = finalizeEvent(buildListEvent("muted", [BOB]), secretKey);
    const fromRelay = JSON.parse(JSON.stringify(signed)) as typeof signed;
    const tampered = { ...fromRelay, tags: [...signed.tags, ["p", ALICE]] };

    expect(listsFromEvents([tampered], pubkey)).toBeNull();
  });

  it("drops entries that aren't public keys", () => {
    const { secretKey, pubkey } = publisher();
    const template = buildListEvent("trusted", [ALICE]);
    template.tags.push(["p", "nonsense"]);

    expect(
      listsFromEvents([finalizeEvent(template, secretKey)], pubkey),
    ).toEqual({ trusted: [ALICE], muted: [] });
  });
});
