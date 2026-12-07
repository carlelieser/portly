/** The protocols Portly runs on, and where to learn about each. */
export const PROTOCOL_URLS = {
  IPFS: "https://ipfs.tech",
  Arweave: "https://arweave.org",
  Nostr: "https://nostr.com",
} as const;

export type Protocol = keyof typeof PROTOCOL_URLS;
