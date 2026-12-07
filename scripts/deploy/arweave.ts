import { readFile } from "node:fs/promises";

import { TurboFactory } from "@ardrive/turbo-sdk";

/** Tags every Portly upload, so the archive and mirrors can find them. */
export const PORTLY_TAGS = [{ name: "App-Name", value: "Portly" }];

/**
 * Uploads the site to Arweave through Turbo, paid by the wallet at `jwkPath`.
 * Returns the manifest's transaction ID, which serves the site at
 * https://arweave.net/<id>/.
 */
export async function uploadToArweave(
  siteDir: string,
  jwkPath: string,
): Promise<string> {
  const jwk = JSON.parse(await readFile(jwkPath, "utf8"));
  const turbo = TurboFactory.authenticated({ privateKey: jwk });
  const { manifestResponse } = await turbo.uploadFolder({
    folderPath: siteDir,
    dataItemOpts: { tags: PORTLY_TAGS },
    manifestOptions: { indexFile: "index.html", fallbackFile: "index.html" },
    throwOnFailure: true,
  });
  if (!manifestResponse) throw new Error("Turbo returned no manifest");
  return manifestResponse.id;
}
