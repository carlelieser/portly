import { readFile } from "node:fs/promises";

import { hexToBytes } from "nostr-tools/utils";

const SECRET_KEY_PATTERN = /^[0-9a-f]{64}$/;

/** Reads the release key file: one line of hex, as `pnpm release:key` writes it. */
export async function readReleaseKey(keyPath: string): Promise<Uint8Array> {
  const hex = (await readFile(keyPath, "utf8")).trim();
  if (!SECRET_KEY_PATTERN.test(hex)) {
    throw new Error(`${keyPath} must hold a 64-character hex secret key`);
  }
  return hexToBytes(hex);
}
