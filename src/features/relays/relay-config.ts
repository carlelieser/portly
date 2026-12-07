import { normalizeURL } from "nostr-tools/utils";

import type { RelaySetting } from "@/features/preferences/preferences";

import { configuredRelays } from "./default-relays";

export { configuredRelays, DEFAULT_RELAYS } from "./default-relays";

/** The build's relays, read and write. */
export function defaultRelaySettings(
  override: string | undefined = import.meta.env?.VITE_RELAYS,
): RelaySetting[] {
  return configuredRelays(override).map((url) => ({
    url,
    read: true,
    write: true,
  }));
}

export function readRelays(settings: RelaySetting[]): string[] {
  return settings.filter((relay) => relay.read).map((relay) => relay.url);
}

export function writeRelays(settings: RelaySetting[]): string[] {
  return settings.filter((relay) => relay.write).map((relay) => relay.url);
}

export type RelayUrlCheck =
  { ok: true; url: string } | { ok: false; message: string };

/** Validates a relay address typed into settings. */
export function checkRelayUrl(
  input: string,
  existing: RelaySetting[],
): RelayUrlCheck {
  const trimmed = input.trim();
  if (!trimmed.startsWith("wss://"))
    return { ok: false, message: "Relay addresses start with wss://" };
  let url: string;
  try {
    url = normalizeURL(trimmed);
  } catch (error) {
    return { ok: false, message: `Not a valid address: ${String(error)}` };
  }
  const isDuplicate = existing.some((relay) => normalizeURL(relay.url) === url);
  return isDuplicate
    ? { ok: false, message: "That relay is already in the list" }
    : { ok: true, url };
}
