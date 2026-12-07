import { Copy } from "lucide-react";
import { npubEncode } from "nostr-tools/nip19";

import { Identicon } from "@/components/Identicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

import { shortNpub } from "./npub";

export function AuthorChip({
  pubkey,
  className,
}: {
  pubkey: string;
  className?: string;
}) {
  return (
    // Above a card's stretched link, so hovering the ID reveals the button.
    <span
      className={cn(
        "group/author relative z-10 inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground",
        className,
      )}
    >
      {/* On hover or focus the identicon turns into a copy button, so the
          chip never takes extra room. */}
      <span className="relative size-4 shrink-0">
        <Identicon
          pubkey={pubkey}
          className="size-4 rounded-sm transition-opacity group-hover/author:opacity-0 group-has-focus-visible/author:opacity-0"
        />
        <Button
          variant="ghost"
          size="icon-xs"
          className="absolute inset-0 size-4 rounded-sm opacity-0 group-hover/author:opacity-100 focus-visible:opacity-100"
          aria-label={`Copy public key ${shortNpub(pubkey)}`}
          onClick={(event) => {
            // Inside a link, copying shouldn't follow it; React Router also
            // skips navigation once the default is prevented.
            event.preventDefault();
            void copyToClipboard("Public key", npubEncode(pubkey));
          }}
        >
          <Copy className="size-3" />
        </Button>
      </span>
      <span className="font-mono">{shortNpub(pubkey)}</span>
    </span>
  );
}
