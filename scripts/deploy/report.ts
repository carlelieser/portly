import { mirrorsFor } from "../../src/features/build/build-location.ts";
import { ensContenthash, ensRecordsUrl } from "./names.ts";
import type { StepResult } from "./steps.ts";

export interface DeploySummary {
  cid: string;
  ensName: string;
  arweaveTxId?: string;
  steps: StepResult[];
}

const MARKS = { done: "✓", skipped: "-", failed: "✗" } as const;

function gatewayLines(cid: string, arweaveTxId?: string): string[] {
  const ipfs = mirrorsFor({ kind: "ipfs", cid });
  const arweave = arweaveTxId
    ? mirrorsFor({ kind: "arweave", txId: arweaveTxId })
    : [];
  // The ENS mirror appears in both lists; show it once.
  const unique = new Map([...ipfs, ...arweave].map((m) => [m.url, m]));
  return [...unique.values()].map((mirror) => `  ${mirror.url}`);
}

export function formatSummary(summary: DeploySummary): string {
  const { cid, ensName, arweaveTxId, steps } = summary;
  return [
    `CID         ${cid}`,
    `Arweave tx  ${arweaveTxId ?? "(not uploaded)"}`,
    "",
    "Steps",
    ...(steps.length > 0
      ? steps.map(
          (step) => `  ${MARKS[step.status]} ${step.name}: ${step.detail}`,
        )
      : ["  (dry run: nothing published)"]),
    "",
    "Gateways",
    ...gatewayLines(cid, arweaveTxId),
    "",
    `ENS: set the contenthash of ${ensName} at ${ensRecordsUrl(ensName)}`,
    `  ENS app (Content Hash): ipfs://${cid}`,
    `  Resolver contract (raw): ${ensContenthash(cid)}`,
  ].join("\n");
}

export function hasFailures(steps: StepResult[]): boolean {
  return steps.some((step) => step.status === "failed");
}
