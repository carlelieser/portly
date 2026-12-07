import { Key } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useIdentity } from "@/features/identity/identity-context";
import { AuthorChip } from "@/features/reports/AuthorChip";

interface SigningCopy {
  title: string;
  description: ReactNode;
}

function useSigningCopy(): SigningCopy {
  const state = useIdentity();
  if (state.status === "loading") {
    return { title: "Checking your identity…", description: null };
  }
  if (state.status === "error") {
    return {
      title: "Couldn't load your identity",
      description: <span className="text-destructive">{state.message}</span>,
    };
  }
  const { identity } = state;
  if (identity.kind === "local") {
    return {
      title: "Signing with the key saved in this browser",
      description: <AuthorChip pubkey={identity.pubkey} />,
    };
  }
  if (identity.kind === "extension") {
    return {
      title: "Signing with your browser extension",
      description: "Your extension will ask you to approve the report.",
    };
  }
  return {
    title: "A new identity will be created",
    description: "Publishing generates a key and saves it in this browser.",
  };
}

/** Shows who will sign the report, with a way to change it. */
export function SigningAs() {
  const { title, description } = useSigningCopy();
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="size-4 shrink-0" aria-hidden="true" />
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <Link to="/settings?tab=identity">Manage identity</Link>
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
