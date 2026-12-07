import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AuthorChip } from "@/features/reports/AuthorChip";
import { shortNpub } from "@/features/reports/npub";
import { formatCount } from "@/lib/format-count";

interface AuthorListProps {
  label: string;
  pubkeys: string[];
  emptyHint: string;
  onRemove: (pubkey: string) => void;
}

export function AuthorList({
  label,
  pubkeys,
  emptyHint,
  onRemove,
}: AuthorListProps) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">
        {label} ({formatCount(pubkeys.length)})
      </h3>
      {pubkeys.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyHint}</p>
      ) : (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {pubkeys.map((pubkey) => (
            <li
              key={pubkey}
              className="flex items-center gap-1 rounded-full border py-0.5 pr-1 pl-2.5"
            >
              <AuthorChip pubkey={pubkey} />
              <Button
                variant="ghost"
                size="icon"
                className="size-6 rounded-full"
                aria-label={`Remove ${shortNpub(pubkey)} from ${label.toLowerCase()}`}
                onClick={() => onRemove(pubkey)}
              >
                <X className="size-3" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
