import { npubEncode } from "nostr-tools/nip19";

import { Identicon } from "@/components/Identicon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";

import { shortNpub } from "./npub";

export function AuthorChip({
  pubkey,
  className,
}: {
  pubkey: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
        className,
      )}
    >
      <Identicon pubkey={pubkey} className="size-4 rounded-sm" />
      {/* The full key is what people need to subscribe to someone's list. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="font-mono">{shortNpub(pubkey)}</span>
        </TooltipTrigger>
        <TooltipContent className="font-mono">
          {npubEncode(pubkey)}
        </TooltipContent>
      </Tooltip>
    </span>
  );
}
