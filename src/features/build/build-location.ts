import { arweaveSandbox } from "./arweave-sandbox.ts";

export type BuildLocation =
  | { kind: "ipfs"; cid: string }
  | { kind: "arweave"; txId: string }
  /** An ENS gateway such as portlyapp.eth.limo; `cid` once the gateway names it. */
  | { kind: "ens"; name: string; cid?: string }
  /** Any other host, such as a DNSLink domain; `cid` once it names it. */
  | { kind: "domain"; name: string; cid?: string }
  | { kind: "unknown" };

export interface Mirror {
  label: string;
  url: string;
}

const CID_PATTERN = /^(bafy[a-z2-7]{50,}|Qm[1-9A-HJ-NP-Za-km-z]{44})$/;
const ARWEAVE_TX_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const ARWEAVE_HOSTS = new Set([
  "arweave.net",
  "ar-io.net",
  "arweave.dev",
  "turbo-gateway.com",
]);
const ENS_GATEWAY_SUFFIXES = [".limo", ".link"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export const CANONICAL_ENS_URL = "https://portlyapp.eth.limo";

function fromSubdomainGateway(hostname: string): BuildLocation | null {
  const [label, namespace] = hostname.split(".");
  const isIpfsSubdomain = namespace === "ipfs" && CID_PATTERN.test(label ?? "");
  return isIpfsSubdomain ? { kind: "ipfs", cid: label! } : null;
}

function fromPath(url: URL): BuildLocation | null {
  const [first, second] = url.pathname.split("/").filter(Boolean);
  if (first === "ipfs" && CID_PATTERN.test(second ?? "")) {
    return { kind: "ipfs", cid: second! };
  }
  if (!ARWEAVE_TX_PATTERN.test(first ?? "")) return null;
  const isArweaveTx =
    ARWEAVE_HOSTS.has(url.hostname) || isSandboxFor(url.hostname, first!);
  return isArweaveTx ? { kind: "arweave", txId: first! } : null;
}

/** ar.io gateways serve each upload from a subdomain derived from its ID. */
function isSandboxFor(hostname: string, txId: string): boolean {
  return hostname.split(".")[0] === arweaveSandbox(txId);
}

function fromEnsGateway(hostname: string): BuildLocation | null {
  const suffix = ENS_GATEWAY_SUFFIXES.find((candidate) =>
    hostname.endsWith(`.eth${candidate}`),
  );
  return suffix
    ? { kind: "ens", name: hostname.slice(0, -suffix.length) }
    : null;
}

function fromHost(hostname: string): BuildLocation {
  const isLocal = LOCAL_HOSTS.has(hostname) || hostname.endsWith(".localhost");
  return isLocal ? { kind: "unknown" } : { kind: "domain", name: hostname };
}

export function detectBuildLocation(href: string): BuildLocation {
  const url = new URL(href);
  return (
    fromSubdomainGateway(url.hostname) ??
    fromPath(url) ??
    fromEnsGateway(url.hostname) ??
    fromHost(url.hostname)
  );
}

/** Reads the CID from a gateway's `X-Ipfs-Path` header, e.g. `/ipfs/<cid>/`. */
export function cidFromIpfsPath(header: string | null): string | null {
  const [namespace, cid] = (header ?? "").split("/").filter(Boolean);
  return namespace === "ipfs" && CID_PATTERN.test(cid ?? "") ? cid! : null;
}

/** The CID this copy is served from, when known. */
export function servedCid(location: BuildLocation): string | null {
  if (location.kind === "ipfs") return location.cid;
  if (location.kind === "ens" || location.kind === "domain") {
    return location.cid ?? null;
  }
  return null;
}

const ENS_MIRROR: Mirror = {
  label: "portlyapp.eth.limo",
  url: CANONICAL_ENS_URL,
};

function ipfsMirrors(cid: string): Mirror[] {
  return [
    { label: "dweb.link", url: `https://${cid}.ipfs.dweb.link` },
    { label: "w3s.link", url: `https://${cid}.ipfs.w3s.link` },
    { label: "ipfs.io", url: `https://ipfs.io/ipfs/${cid}/` },
    ENS_MIRROR,
  ];
}

/**
 * Gateways serving this build. `arweaveTwin` is the Arweave upload of the same
 * build, which a copy on IPFS learns from the release announcement.
 */
export function mirrorsFor(
  location: BuildLocation,
  arweaveTwin: string | null = null,
): Mirror[] {
  if (location.kind === "arweave") {
    return [
      { label: "arweave.net", url: `https://arweave.net/${location.txId}` },
      { label: "ar-io.net", url: `https://ar-io.net/${location.txId}` },
      {
        label: "turbo-gateway.com",
        url: `https://turbo-gateway.com/${location.txId}`,
      },
      ENS_MIRROR,
    ];
  }
  const cid = servedCid(location);
  if (!cid) return [ENS_MIRROR];
  const twin: Mirror[] = arweaveTwin
    ? [{ label: "arweave.net", url: `https://arweave.net/${arweaveTwin}` }]
    : [];
  return [...ipfsMirrors(cid), ...twin];
}
