import { TriangleAlert } from "lucide-react";
import { normalizeURL } from "nostr-tools/utils";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useFeed } from "@/features/feed/feed-context";
import type { RelaySetting } from "@/features/preferences/preferences";
import {
  usePreferences,
  usePreferencesStore,
} from "@/features/preferences/preferences-context";
import {
  defaultRelaySettings,
  readRelays,
  writeRelays,
} from "@/features/relays/relay-config";

import { AddRelayForm } from "./AddRelayForm";
import { applyRelayChange, type RelayChange } from "./relay-list";
import { RelayRow } from "./RelayRow";
import { SettingsSection } from "./SettingsSection";

function RelayWarnings({ relays }: { relays: RelaySetting[] }) {
  const warnings = [
    readRelays(relays).length === 0 &&
      "No relay to read from: no reports will load.",
    writeRelays(relays).length === 0 &&
      "No relay to write to: you can't publish.",
  ].filter((warning): warning is string => typeof warning === "string");
  if (warnings.length === 0) return null;
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertDescription>
        {warnings.map((warning) => (
          <p key={warning}>{warning}</p>
        ))}
      </AlertDescription>
    </Alert>
  );
}

function useRelaySettings() {
  const { relays: saved } = usePreferences();
  const preferences = usePreferencesStore();
  const { relays: connections } = useFeed();
  const relays = saved ?? defaultRelaySettings();
  const connected = new Set(
    connections
      .filter((relay) => relay.isConnected)
      .map((relay) => normalizeURL(relay.url)),
  );
  const save = (next: RelaySetting[] | null, message: string) => {
    preferences.update((current) => ({ ...current, relays: next }));
    toast(message);
  };
  return {
    relays,
    isCustom: saved !== null,
    isConnected: (url: string) => connected.has(normalizeURL(url)),
    change: (relayChange: RelayChange) =>
      save(applyRelayChange(relays, relayChange), "Relays updated"),
    reset: () => save(null, "Relays reset to defaults"),
  };
}

export function RelaySettings() {
  const { relays, isCustom, isConnected, change, reset } = useRelaySettings();
  return (
    <SettingsSection
      title="Relays"
      description="Independent servers that carry reports. Read relays fill your feed; write relays receive what you publish."
    >
      <RelayWarnings relays={relays} />
      <ul className="divide-y" aria-label="Relays">
        {relays.map((relay) => (
          <RelayRow
            key={relay.url}
            relay={relay}
            isConnected={isConnected(relay.url)}
            onChange={change}
          />
        ))}
      </ul>
      <AddRelayForm
        relays={relays}
        onAdd={(url) => change({ type: "add", url })}
      />
      <Button variant="ghost" disabled={!isCustom} onClick={reset}>
        Reset to defaults
      </Button>
    </SettingsSection>
  );
}
