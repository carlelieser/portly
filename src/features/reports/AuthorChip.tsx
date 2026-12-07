import { Identicon } from "@/components/Identicon";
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
      <span className="font-mono">{shortNpub(pubkey)}</span>
    </span>
  );
}
