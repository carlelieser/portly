import type { WindowNostr } from "nostr-tools/nip07";
import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  verifyEvent,
} from "nostr-tools/pure";
import { npubEncode } from "nostr-tools/nip19";
import { describe, expect, it, vi } from "vitest";

import { mineEvent, type MinedEvent } from "@/features/pow/pow";

import { ExtensionSigner } from "./extension-signer";
import { IdentityService } from "./identity-service";
import { LocalSigner } from "./local-signer";
import { MemoryKeyStore } from "./testing/memory-key-store";

function minedFor(pubkey: string): MinedEvent {
  const template = {
    kind: 30078,
    created_at: 1_765_000_000,
    tags: [["t", "portly"]],
    content: "{}",
    pubkey,
  };
  return mineEvent(template, 4)!;
}

function fakeExtension(secretKey: Uint8Array, tamper = false): WindowNostr {
  return {
    getPublicKey: async () => getPublicKey(secretKey),
    signEvent: async (template) =>
      finalizeEvent(
        tamper ? { ...template, content: "changed" } : template,
        secretKey,
      ),
  };
}

describe("LocalSigner", () => {
  it("creates a key on first use and reuses it after", async () => {
    const keyStore = new MemoryKeyStore();
    const signer = new LocalSigner(keyStore);

    expect(await signer.existingPublicKey()).toBeNull();
    const pubkey = await signer.getPublicKey();

    expect(await new LocalSigner(keyStore).getPublicKey()).toBe(pubkey);
    expect(await signer.existingPublicKey()).toBe(pubkey);
    expect(keyStore.saves).toBe(1);
  });

  it("signs mined events without changing their id", async () => {
    const signer = new LocalSigner(new MemoryKeyStore());
    const mined = minedFor(await signer.getPublicKey());

    const signed = await signer.signEvent(mined);

    expect(signed.id).toBe(mined.id);
    expect(verifyEvent(signed)).toBe(true);
  });
});

describe("ExtensionSigner", () => {
  it("returns the extension's signature for the mined event", async () => {
    const secretKey = generateSecretKey();
    const signer = new ExtensionSigner(fakeExtension(secretKey));
    const mined = minedFor(getPublicKey(secretKey));

    expect((await signer.signEvent(mined)).id).toBe(mined.id);
  });

  it("rejects events the extension changed, since that loses the proof-of-work", async () => {
    const secretKey = generateSecretKey();
    const signer = new ExtensionSigner(fakeExtension(secretKey, true));

    await expect(
      signer.signEvent(minedFor(getPublicKey(secretKey))),
    ).rejects.toThrow(/different or invalid/);
  });
});

describe("IdentityService", () => {
  it("prefers a browser extension when one is present", async () => {
    const service = new IdentityService(
      new LocalSigner(new MemoryKeyStore()),
      () => fakeExtension(generateSecretKey()),
    );

    expect(service.signer().kind).toBe("extension");
    expect(await service.identity()).toEqual({ kind: "extension" });
  });

  it("describes a local key, or none yet", async () => {
    const local = new LocalSigner(new MemoryKeyStore());
    const service = new IdentityService(local, () => undefined);

    expect(await service.identity()).toEqual({ kind: "new" });
    const pubkey = await local.getPublicKey();
    expect(await service.identity()).toEqual({ kind: "local", pubkey });
    expect(service.signer().kind).toBe("local");
  });
});

describe("key backup", () => {
  function service() {
    const local = new LocalSigner(new MemoryKeyStore());
    return { local, service: new IdentityService(local, () => undefined) };
  }

  it("has nothing to back up before a key exists", async () => {
    expect(await service().service.backupKey()).toBeNull();
  });

  it("restores the same identity from a backup", async () => {
    const original = service();
    const pubkey = await original.local.getPublicKey();
    const nsec = (await original.service.backupKey())!;
    const restored = service();

    await restored.service.importKey(`  ${nsec}\n`);

    expect(await restored.service.identity()).toEqual({
      kind: "local",
      pubkey,
    });
  });

  it("rejects text that isn't a private key", async () => {
    const { service: identity } = service();

    await expect(identity.importKey("hello")).rejects.toThrow(
      /Not a valid private key/,
    );
    await expect(
      identity.importKey(npubEncode(getPublicKey(generateSecretKey()))),
    ).rejects.toThrow(/Expected a private key/);
  });

  it("replaces the key and tells subscribers", async () => {
    const { local, service: identity } = service();
    const before = await local.getPublicKey();
    const listener = vi.fn();
    identity.subscribe(listener);

    await identity.createNewIdentity();

    expect(await local.getPublicKey()).not.toBe(before);
    expect(listener).toHaveBeenCalledOnce();
  });
});
