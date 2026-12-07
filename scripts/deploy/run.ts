import { uploadToArweave } from "./arweave.ts";
import type { DeployConfig } from "./config.ts";
import { importToKubo, pinRemotely } from "./ipfs.ts";
import { dnslinkRecord, setDnslink } from "./names.ts";
import { packSite } from "./pack.ts";
import type { DeploySummary } from "./report.ts";
import { runStep, type StepResult } from "./steps.ts";

async function ipfsSteps(
  config: DeployConfig,
  site: Awaited<ReturnType<typeof packSite>>,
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
  const pins = await Promise.all(
    config.pinningServices.map((service) =>
      runStep(`Pin: ${service.name}`, null, async () => {
        const pin = await pinRemotely(service, site.cid, config.origins);
        return `${pin.status} (request ${pin.requestid})`;
      }),
    ),
  );
  const noPins: StepResult[] = pins.length
    ? []
    : [
        {
          name: "Pinning services",
          status: "skipped",
          detail: "PINNING_SERVICES not set",
        },
      ];
  return [kubo, ...pins, ...noPins];
}

function dnslinkSkipReason(config: DeployConfig, cid: string): string | null {
  if (!config.dnslinkDomain) return "DNSLINK_DOMAIN not set";
  if (config.cloudflare) return null;
  const record = dnslinkRecord(config.dnslinkDomain, cid);
  return `no Cloudflare token; set TXT ${record.name} to "${record.content}"`;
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
    steps: [...ipfs, arweave, dnslink],
  };
}
