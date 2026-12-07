import {
  getEventHash,
  type EventTemplate,
  type NostrEvent,
} from "nostr-tools/pure";

import type { FeedStore } from "@/features/feed/feed-store";
import type { Signer } from "@/features/identity/signer";
import type { Subscription } from "@/features/preferences/preferences";
import { isPublished } from "@/features/publish/relay-publisher";

import {
  buildListEvent,
  directoryFilter,
  listFilter,
  listsFromEvents,
  publishedLists,
  type CurationLists,
  type ListName,
  type PublishedLists,
} from "./list-events";

export interface ListSyncDependencies {
  store: FeedStore;
  signer: Signer;
}

const LIST_NAMES: ListName[] = ["trusted", "muted"];

async function signList(
  template: EventTemplate,
  signer: Signer,
): Promise<NostrEvent> {
  const unsigned = { ...template, pubkey: await signer.getPublicKey() };
  return signer.signEvent({ ...unsigned, id: getEventHash(unsigned) });
}

/** Publishes both lists so others can subscribe to them. */
export async function publishLists(
  lists: CurationLists,
  { store, signer }: ListSyncDependencies,
): Promise<void> {
  for (const name of LIST_NAMES) {
    const event = await signList(buildListEvent(name, lists[name]), signer);
    const outcomes = await store.publish(event, () => {});
    if (!isPublished(outcomes)) {
      const accepted = outcomes.filter((o) => o.status === "accepted").length;
      throw new Error(
        `Publish ${name} list: ${accepted} of ${outcomes.length} relays accepted it`,
      );
    }
  }
}

/** Someone's published lists, or null when relays have none. */
export async function fetchSubscription(
  store: FeedStore,
  pubkey: string,
): Promise<Subscription | null> {
  const lists = listsFromEvents(await store.query(listFilter(pubkey)), pubkey);
  if (!lists) return null;
  return { pubkey, ...lists, fetchedAt: Math.floor(Date.now() / 1000) };
}

const DIRECTORY_LIMIT = 200;

/** Lists anyone has published to the configured relays, newest first. */
export async function fetchDirectory(
  store: FeedStore,
): Promise<PublishedLists[]> {
  return publishedLists(await store.query(directoryFilter(DIRECTORY_LIMIT)));
}
