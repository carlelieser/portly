import { ListPlus } from "lucide-react";
import { decode } from "nostr-tools/nip19";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { fetchSubscription } from "@/features/curation/list-sync";
import { useFeedStore } from "@/features/feed/feed-context";
import type { Subscription } from "@/features/preferences/preferences";

type Lookup =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "found"; subscription: Subscription }
  | { status: "error"; message: string };

function pubkeyFrom(npub: string): string | null {
  try {
    const decoded = decode(npub.trim());
    return decoded.type === "npub" ? decoded.data : null;
  } catch {
    // Invalid input is reported to the user below, not an error to surface.
    return null;
  }
}

function LookupResult({ lookup }: { lookup: Lookup }) {
  if (lookup.status === "loading")
    return <p className="text-sm text-muted-foreground">Looking up lists…</p>;
  if (lookup.status === "error")
    return <FieldError>{lookup.message}</FieldError>;
  if (lookup.status !== "found") return null;
  const { trusted, muted } = lookup.subscription;
  return (
    <p className="text-sm" role="status">
      This list trusts {trusted.length} and mutes {muted.length}{" "}
      {trusted.length + muted.length === 1 ? "author" : "authors"}.
    </p>
  );
}

export function SubscribeDialog({
  onSubscribe,
}: {
  onSubscribe: (subscription: Subscription) => void;
}) {
  const store = useFeedStore();
  const [isOpen, setIsOpen] = useState(false);
  const [npub, setNpub] = useState("");
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const openChange = (open: boolean) => {
    setIsOpen(open);
    setNpub("");
    setLookup({ status: "idle" });
  };
  const preview = async (event: FormEvent) => {
    event.preventDefault();
    const pubkey = pubkeyFrom(npub);
    if (!pubkey) {
      setLookup({
        status: "error",
        message: "Enter a public key starting with npub1",
      });
      return;
    }
    setLookup({ status: "loading" });
    const subscription = await fetchSubscription(store, pubkey);
    setLookup(
      subscription
        ? { status: "found", subscription }
        : {
            status: "error",
            message: "No Portly lists found for this key on your relays",
          },
    );
  };
  const confirm = () => {
    if (lookup.status !== "found") return;
    onSubscribe(lookup.subscription);
    openChange(false);
  };
  return (
    <Dialog open={isOpen} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ListPlus /> Subscribe to a list
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={(event) => void preview(event)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Subscribe to a list</DialogTitle>
            <DialogDescription>
              Use someone else's trusted and muted authors alongside your own.
              Your own lists always win.
            </DialogDescription>
          </DialogHeader>
          <Field data-invalid={lookup.status === "error" ? true : undefined}>
            <FieldLabel htmlFor="subscribe-npub">Their public key</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="subscribe-npub"
                placeholder="npub1…"
                value={npub}
                onChange={(event) => {
                  setNpub(event.target.value);
                  setLookup({ status: "idle" });
                }}
              />
              <Button
                type="submit"
                variant="outline"
                disabled={npub.trim() === ""}
              >
                Preview
              </Button>
            </div>
            <LookupResult lookup={lookup} />
          </Field>
          <DialogFooter>
            <Button
              type="button"
              disabled={lookup.status !== "found"}
              onClick={confirm}
            >
              Subscribe
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
