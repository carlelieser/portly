import { Library } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { RelativeTime } from "@/components/RelativeTime";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublishedLists } from "@/features/curation/list-events";
import {
  useDirectory,
  type Directory,
} from "@/features/curation/use-directory";
import { useSubscriptionActions } from "@/features/curation/use-subscription-actions";
import { usePreferences } from "@/features/preferences/preferences-context";
import { AuthorChip } from "@/features/reports/AuthorChip";
import { formatCount } from "@/lib/format-count";

function ListRow({ list }: { list: PublishedLists }) {
  const isSubscribed = usePreferences().subscriptions.some(
    (subscription) => subscription.pubkey === list.author,
  );
  const { subscribe, unsubscribe } = useSubscriptionActions();
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0 space-y-0.5">
        <AuthorChip pubkey={list.author} />
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          Trusts {formatCount(list.trusted.length)} · mutes{" "}
          {formatCount(list.muted.length)} · updated{" "}
          <RelativeTime timestamp={list.updatedAt} />
        </p>
      </div>
      {isSubscribed ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => unsubscribe(list.author)}
        >
          Unsubscribe
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={() =>
            subscribe({
              pubkey: list.author,
              trusted: list.trusted,
              muted: list.muted,
              fetchedAt: Math.floor(Date.now() / 1000),
            })
          }
        >
          Subscribe
        </Button>
      )}
    </li>
  );
}

function DirectoryBody({ directory }: { directory: Directory }) {
  if (directory.status === "loading") {
    return (
      <div className="space-y-2" aria-label="Loading lists">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-10" />
        ))}
      </div>
    );
  }
  if (directory.status === "error") {
    return (
      <p className="text-sm text-destructive">
        Couldn't load lists: {directory.message}
      </p>
    );
  }
  if (directory.lists.length === 0) {
    return (
      <EmptyState
        Icon={Library}
        title="No lists yet"
        hint="No one has published a list on your relays. Lists show up here as people share them."
        isCompact
      />
    );
  }
  return (
    <ul
      className="max-h-96 divide-y overflow-y-auto"
      aria-label="Published lists"
    >
      {directory.lists.map((list) => (
        <ListRow key={list.author} list={list} />
      ))}
    </ul>
  );
}

export function BrowseListsDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const directory = useDirectory(isOpen);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Library /> Browse lists
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Browse lists</DialogTitle>
          <DialogDescription>
            Lists people have published, most recently updated first. Anyone can
            publish one, so check who's behind a list before relying on it.
          </DialogDescription>
        </DialogHeader>
        <DirectoryBody directory={directory} />
      </DialogContent>
    </Dialog>
  );
}
