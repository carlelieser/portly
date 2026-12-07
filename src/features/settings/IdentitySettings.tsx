import { npubEncode } from "nostr-tools/nip19";

import { KeyText } from "@/components/KeyText";
import { useIdentity } from "@/features/identity/identity-context";
import type { Identity } from "@/features/identity/identity-service";

import { BackupKeyDialog } from "./BackupKeyDialog";
import { ImportKeyDialog } from "./ImportKeyDialog";
import { NewIdentityDialog } from "./NewIdentityDialog";
import { SettingsSection } from "./SettingsSection";

function CurrentIdentity({ identity }: { identity: Identity }) {
  if (identity.kind === "extension") {
    return (
      <p className="text-sm text-muted-foreground">
        Signing with your browser extension (NIP-07). Your key and its backup
        are managed there.
      </p>
    );
  }
  if (identity.kind === "new") {
    return (
      <p className="text-sm text-muted-foreground">
        No identity yet. One is created in this browser when you first submit a
        report, or you can import a key you already have.
      </p>
    );
  }
  return (
    <div className="space-y-1 text-sm">
      <KeyText label="Public key" value={npubEncode(identity.pubkey)} />
      <p className="text-muted-foreground">
        Stored only in this browser. Back it up so you don't lose it.
      </p>
    </div>
  );
}

function IdentityActions({ identity }: { identity: Identity }) {
  if (identity.kind === "extension") return null;
  const hasKey = identity.kind === "local";
  return (
    <div className="flex flex-wrap gap-2">
      {hasKey ? <BackupKeyDialog /> : null}
      <ImportKeyDialog hasKey={hasKey} />
      {hasKey ? <NewIdentityDialog /> : null}
    </div>
  );
}

export function IdentitySettings() {
  const state = useIdentity();
  return (
    <SettingsSection
      title="Identity"
      description="The key that signs your reports. Losing it means you can't update them."
    >
      {state.status === "loading" ? (
        <p className="text-sm text-muted-foreground">Checking…</p>
      ) : null}
      {state.status === "error" ? (
        <p className="text-sm text-destructive">{state.message}</p>
      ) : null}
      {state.status === "ready" ? (
        <>
          <CurrentIdentity identity={state.identity} />
          <IdentityActions identity={state.identity} />
        </>
      ) : null}
    </SettingsSection>
  );
}
