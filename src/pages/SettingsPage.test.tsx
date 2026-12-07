import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { npubEncode } from "nostr-tools/nip19";
import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
} from "nostr-tools/pure";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { Providers } from "@/app/Providers";
import { Toaster } from "@/components/ui/sonner";
import { buildListEvent } from "@/features/curation/list-events";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";
import { IdentityService } from "@/features/identity/identity-service";
import { LocalSigner } from "@/features/identity/local-signer";
import { MemoryKeyStore } from "@/features/identity/testing/memory-key-store";
import type { Preferences } from "@/features/preferences/preferences";
import { PreferencesStore } from "@/features/preferences/preferences-store";
import { MemoryPreferencesStorage } from "@/features/preferences/testing/memory-preferences";

import { SettingsPage } from "./SettingsPage";

const ALICE = "a".repeat(64);

function renderSettings(path = "/settings", saved: Partial<Preferences> = {}) {
  const storage = new MemoryPreferencesStorage(JSON.stringify(saved));
  const preferences = new PreferencesStore(storage);
  const feed = fakeFeedStore();
  const local = new LocalSigner(new MemoryKeyStore());
  const identity = new IdentityService(local, () => undefined);
  const router = createMemoryRouter(
    [{ path: "/settings", element: <SettingsPage /> }],
    { initialEntries: [path] },
  );
  render(
    <Providers
      feedStore={feed.store}
      identityService={identity}
      preferencesStore={preferences}
    >
      <RouterProvider router={router} />
      <Toaster />
    </Providers>,
  );
  return { ...feed, preferences, local, router, user: userEvent.setup() };
}

describe("SettingsPage", () => {
  it("opens the tab named in the URL and keeps it in sync", async () => {
    const { router, user } = renderSettings("/settings?tab=relays");

    expect(screen.getByRole("heading", { name: "Relays" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /Appearance/ }));

    expect(router.state.location.search).toBe("?tab=appearance");
  });
});

describe("identity settings", () => {
  it("restores an identity from a backed-up key", async () => {
    const secretKey = generateSecretKey();
    const backup = (await new IdentityService(
      new LocalSigner(Object.assign(new MemoryKeyStore(), { secretKey })),
      () => undefined,
    ).backupKey())!;
    const { user, local } = renderSettings();

    await user.click(await screen.findByRole("button", { name: /Import key/ }));
    await user.type(screen.getByLabelText("Private key (nsec)"), backup);
    await user.click(screen.getByRole("button", { name: "Import" }));

    expect(await screen.findByText("Key imported")).toBeInTheDocument();
    expect(await local.getPublicKey()).toBe(getPublicKey(secretKey));
  });

  it("explains a key that can't be imported", async () => {
    const { user } = renderSettings();

    await user.click(await screen.findByRole("button", { name: /Import key/ }));
    await user.type(screen.getByLabelText("Private key (nsec)"), "nope");
    await user.click(screen.getByRole("button", { name: "Import" }));

    expect(
      await screen.findByText(/Not a valid private key/),
    ).toBeInTheDocument();
  });

  it("shows the backup key only when revealed", async () => {
    const { user, local } = renderSettings();
    await local.getPublicKey();

    await user.click(
      await screen.findByRole("button", { name: /Export backup/ }),
    );
    const key = await screen.findByTestId("backup-key");
    expect(key).not.toHaveTextContent("nsec1");

    await user.click(screen.getByRole("button", { name: "Show key" }));

    expect(key).toHaveTextContent(/^nsec1/);
  });
});

describe("relay settings", () => {
  it("adds a relay after checking its address", async () => {
    const { user, preferences } = renderSettings("/settings?tab=relays");
    const input = screen.getByLabelText("Add relay");

    await user.type(input, "http://insecure.example");
    await user.click(screen.getByRole("button", { name: /Add/ }));
    expect(screen.getByText(/start with wss:\/\//)).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "wss://new.example");
    await user.click(screen.getByRole("button", { name: /Add/ }));

    expect(preferences.getSnapshot().relays).toContainEqual({
      url: "wss://new.example/",
      read: true,
      write: true,
    });
  });

  it("warns when nothing is left to read from, and resets", async () => {
    const { user, preferences } = renderSettings("/settings?tab=relays", {
      relays: [{ url: "wss://only.example", read: true, write: true }],
    });

    await user.click(
      screen.getByRole("switch", { name: "Read from wss://only.example" }),
    );
    expect(screen.getByText(/No relay to read from/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset to defaults" }));

    expect(preferences.getSnapshot().relays).toBeNull();
  });
});

describe("curation settings", () => {
  it("removes an author from your lists", async () => {
    const { user, preferences } = renderSettings("/settings?tab=curation", {
      muted: [ALICE],
    });
    const muted = screen.getByRole("list", { name: "Muted authors" });

    await user.click(within(muted).getByRole("button", { name: /Remove/ }));

    expect(preferences.getSnapshot().muted).toEqual([]);
  });

  it("previews a list before subscribing to it", async () => {
    const { user, preferences, transport } = renderSettings(
      "/settings?tab=curation",
    );
    const publisher = getPublicKey(generateSecretKey());

    await user.click(
      screen.getByRole("button", { name: /Subscribe to a list/ }),
    );
    await user.type(
      screen.getByLabelText("Their public key"),
      npubEncode(publisher),
    );
    await user.click(screen.getByRole("button", { name: "Preview" }));
    transport.answerQuery([]);

    expect(
      await screen.findByText(/No Portly lists found/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subscribe" })).toBeDisabled();
    expect(preferences.getSnapshot().subscriptions).toEqual([]);
  });

  it("subscribes to a list it found", async () => {
    const { user, preferences, transport } = renderSettings(
      "/settings?tab=curation",
    );
    const secretKey = generateSecretKey();
    const list = finalizeEvent(buildListEvent("muted", [ALICE]), secretKey);

    await user.click(
      screen.getByRole("button", { name: /Subscribe to a list/ }),
    );
    await user.type(
      screen.getByLabelText("Their public key"),
      npubEncode(getPublicKey(secretKey)),
    );
    await user.click(screen.getByRole("button", { name: "Preview" }));
    transport.answerQuery([list]);
    expect(await screen.findByText(/mutes 1 author/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(preferences.getSnapshot().subscriptions).toMatchObject([
      { pubkey: getPublicKey(secretKey), muted: [ALICE] },
    ]);
  });

  it("browses published lists and subscribes to one", async () => {
    const { user, preferences, transport } = renderSettings(
      "/settings?tab=curation",
    );
    const curator = generateSecretKey();

    await user.click(screen.getByRole("button", { name: /Browse lists/ }));
    transport.answerQuery([
      finalizeEvent(buildListEvent("trusted", [ALICE]), curator),
    ]);
    const lists = await screen.findByRole("list", { name: "Published lists" });
    expect(within(lists).getByText(/Trusts 1 · mutes 0/)).toBeInTheDocument();
    await user.click(within(lists).getByRole("button", { name: "Subscribe" }));

    expect(preferences.getSnapshot().subscriptions).toMatchObject([
      { pubkey: getPublicKey(curator), trusted: [ALICE] },
    ]);
    expect(
      within(lists).getByRole("button", { name: "Unsubscribe" }),
    ).toBeInTheDocument();
  });

  it("rejects anything but a public key", async () => {
    const { user } = renderSettings("/settings?tab=curation");

    await user.click(
      screen.getByRole("button", { name: /Subscribe to a list/ }),
    );
    await user.type(screen.getByLabelText("Their public key"), "alice");
    await user.click(screen.getByRole("button", { name: "Preview" }));

    expect(screen.getByText(/starting with npub1/)).toBeInTheDocument();
  });
});

describe("appearance settings", () => {
  it("reduces motion regardless of the system setting", async () => {
    const { user, preferences } = renderSettings("/settings?tab=appearance");

    await user.click(screen.getByRole("switch", { name: "Reduce motion" }));

    expect(preferences.getSnapshot().reduceMotion).toBe(true);
    expect(document.documentElement).toHaveClass("reduce-motion");
  });

  it("saves the smooth cursor switch", async () => {
    const { user, preferences } = renderSettings("/settings?tab=appearance");

    await user.click(screen.getByRole("switch", { name: "Smooth cursor" }));

    expect(preferences.getSnapshot().smoothCursor).toBe(false);
  });
});
