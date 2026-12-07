const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

function base64UrlToBytes(text: string): Uint8Array {
  const base64 = text.replaceAll("-", "+").replaceAll("_", "/");
  return Uint8Array.from(
    atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    (char) => char.charCodeAt(0),
  );
}

function bytesToBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

/**
 * The subdomain ar.io gateways redirect a transaction to, so each upload runs
 * on its own origin: the transaction ID's bytes in unpadded lowercase base32.
 */
export function arweaveSandbox(txId: string): string {
  return bytesToBase32(base64UrlToBytes(txId));
}
