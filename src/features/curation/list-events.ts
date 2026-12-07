import {
  verifyEvent,
  type EventTemplate,
  type NostrEvent,
} from "nostr-tools/pure";

// NIP-51 follow sets (kind 30000), one per list. Namespaced d tags keep them
// apart from a user's general Nostr mute list (kind 10000).
export const LIST_KIND = 30000;
export const LIST_D_TAGS = {
  trusted: "portly:trusted",
  muted: "portly:muted",
} as const;
export type ListName = keyof typeof LIST_D_TAGS;

const LIST_TITLES: Record<ListName, string> = {
  trusted: "Portly trusted authors",
  muted: "Portly muted authors",
};

const PUBKEY = /^[0-9a-f]{64}$/;

export interface CurationLists {
  trusted: string[];
  muted: string[];
}

export function buildListEvent(
  name: ListName,
  pubkeys: string[],
  createdAt = Math.floor(Date.now() / 1000),
): EventTemplate {
  return {
    kind: LIST_KIND,
    created_at: createdAt,
    content: "",
    tags: [
      ["d", LIST_D_TAGS[name]],
      ["title", LIST_TITLES[name]],
      ...pubkeys.map((pubkey) => ["p", pubkey]),
    ],
  };
}

export function listFilter(author: string) {
  return {
    kinds: [LIST_KIND],
    authors: [author],
    "#d": Object.values(LIST_D_TAGS),
  };
}

function dTag(event: NostrEvent): string | undefined {
  return event.tags.find((tag) => tag[0] === "d")?.[1];
}

function newestList(
  events: NostrEvent[],
  name: ListName,
): NostrEvent | undefined {
  return events
    .filter((event) => dTag(event) === LIST_D_TAGS[name])
    .sort((a, b) => b.created_at - a.created_at || a.id.localeCompare(b.id))[0];
}

function listedPubkeys(event: NostrEvent | undefined): string[] {
  const pubkeys = (event?.tags ?? [])
    .filter((tag) => tag[0] === "p" && PUBKEY.test(tag[1] ?? ""))
    .map((tag) => tag[1]!);
  return [...new Set(pubkeys)];
}

/** Reads an author's lists from relay events; null when they publish none. */
export function listsFromEvents(
  events: NostrEvent[],
  author: string,
): CurationLists | null {
  const valid = events.filter(
    (event) =>
      event.kind === LIST_KIND && event.pubkey === author && verifyEvent(event),
  );
  const trusted = newestList(valid, "trusted");
  const muted = newestList(valid, "muted");
  if (!trusted && !muted) return null;
  return { trusted: listedPubkeys(trusted), muted: listedPubkeys(muted) };
}

/** Every author's Portly lists, newest first: the directory's query. */
export function directoryFilter(limit: number) {
  return { kinds: [LIST_KIND], "#d": Object.values(LIST_D_TAGS), limit };
}

export interface PublishedLists extends CurationLists {
  author: string;
  /** When the author last changed either list, in seconds. */
  updatedAt: number;
}

/**
 * Groups relay events by author into each one's lists, newest first. Empty
 * lists are left out: there's nothing to subscribe to.
 */
export function publishedLists(events: NostrEvent[]): PublishedLists[] {
  const authors = [...new Set(events.map((event) => event.pubkey))];
  return authors
    .flatMap((author) => {
      const lists = listsFromEvents(events, author);
      if (!lists || lists.trusted.length + lists.muted.length === 0) return [];
      const updatedAt = Math.max(
        ...events.filter((e) => e.pubkey === author).map((e) => e.created_at),
      );
      return [{ author, updatedAt, ...lists }];
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}
