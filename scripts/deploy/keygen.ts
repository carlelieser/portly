// Creates the release key that signs each release's Arweave announcement.
// Run `pnpm release:key [path]`; prints the public key to put in the app.
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

import { npubEncode } from "nostr-tools/nip19";
import { generateSecretKey, getPublicKey } from "nostr-tools/pure";
import { bytesToHex } from "nostr-tools/utils";

const DEFAULT_PATH = path.join(homedir(), ".config/portly/release-nostr.key");

async function main(keyPath: string): Promise<void> {
  const secret = generateSecretKey();
  await mkdir(path.dirname(keyPath), { recursive: true, mode: 0o700 });
  // "wx" refuses to overwrite: replacing the key orphans past announcements.
  await writeFile(keyPath, `${bytesToHex(secret)}\n`, {
    flag: "wx",
    mode: 0o600,
  });
  const pubkey = getPublicKey(secret);
  console.log(`Release key written to ${keyPath}`);
  console.log(`Public key (hex)  ${pubkey}`);
  console.log(`Public key (npub) ${npubEncode(pubkey)}`);
  console.log(`Add RELEASE_NOSTR_KEY_PATH=${keyPath} to .env.deploy.`);
}

await main(process.argv[2] ?? DEFAULT_PATH);
