import { KeyRound, Puzzle } from "lucide-react";
import { Link } from "react-router";

import { useIdentity } from "@/features/identity/identity-context";
import { AuthorChip } from "@/features/reports/AuthorChip";

function IdentityLabel() {
  const state = useIdentity();
  if (state.status === "loading") return <span>Checking…</span>;
  if (state.status === "error")
    return <span className="text-destructive">{state.message}</span>;
  const { identity } = state;
  if (identity.kind === "local") return <AuthorChip pubkey={identity.pubkey} />;
  if (identity.kind === "extension") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Puzzle className="size-3.5" aria-hidden="true" /> Browser extension
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <KeyRound className="size-3.5" aria-hidden="true" /> New identity will be
      created
    </span>
  );
}

export function SigningAs() {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      Signing as <IdentityLabel />
      <Link
        to="/settings?tab=identity"
        className="text-link underline-offset-4 hover:underline"
      >
        Manage identity
      </Link>
    </p>
  );
}
