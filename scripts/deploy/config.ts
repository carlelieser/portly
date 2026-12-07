import { homedir } from "node:os";
import path from "node:path";

/**
 * Deploy settings from environment variables. Every target is optional: the
 * deploy runs the steps whose settings are present and skips the rest.
 */

export interface KuboNode {
  /** RPC base URL, e.g. http://127.0.0.1:5001 */
  apiUrl: string;
  /** Sent as the Authorization header when the RPC is behind auth. */
  authorization?: string;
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
  pinningServices: PinningService[];
  /** Multiaddrs of nodes that hold the content, passed to pinning services. */
  origins: string[];
  arweaveJwkPath?: string;
  dnslinkDomain?: string;
  cloudflare?: CloudflareDns;
}

type Env = Record<string, string | undefined>;

/** Env files don't expand `~`, so a home-relative path is expanded here. */
function expandHome(file: string | undefined): string | undefined {
  if (!file?.startsWith("~/")) return file;
  return path.join(homedir(), file.slice(2));
}

function parsePinningServices(raw: string | undefined): PinningService[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  const isValid =
    Array.isArray(parsed) &&
    parsed.every(
      (entry) =>
        typeof entry?.name === "string" &&
        typeof entry?.endpoint === "string" &&
        typeof entry?.token === "string",
    );
  if (!isValid) {
    throw new Error(
      "PINNING_SERVICES must be a JSON array of { name, endpoint, token }",
    );
  }
  return parsed as PinningService[];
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
    ensName: env.ENS_NAME ?? "portly.eth",
    kubo: kuboUrl
      ? { apiUrl: kuboUrl, authorization: env.KUBO_API_AUTH }
      : undefined,
    pinningServices: parsePinningServices(env.PINNING_SERVICES),
    origins: (env.IPFS_ORIGINS ?? "").split(",").filter(Boolean),
    arweaveJwkPath: expandHome(env.ARWEAVE_JWK_PATH),
    dnslinkDomain: env.DNSLINK_DOMAIN,
    cloudflare: parseCloudflare(env),
  };
}
