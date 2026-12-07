import { X } from "lucide-react";
import { npubEncode } from "nostr-tools/nip19";

import { KeyText } from "@/components/KeyText";
import { Button } from "@/components/ui/button";
import type { Subscription } from "@/features/preferences/preferences";
import { shortNpub } from "@/features/reports/npub";
import { formatCount } from "@/lib/format-count";

interface SubscribedListsProps {
  subscriptions: Subscription[];
  onRemove: (pubkey: string) => void;
}

export function SubscribedLists({
  subscriptions,
  onRemove,
}: SubscribedListsProps) {
  if (subscriptions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You don't follow anyone else's lists.
      </p>
    );
  }
  return (
    <ul className="divide-y" aria-label="Subscribed lists">
      {subscriptions.map((list) => (
        <li
          key={list.pubkey}
          className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
        >
          <KeyText label="List by" value={npubEncode(list.pubkey)} />
          <span className="flex items-center gap-2 text-muted-foreground">
            {formatCount(list.trusted.length)} trusted ·{" "}
            {formatCount(list.muted.length)} muted
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={`Unsubscribe from ${shortNpub(list.pubkey)}`}
              onClick={() => onRemove(list.pubkey)}
            >
              <X />
            </Button>
          </span>
        </li>
      ))}
    </ul>
  );
}
