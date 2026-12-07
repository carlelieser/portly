import type { FeedSnapshot } from "@/features/feed/feed-store";
import type {
  Preferences,
  Subscription,
} from "@/features/preferences/preferences";
import type { Report } from "@/features/reports/report-event";

export interface Curation {
  trusted: ReadonlySet<string>;
  muted: ReadonlySet<string>;
}

export type AuthorStanding = "trusted" | "muted" | "neutral";

function without(pubkeys: string[], excluded: ReadonlySet<string>): string[] {
  return pubkeys.filter((pubkey) => !excluded.has(pubkey));
}

/** Your own lists override the lists you subscribe to. */
export function effectiveCuration(preferences: Preferences): Curation {
  const ownTrusted = new Set(preferences.trusted);
  const ownMuted = new Set(preferences.muted);
  const { subscriptions } = preferences;
  const subscribedTrusted = subscriptions.flatMap((list) => list.trusted);
  const subscribedMuted = subscriptions.flatMap((list) => list.muted);
  return {
    trusted: new Set([...ownTrusted, ...without(subscribedTrusted, ownMuted)]),
    muted: new Set([...ownMuted, ...without(subscribedMuted, ownTrusted)]),
  };
}

export function standing(curation: Curation, pubkey: string): AuthorStanding {
  if (curation.muted.has(pubkey)) return "muted";
  return curation.trusted.has(pubkey) ? "trusted" : "neutral";
}

export function isUnfiltered(preferences: Preferences): boolean {
  const lists = [
    preferences.trusted,
    preferences.muted,
    preferences.subscriptions,
  ];
  return lists.every((list) => list.length === 0);
}

/** Your own standing for an author; trusting and muting exclude each other. */
export function setStanding(
  preferences: Preferences,
  { pubkey, standing }: { pubkey: string; standing: AuthorStanding },
): Preferences {
  const trusted = preferences.trusted.filter((key) => key !== pubkey);
  const muted = preferences.muted.filter((key) => key !== pubkey);
  if (standing === "trusted") trusted.push(pubkey);
  if (standing === "muted") muted.push(pubkey);
  return { ...preferences, trusted, muted };
}

export function moderateFeed(
  feed: FeedSnapshot,
  muted: ReadonlySet<string>,
): FeedSnapshot {
  if (muted.size === 0) return feed;
  const isShown = (report: Report) => !muted.has(report.pubkey);
  return {
    ...feed,
    reports: feed.reports.filter(isShown),
    history: feed.history.filter(isShown),
    liveReports: feed.liveReports.filter(isShown),
  };
}

/** Adds or refreshes a subscription; refreshes only while still subscribed. */
export function saveSubscription(
  preferences: Preferences,
  { subscription, isNew }: { subscription: Subscription; isNew: boolean },
): Preferences {
  const others = preferences.subscriptions.filter(
    (list) => list.pubkey !== subscription.pubkey,
  );
  const isSubscribed = others.length < preferences.subscriptions.length;
  if (!isNew && !isSubscribed) return preferences;
  return { ...preferences, subscriptions: [...others, subscription] };
}

export function removeSubscription(
  preferences: Preferences,
  pubkey: string,
): Preferences {
  return {
    ...preferences,
    subscriptions: preferences.subscriptions.filter(
      (list) => list.pubkey !== pubkey,
    ),
  };
}
