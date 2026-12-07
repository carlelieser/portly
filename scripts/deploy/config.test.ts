import { homedir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { DEFAULT_RELAYS } from "../../src/features/relays/default-relays.ts";
import { readDeployConfig } from "./config.ts";

describe("readDeployConfig", () => {
  it("defaults to no targets beyond the printed ENS value", () => {
    expect(readDeployConfig({})).toEqual({
      siteDir: "dist",
      ensName: "portlyapp.eth",
      kubo: undefined,
      remoteNodes: [],
      pinningServices: [],
      origins: [],
      arweaveJwkPath: undefined,
      releaseKeyPath: undefined,
      releaseRelays: [...DEFAULT_RELAYS],
      dnslinkDomain: undefined,
      cloudflare: undefined,
    });
  });

  it("reads every target", () => {
    const config = readDeployConfig({
      KUBO_API_URL: "http://127.0.0.1:5001",
      KUBO_API_AUTH: "Basic abc",
      PINNING_SERVICES: JSON.stringify([
        {
          name: "pinata",
          endpoint: "https://api.pinata.cloud/psa",
          token: "t",
        },
      ]),
      IPFS_ORIGINS: "/dns4/a/tcp/4001/p2p/x,/dns4/b/tcp/4001/p2p/y",
      ARWEAVE_JWK_PATH: "wallet.json",
      DNSLINK_DOMAIN: "portly.example",
      CLOUDFLARE_ZONE_ID: "zone",
      CLOUDFLARE_API_TOKEN: "token",
    });

    expect(config.kubo).toEqual({
      apiUrl: "http://127.0.0.1:5001",
      authorization: "Basic abc",
    });
    expect(config.pinningServices).toHaveLength(1);
    expect(config.origins).toHaveLength(2);
    expect(config.cloudflare).toEqual({ zoneId: "zone", token: "token" });
  });

  it("rejects malformed pinning services", () => {
    expect(() =>
      readDeployConfig({ PINNING_SERVICES: '[{"name":"x"}]' }),
    ).toThrow("PINNING_SERVICES must be a JSON array");
  });

  it("reads remote nodes with a bearer token", () => {
    const config = readDeployConfig({
      KUBO_REMOTES: JSON.stringify([
        { name: "filebase", url: "https://rpc.filebase.io", token: "secret" },
      ]),
    });

    expect(config.remoteNodes).toEqual([
      {
        name: "filebase",
        apiUrl: "https://rpc.filebase.io",
        authorization: "Bearer secret",
      },
    ]);
  });

  it("rejects malformed remote nodes", () => {
    expect(() =>
      readDeployConfig({ KUBO_REMOTES: '[{"name":"x","url":"y"}]' }),
    ).toThrow("KUBO_REMOTES must be a JSON array of { name, url, token }");
  });

  it("rejects half a Cloudflare setup", () => {
    expect(() => readDeployConfig({ CLOUDFLARE_ZONE_ID: "zone" })).toThrow(
      "Set both CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN",
    );
  });

  it("expands a home-relative wallet path", () => {
    const config = readDeployConfig({ ARWEAVE_JWK_PATH: "~/keys/wallet.json" });

    expect(config.arweaveJwkPath).toBe(
      path.join(homedir(), "keys/wallet.json"),
    );
  });

  it("reads the release key and its relays", () => {
    const config = readDeployConfig({
      RELEASE_NOSTR_KEY_PATH: "~/keys/release.key",
      RELEASE_RELAYS: "wss://a.example, wss://b.example",
    });

    expect(config.releaseKeyPath).toBe(
      path.join(homedir(), "keys/release.key"),
    );
    expect(config.releaseRelays).toEqual([
      "wss://a.example",
      "wss://b.example",
    ]);
  });
});
