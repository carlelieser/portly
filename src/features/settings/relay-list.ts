import type { RelaySetting } from "@/features/preferences/preferences";

export type RelayChange =
  | { type: "add"; url: string }
  | { type: "remove"; url: string }
  | { type: "toggle"; url: string; mode: "read" | "write"; isOn: boolean };

export function applyRelayChange(
  relays: RelaySetting[],
  change: RelayChange,
): RelaySetting[] {
  if (change.type === "add")
    return [...relays, { url: change.url, read: true, write: true }];
  if (change.type === "remove")
    return relays.filter((relay) => relay.url !== change.url);
  return relays.map((relay) =>
    relay.url === change.url ? { ...relay, [change.mode]: change.isOn } : relay,
  );
}
