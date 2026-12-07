// Independent operators; see docs/architecture.md §7. Overridden at build time by VITE_RELAYS.
export const DEFAULT_RELAYS = [
  "wss://relay.damus.io",
  "wss://nos.lol",
  "wss://relay.primal.net",
  "wss://relay.snort.social",
  "wss://nostr.mom",
  "wss://offchain.pub",
] as const;

function isRelayUrl(url: string): boolean {
  return url.startsWith("wss://") || url.startsWith("ws://");
}

export function configuredRelays(override: string | undefined): string[] {
  const urls = (override ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(isRelayUrl);
  return urls.length > 0 ? urls : [...DEFAULT_RELAYS];
}
