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
import { formatCount } from "@/lib/format-count";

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
      This list trusts {formatCount(trusted.length)} and mutes{" "}
      {formatCount(muted.length)}{" "}
      {trusted.length + muted.length === 1 ? "author" : "authors"}.
    </p>
  );
}

function useListLookup() {
  const store = useFeedStore();
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const preview = async (npub: string) => {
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
  const reset = () => setLookup({ status: "idle" });
  return { lookup, preview, reset };
}

interface SubscribeFormProps {
  onSubscribe: (subscription: Subscription) => void;
}

function SubscribeHeader() {
  return (
    <DialogHeader>
      <DialogTitle>Subscribe to a list</DialogTitle>
      <DialogDescription>
        Use someone else's trusted and muted authors alongside your own. Your
        own lists always win.
      </DialogDescription>
    </DialogHeader>
  );
}

function SubscribeForm({ onSubscribe }: SubscribeFormProps) {
  const [npub, setNpub] = useState("");
  const { lookup, preview, reset } = useListLookup();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void preview(npub);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <SubscribeHeader />
      <Field data-invalid={lookup.status === "error" ? true : undefined}>
        <FieldLabel htmlFor="subscribe-npub">Their public key</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="subscribe-npub"
            placeholder="npub1…"
            value={npub}
            onChange={(event) => {
              setNpub(event.target.value);
              reset();
            }}
          />
          <Button type="submit" variant="outline" disabled={npub.trim() === ""}>
            Preview
          </Button>
        </div>
        <LookupResult lookup={lookup} />
      </Field>
      <DialogFooter>
        <Button
          type="button"
          disabled={lookup.status !== "found"}
          onClick={() =>
            lookup.status === "found" && onSubscribe(lookup.subscription)
          }
        >
          Subscribe
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SubscribeDialog({ onSubscribe }: SubscribeFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ListPlus /> Subscribe to a list
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* Remounts on open, so each visit starts empty. */}
        {isOpen ? (
          <SubscribeForm
            onSubscribe={(subscription) => {
              onSubscribe(subscription);
              setIsOpen(false);
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
