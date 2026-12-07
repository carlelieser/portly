import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
} from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import { Providers } from "@/app/Providers";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";
import { PreferencesStore } from "@/features/preferences/preferences-store";
import { MemoryPreferencesStorage } from "@/features/preferences/testing/memory-preferences";

import { AuthorCard } from "./AuthorCard";
import { buildListEvent } from "./list-events";

const ALICE = getPublicKey(generateSecretKey());

function renderCard() {
  const secretKey = generateSecretKey();
  const pubkey = getPublicKey(secretKey);
  const preferences = new PreferencesStore(new MemoryPreferencesStorage("{}"));
  const feed = fakeFeedStore();
  render(
    <Providers feedStore={feed.store} preferencesStore={preferences}>
      <AuthorCard pubkey={pubkey} />
    </Providers>,
  );
  return { ...feed, secretKey, pubkey, preferences, user: userEvent.setup() };
}

describe("AuthorCard", () => {
  it("subscribes to the author's published list", async () => {
    const { user, transport, secretKey, pubkey, preferences } = renderCard();

    await user.click(screen.getByRole("button", { name: /^Author npub1/ }));
    transport.answerQuery([
      finalizeEvent(buildListEvent("trusted", [ALICE]), secretKey),
    ]);
    await user.click(
      await screen.findByRole("button", { name: /Subscribe to their list/ }),
    );

    expect(preferences.getSnapshot().subscriptions).toMatchObject([
      { pubkey, trusted: [ALICE] },
    ]);
    expect(
      screen.getByRole("button", { name: /Unsubscribe from their list/ }),
    ).toBeInTheDocument();
  });

  it("says when the author has no list", async () => {
    const { user, transport } = renderCard();

    await user.click(screen.getByRole("button", { name: /^Author npub1/ }));
    transport.answerQuery([]);

    expect(
      await screen.findByRole("heading", { name: "No list yet" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Subscribe to their list/ }),
    ).not.toBeInTheDocument();
  });

  it("trusts the author", async () => {
    const { user, pubkey, preferences } = renderCard();

    await user.click(screen.getByRole("button", { name: /^Author npub1/ }));
    await user.click(screen.getByRole("button", { name: /Trust/ }));

    expect(preferences.getSnapshot().trusted).toContain(pubkey);
  });
});
