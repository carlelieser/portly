import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { generateSecretKey, getPublicKey, verifyEvent } from "nostr-tools/pure";
import type { NostrEvent } from "nostr-tools/pure";
import { bytesToHex } from "nostr-tools/utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

const published: NostrEvent[] = [];
const outcomes: Array<"ok" | "fail"> = [];
const publishParams: unknown[] = [];
vi.mock("nostr-tools/pool", () => ({
  SimplePool: class {
    publish(relays: string[], event: NostrEvent, params?: unknown) {
      published.push(event);
      publishParams.push(params);
      return relays.map((_, index) =>
        outcomes[index] === "fail"
          ? Promise.reject(new Error("blocked"))
          : Promise.resolve("ok"),
      );
    }
    close() {}
  },
}));

const { announceRelease, RELAY_WAIT_MS } = await import("./announce.ts");

const CID = "bafyroot";
const TX = "k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4";
const RELAYS = ["wss://a.example", "wss://b.example"];

async function keyFile(contents: string): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "portly-key-"));
  const file = path.join(dir, "release.key");
  await writeFile(file, contents);
  return file;
}

beforeEach(() => {
  published.length = 0;
  outcomes.length = 0;
  publishParams.length = 0;
});

describe("announceRelease", () => {
  it("publishes a signed announcement from the release key", async () => {
    const secret = generateSecretKey();
    const file = await keyFile(`${bytesToHex(secret)}\n`);

    const accepted = await announceRelease(CID, TX, file, RELAYS);

    expect(accepted).toBe(2);
    const [event] = published;
    expect(verifyEvent(event!)).toBe(true);
    expect(event!.pubkey).toBe(getPublicKey(secret));
    expect(event!.tags).toContainEqual(["arweave", TX]);
  });

  it("waits longer than the library default for slow relays to connect", async () => {
    const file = await keyFile(bytesToHex(generateSecretKey()));

    await announceRelease(CID, TX, file, RELAYS);

    expect(publishParams).toEqual([{ maxWait: RELAY_WAIT_MS }]);
    expect(RELAY_WAIT_MS).toBeGreaterThan(3_000);
  });

  it("counts only relays that accepted it", async () => {
    outcomes.push("fail", "ok");
    const file = await keyFile(bytesToHex(generateSecretKey()));

    expect(await announceRelease(CID, TX, file, RELAYS)).toBe(1);
  });

  it("fails when no relay accepts it", async () => {
    outcomes.push("fail", "fail");
    const file = await keyFile(bytesToHex(generateSecretKey()));

    await expect(announceRelease(CID, TX, file, RELAYS)).rejects.toThrow(
      "No relay accepted it",
    );
  });

  it("rejects a key file that isn't a hex secret key", async () => {
    const file = await keyFile("nsec1notthis");

    await expect(announceRelease(CID, TX, file, RELAYS)).rejects.toThrow(
      "64-character hex secret key",
    );
    expect(published).toHaveLength(0);
  });
});
