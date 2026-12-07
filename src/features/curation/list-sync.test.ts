import { generateSecretKey, getPublicKey } from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import { fakeFeedStore } from "@/features/feed/testing/fake-relays";
import { LocalSigner } from "@/features/identity/local-signer";
import { MemoryKeyStore } from "@/features/identity/testing/memory-key-store";

import { fetchSubscription, publishLists } from "./list-sync";

const ALICE = "a".repeat(64);
const BOB = "b".repeat(64);

describe("list sync", () => {
  it("publishes lists that a subscriber can read back", async () => {
    const { store, transport } = fakeFeedStore(["wss://a.example"]);
    const signer = new LocalSigner(new MemoryKeyStore());
    await publishLists({ trusted: [ALICE], muted: [BOB] }, { store, signer });

    const fetching = fetchSubscription(store, await signer.getPublicKey());
    transport.answerQuery(transport.published);

    await expect(fetching).resolves.toMatchObject({
      trusted: [ALICE],
      muted: [BOB],
    });
  });

  it("fails when too few relays accept a list", async () => {
    const { store, transport } = fakeFeedStore([
      "wss://a.example",
      "wss://b.example",
    ]);
    transport.answers = ["", new Error("blocked: no lists")];
    const signer = new LocalSigner(new MemoryKeyStore());

    await expect(
      publishLists({ trusted: [], muted: [] }, { store, signer }),
    ).rejects.toThrow(/1 of 2 relays accepted/);
  });

  it("finds nothing for someone with no lists", async () => {
    const { store, transport } = fakeFeedStore();

    const fetching = fetchSubscription(
      store,
      getPublicKey(generateSecretKey()),
    );
    transport.answerQuery([]);

    await expect(fetching).resolves.toBeNull();
  });
});
