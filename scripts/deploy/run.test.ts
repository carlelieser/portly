import { beforeEach, describe, expect, it, vi } from "vitest";

import type { DeployConfig } from "./config.ts";

const calls: string[] = [];
const packSite = vi.fn(async () => ({
  cid: "bafyroot",
  car: new Uint8Array(),
}));
// The import takes a moment, so pins started early would be recorded first.
const importToKubo = vi.fn(async (node: { name?: string }) => {
  await new Promise((resolve) => setTimeout(resolve, 10));
  calls.push(node.name ? `upload:${node.name}` : "kubo");
});
const pinRemotely = vi.fn(async (service: { name: string }) => {
  calls.push(`pin:${service.name}`);
  return { requestid: "r", status: "queued" as const };
});
const uploadToArweave = vi.fn(async () => "tx123");
const setDnslink = vi.fn(async () => {});
const announceRelease = vi.fn(async () => 2);

vi.mock("./pack.ts", () => ({ packSite }));
vi.mock("./ipfs.ts", () => ({ importToKubo, pinRemotely }));
vi.mock("./arweave.ts", () => ({ uploadToArweave }));
vi.mock("./announce.ts", () => ({ announceRelease }));
vi.mock("./names.ts", async (original) => ({
  ...(await original<typeof import("./names.ts")>()),
  setDnslink,
}));

const { runDeploy } = await import("./run.ts");

const BARE: DeployConfig = {
  siteDir: "dist",
  ensName: "portlyapp.eth",
  remoteNodes: [],
  pinningServices: [],
  origins: [],
  releaseRelays: ["wss://a.example", "wss://b.example"],
};

const FULL: DeployConfig = {
  ...BARE,
  kubo: { apiUrl: "http://kubo:5001" },
  remoteNodes: [
    { name: "filebase", apiUrl: "https://rpc", authorization: "Bearer t" },
  ],
  pinningServices: [
    { name: "pinata", endpoint: "https://a", token: "t" },
    { name: "filebase", endpoint: "https://b", token: "t" },
  ],
  arweaveJwkPath: "wallet.json",
  releaseKeyPath: "release.key",
  dnslinkDomain: "portly.example",
  cloudflare: { zoneId: "z", token: "t" },
};

beforeEach(() => {
  vi.clearAllMocks();
  calls.length = 0;
});

describe("runDeploy", () => {
  it("skips every step that has no settings", async () => {
    const summary = await runDeploy(BARE);

    expect(summary.cid).toBe("bafyroot");
    expect(summary.steps.map((step) => step.status)).toEqual([
      "skipped",
      "skipped",
      "skipped",
      "skipped",
      "skipped",
    ]);
    expect(importToKubo).not.toHaveBeenCalled();
  });

  it("imports into the own node before asking services to pin", async () => {
    const summary = await runDeploy(FULL);

    expect(calls[0]).toBe("kubo");
    expect(calls.slice(1).sort()).toEqual([
      "pin:filebase",
      "pin:pinata",
      "upload:filebase",
    ]);
    expect(summary.arweaveTxId).toBe("tx123");
    expect(setDnslink).toHaveBeenCalledWith(FULL.cloudflare, {
      name: "_dnslink.portly.example",
      content: "dnslink=/ipfs/bafyroot",
    });
    expect(summary.steps.every((step) => step.status === "done")).toBe(true);
  });

  it("keeps going when one service fails", async () => {
    pinRemotely.mockRejectedValueOnce(new Error("pinata 401: bad token"));

    const summary = await runDeploy(FULL);

    const statuses = Object.fromEntries(
      summary.steps.map((step) => [step.name, step.status]),
    );
    expect(statuses["Pin: pinata"]).toBe("failed");
    expect(statuses["Pin: filebase"]).toBe("done");
    expect(statuses.Arweave).toBe("done");
  });

  it("uploads the CAR to remote nodes", async () => {
    const summary = await runDeploy(FULL);

    expect(importToKubo).toHaveBeenCalledWith(
      FULL.remoteNodes[0],
      expect.any(Uint8Array),
      "bafyroot",
    );
    const upload = summary.steps.find(
      (step) => step.name === "Upload: filebase",
    );
    expect(upload).toMatchObject({
      status: "done",
      detail: "imported and pinned",
    });
  });

  it("prints the DNSLink record when there's no Cloudflare token", async () => {
    const summary = await runDeploy({
      ...BARE,
      dnslinkDomain: "portly.example",
    });

    const dnslink = summary.steps.find((step) => step.name === "DNSLink");
    expect(dnslink?.status).toBe("skipped");
    expect(dnslink?.detail).toContain(
      'set TXT _dnslink.portly.example to "dnslink=/ipfs/bafyroot"',
    );
  });

  it("announces the Arweave upload for this CID", async () => {
    const summary = await runDeploy(FULL);

    expect(announceRelease).toHaveBeenCalledWith(
      "bafyroot",
      "tx123",
      "release.key",
      FULL.releaseRelays,
    );
    const announce = summary.steps.find(
      (step) => step.name === "Announce: Nostr",
    );
    expect(announce?.detail).toBe("2 of 2 relays accepted");
  });

  it("has nothing to announce when the Arweave upload fails", async () => {
    uploadToArweave.mockRejectedValueOnce(new Error("no credits"));

    const summary = await runDeploy(FULL);

    const announce = summary.steps.find(
      (step) => step.name === "Announce: Nostr",
    );
    expect(announce).toMatchObject({
      status: "skipped",
      detail: "no Arweave upload to announce",
    });
    expect(announceRelease).not.toHaveBeenCalled();
  });
});
