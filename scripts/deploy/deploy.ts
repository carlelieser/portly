// Deploys the built site. Run `pnpm release` (builds first, reads settings
// from .env.deploy), or `pnpm release:dry` to print the CID and records only.
import { readDeployConfig } from "./config.ts";
import { packSite } from "./pack.ts";
import { formatSummary, hasFailures } from "./report.ts";
import { runDeploy } from "./run.ts";

async function main(argv: string[]): Promise<number> {
  const config = readDeployConfig(process.env);
  if (argv.includes("--dry-run")) {
    const { cid } = await packSite(config.siteDir);
    console.log(formatSummary({ cid, ensName: config.ensName, steps: [] }));
    return 0;
  }
  const summary = await runDeploy(config);
  console.log(formatSummary(summary));
  return hasFailures(summary.steps) ? 1 : 0;
}

process.exitCode = await main(process.argv.slice(2));
