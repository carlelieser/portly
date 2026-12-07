import { BadgeCheck, Copy, ListPlus, ListX, VolumeX } from "lucide-react";
import { npubEncode } from "nostr-tools/nip19";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Identicon } from "@/components/Identicon";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { useIdentity } from "@/features/identity/identity-context";
import { usePreferences } from "@/features/preferences/preferences-context";
import { shortNpub } from "@/features/reports/npub";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

import { standing } from "./curation";
import { useAuthorList, type AuthorList } from "./use-author-list";
import { useCuration } from "./use-curation";
import { useCurationActions } from "./use-curation-actions";
import { useSubscriptionActions } from "./use-subscription-actions";

function AuthorKey({ pubkey }: { pubkey: string }) {
  const npub = npubEncode(pubkey);
  return (
    <div className="flex items-start gap-2">
      <Identicon pubkey={pubkey} className="size-8 shrink-0 rounded-md" />
      <code className="min-w-0 flex-1 font-mono text-xs break-all">{npub}</code>
      <Button
        variant="ghost"
        size="icon"
        className="size-7 shrink-0"
        aria-label="Copy public key"
        onClick={() => void copyToClipboard("Public key", npub)}
      >
        <Copy />
      </Button>
    </div>
  );
}

function StandingButtons({ pubkey }: { pubkey: string }) {
  const current = standing(useCuration(), pubkey);
  const { setAuthorStanding } = useCurationActions();
  const toggle = (next: "trusted" | "muted") =>
    setAuthorStanding(pubkey, current === next ? "neutral" : next);
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant={current === "trusted" ? "secondary" : "outline"}
        size="sm"
        aria-pressed={current === "trusted"}
        onClick={() => toggle("trusted")}
      >
        <BadgeCheck /> {current === "trusted" ? "Trusted" : "Trust"}
      </Button>
      <Button
        variant={current === "muted" ? "secondary" : "outline"}
        size="sm"
        aria-pressed={current === "muted"}
        onClick={() => toggle("muted")}
      >
        <VolumeX /> {current === "muted" ? "Muted" : "Mute"}
      </Button>
    </div>
  );
}

function listSummary(list: AuthorList): string {
  if (list.status === "loading") return "Looking for their list…";
  if (list.status === "error")
    return `Couldn't look up their list: ${list.message}`;
  // Shown only while subscribed: otherwise "none" is an empty state.
  if (list.status === "none") return "They no longer publish a list.";
  const { trusted, muted } = list.subscription;
  return `Their list trusts ${trusted.length} and mutes ${muted.length}.`;
}

function ListSection({ pubkey, list }: { pubkey: string; list: AuthorList }) {
  const isSubscribed = usePreferences().subscriptions.some(
    (subscription) => subscription.pubkey === pubkey,
  );
  const { subscribe, unsubscribe } = useSubscriptionActions();
  if (list.status === "none" && !isSubscribed) {
    return (
      <EmptyState
        Icon={ListX}
        title="No list yet"
        hint="When they share who they trust (or mute), you can subscribe here."
        isCompact
      />
    );
  }
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground" role="status">
        {listSummary(list)}
      </p>
      {isSubscribed ? (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => unsubscribe(pubkey)}
        >
          Unsubscribe from their list
        </Button>
      ) : list.status === "found" ? (
        <Button
          size="sm"
          className="w-full"
          onClick={() => subscribe(list.subscription)}
        >
          <ListPlus /> Subscribe to their list
        </Button>
      ) : null}
    </div>
  );
}

function useIsOwnKey(pubkey: string): boolean {
  const identity = useIdentity();
  // Extension identities only reveal their key when asked to sign.
  return (
    identity.status === "ready" &&
    identity.identity.kind === "local" &&
    identity.identity.pubkey === pubkey
  );
}

/** An author chip that opens their key, trust and mute, and their list. */
export function AuthorCard({ pubkey }: { pubkey: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const list = useAuthorList(pubkey, isOpen);
  const isOwnKey = useIsOwnKey(pubkey);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          className="gap-1.5 px-1 font-mono font-normal text-muted-foreground"
          aria-label={`Author ${shortNpub(pubkey)}`}
        >
          <Identicon pubkey={pubkey} className="size-4 rounded-sm" />
          {shortNpub(pubkey)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 space-y-3">
        <AuthorKey pubkey={pubkey} />
        {isOwnKey ? (
          <p className="text-sm text-muted-foreground">This is you.</p>
        ) : (
          <>
            <StandingButtons pubkey={pubkey} />
            <Separator />
            <ListSection pubkey={pubkey} list={list} />
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
