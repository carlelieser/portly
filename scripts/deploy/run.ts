import { announceRelease } from "./announce.ts";
import { uploadToArweave } from "./arweave.ts";
import type { DeployConfig } from "./config.ts";
import { importToKubo, pinRemotely } from "./ipfs.ts";
import { dnslinkRecord, setDnslink } from "./names.ts";
import { packSite } from "./pack.ts";
import type { DeploySummary } from "./report.ts";
import { runStep, type StepResult } from "./steps.ts";

type PackedSite = Awaited<ReturnType<typeof packSite>>;

/** Hosted copies: CAR uploads to remote nodes and pins by CID, in parallel. */
function remoteCopySteps(
  config: DeployConfig,
  site: PackedSite,
): Promise<StepResult[]> {
  const uploads = config.remoteNodes.map((node) =>
    runStep(`Upload: ${node.name}`, null, async () => {
      await importToKubo(node, site.car, site.cid);
      return "imported and pinned";
    }),
  );
  const pins = config.pinningServices.map((service) =>
    runStep(`Pin: ${service.name}`, null, async () => {
      const pin = await pinRemotely(service, site.cid, config.origins);
      return `${pin.status} (request ${pin.requestid})`;
    }),
  );
  return Promise.all([...uploads, ...pins]);
}

const NO_REMOTE_COPIES: StepResult = {
  name: "Remote copies",
  status: "skipped",
  detail: "KUBO_REMOTES and PINNING_SERVICES not set",
};

async function ipfsSteps(
  config: DeployConfig,
  site: PackedSite,
): Promise<StepResult[]> {
  // The own node goes first, so pinning services can fetch from it.
  const kubo = await runStep(
    "Kubo node",
    config.kubo ? null : "KUBO_API_URL not set",
    async () => {
      await importToKubo(config.kubo!, site.car, site.cid);
      return "imported and pinned";
    },
  );
  const remote = await remoteCopySteps(config, site);
  return [kubo, ...(remote.length ? remote : [NO_REMOTE_COPIES])];
}

function dnslinkSkipReason(config: DeployConfig, cid: string): string | null {
  if (!config.dnslinkDomain) return "DNSLINK_DOMAIN not set";
  if (config.cloudflare) return null;
  const record = dnslinkRecord(config.dnslinkDomain, cid);
  return `no Cloudflare token; set TXT ${record.name} to "${record.content}"`;
}

function announceSkipReason(
  config: DeployConfig,
  arweaveTxId: string | undefined,
): string | null {
  if (!config.releaseKeyPath) return "RELEASE_NOSTR_KEY_PATH not set";
  return arweaveTxId ? null : "no Arweave upload to announce";
}

/** Tells copies on IPFS where their Arweave twin is. */
function announceStep(
  config: DeployConfig,
  cid: string,
  arweaveTxId: string | undefined,
): Promise<StepResult> {
  return runStep(
    "Announce: Nostr",
    announceSkipReason(config, arweaveTxId),
    async () => {
      const accepted = await announceRelease(
        cid,
        arweaveTxId!,
        config.releaseKeyPath!,
        config.releaseRelays,
      );
      return `${accepted} of ${config.releaseRelays.length} relays accepted`;
    },
  );
}

/** Packs the site and runs every configured deploy step. */
export async function runDeploy(config: DeployConfig): Promise<DeploySummary> {
  const site = await packSite(config.siteDir);
  const ipfs = await ipfsSteps(config, site);
  let arweaveTxId: string | undefined;
  const arweave = await runStep(
    "Arweave",
    config.arweaveJwkPath ? null : "ARWEAVE_JWK_PATH not set",
    async () => {
      arweaveTxId = await uploadToArweave(
        config.siteDir,
        config.arweaveJwkPath!,
      );
      return `manifest ${arweaveTxId}`;
    },
  );
  const announce = await announceStep(config, site.cid, arweaveTxId);
  const dnslink = await runStep(
    "DNSLink",
    dnslinkSkipReason(config, site.cid),
    async () => {
      const record = dnslinkRecord(config.dnslinkDomain!, site.cid);
      await setDnslink(config.cloudflare!, record);
      return `${record.name} updated`;
    },
  );
  return {
    cid: site.cid,
    ensName: config.ensName,
    arweaveTxId,
    steps: [...ipfs, arweave, announce, dnslink],
  };
}
