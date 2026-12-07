import { homedir } from "node:os";
import path from "node:path";

import { configuredRelays } from "../../src/features/relays/default-relays.ts";

/**
 * Deploy settings from environment variables. Every target is optional: the
 * deploy runs the steps whose settings are present and skips the rest.
 */

export interface KuboNode {
  /** RPC base URL, e.g. http://127.0.0.1:5001 */
  apiUrl: string;
  /** Sent as the Authorization header when the RPC is behind auth. */
  authorization?: string;
  /** Shown in step names and errors; the own node has none. */
  name?: string;
}

/** A hosted Kubo-compatible RPC, such as Filebase's, that takes the CAR. */
export interface RemoteKubo extends KuboNode {
  name: string;
}

export interface PinningService {
  name: string;
  /** Pinning Service API base URL, e.g. https://api.pinata.cloud/psa */
  endpoint: string;
  token: string;
}

export interface CloudflareDns {
  zoneId: string;
  token: string;
}

export interface DeployConfig {
  siteDir: string;
  ensName: string;
  kubo?: KuboNode;
  remoteNodes: RemoteKubo[];
  pinningServices: PinningService[];
  /** Multiaddrs of nodes that hold the content, passed to pinning services. */
  origins: string[];
  arweaveJwkPath?: string;
  /** Hex secret key that signs the release announcement on Nostr. */
  releaseKeyPath?: string;
  /** Relays that get the announcement. */
  releaseRelays: string[];
  dnslinkDomain?: string;
  cloudflare?: CloudflareDns;
}

type Env = Record<string, string | undefined>;

/** Env files don't expand `~`, so a home-relative path is expanded here. */
function expandHome(file: string | undefined): string | undefined {
  if (!file?.startsWith("~/")) return file;
  return path.join(homedir(), file.slice(2));
}

/** Parses a JSON array of objects whose `keys` all hold strings. */
function parseJsonList(
  raw: string | undefined,
  variable: string,
  keys: string[],
): Record<string, string>[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  const isValid =
    Array.isArray(parsed) &&
    parsed.every((entry) =>
      keys.every((key) => typeof entry?.[key] === "string"),
    );
  if (!isValid) {
    throw new Error(
      `${variable} must be a JSON array of { ${keys.join(", ")} }`,
    );
  }
  return parsed as Record<string, string>[];
}

function parsePinningServices(raw: string | undefined): PinningService[] {
  return parseJsonList(raw, "PINNING_SERVICES", [
    "name",
    "endpoint",
    "token",
  ]).map(({ name, endpoint, token }) => ({ name, endpoint, token }));
}

function parseRemoteNodes(raw: string | undefined): RemoteKubo[] {
  return parseJsonList(raw, "KUBO_REMOTES", ["name", "url", "token"]).map(
    ({ name, url, token }) => ({
      name,
      apiUrl: url,
      authorization: `Bearer ${token}`,
    }),
  );
}

function parseCloudflare(env: Env): CloudflareDns | undefined {
  const zoneId = env.CLOUDFLARE_ZONE_ID;
  const token = env.CLOUDFLARE_API_TOKEN;
  if (!zoneId && !token) return undefined;
  if (!zoneId || !token) {
    throw new Error("Set both CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN");
  }
  return { zoneId, token };
}

export function readDeployConfig(env: Env): DeployConfig {
  const kuboUrl = env.KUBO_API_URL;
  return {
    siteDir: env.SITE_DIR ?? "dist",
    ensName: env.ENS_NAME ?? "portlyapp.eth",
    kubo: kuboUrl
      ? { apiUrl: kuboUrl, authorization: env.KUBO_API_AUTH }
      : undefined,
    remoteNodes: parseRemoteNodes(env.KUBO_REMOTES),
    pinningServices: parsePinningServices(env.PINNING_SERVICES),
    origins: (env.IPFS_ORIGINS ?? "").split(",").filter(Boolean),
    arweaveJwkPath: expandHome(env.ARWEAVE_JWK_PATH),
    releaseKeyPath: expandHome(env.RELEASE_NOSTR_KEY_PATH),
    releaseRelays: configuredRelays(env.RELEASE_RELAYS),
    dnslinkDomain: env.DNSLINK_DOMAIN,
    cloudflare: parseCloudflare(env),
  };
}
