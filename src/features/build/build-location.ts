export type BuildLocation =
  | { kind: "ipfs"; cid: string }
  | { kind: "arweave"; txId: string }
  | { kind: "ens"; name: string }
  | { kind: "unknown" };

export interface Mirror {
  label: string;
  url: string;
}

const CID_PATTERN = /^(bafy[a-z2-7]{50,}|Qm[1-9A-HJ-NP-Za-km-z]{44})$/;
const ARWEAVE_TX_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const ARWEAVE_HOSTS = new Set(["arweave.net", "ar-io.net", "arweave.dev"]);
const ENS_GATEWAY_SUFFIXES = [".limo", ".link"];

export const CANONICAL_ENS_URL = "https://portly.eth.limo";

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
  const isArweaveTx =
    ARWEAVE_HOSTS.has(url.hostname) && ARWEAVE_TX_PATTERN.test(first ?? "");
  return isArweaveTx ? { kind: "arweave", txId: first! } : null;
}

function fromEnsGateway(hostname: string): BuildLocation | null {
  const suffix = ENS_GATEWAY_SUFFIXES.find((candidate) =>
    hostname.endsWith(`.eth${candidate}`),
  );
  return suffix
    ? { kind: "ens", name: hostname.slice(0, -suffix.length) }
    : null;
}

export function detectBuildLocation(href: string): BuildLocation {
  const url = new URL(href);
  return (
    fromSubdomainGateway(url.hostname) ??
    fromPath(url) ??
    fromEnsGateway(url.hostname) ?? { kind: "unknown" }
  );
}

export function mirrorsFor(location: BuildLocation): Mirror[] {
  const ens: Mirror = { label: "portly.eth.limo", url: CANONICAL_ENS_URL };
  switch (location.kind) {
    case "ipfs":
      return [
        { label: "dweb.link", url: `https://${location.cid}.ipfs.dweb.link` },
        { label: "w3s.link", url: `https://${location.cid}.ipfs.w3s.link` },
        { label: "ipfs.io", url: `https://ipfs.io/ipfs/${location.cid}/` },
        ens,
      ];
    case "arweave":
      return [
        { label: "arweave.net", url: `https://arweave.net/${location.txId}` },
        { label: "ar-io.net", url: `https://ar-io.net/${location.txId}` },
        ens,
      ];
    default:
      return [ens];
  }
}
