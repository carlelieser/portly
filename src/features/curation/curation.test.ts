import { describe, expect, it } from "vitest";

import type { FeedSnapshot } from "@/features/feed/feed-store";
import {
  DEFAULT_PREFERENCES,
  type Preferences,
} from "@/features/preferences/preferences";
import type { Report } from "@/features/reports/report-event";
import { VALID_REPORT } from "@/features/reports/testing/report-fixtures";

import {
  effectiveCuration,
  isUnfiltered,
  moderateFeed,
  removeSubscription,
  saveSubscription,
  setStanding,
  standing,
} from "./curation";

const ALICE = "a".repeat(64);
const BOB = "b".repeat(64);
const CAROL = "c".repeat(64);

function preferences(changes: Partial<Preferences>): Preferences {
  return { ...DEFAULT_PREFERENCES, ...changes };
}

function subscription(lists: { trusted?: string[]; muted?: string[] }) {
  return {
    pubkey: CAROL,
    trusted: lists.trusted ?? [],
    muted: lists.muted ?? [],
    fetchedAt: 1,
  };
}

describe("effectiveCuration", () => {
  it("combines your lists with the lists you subscribe to", () => {
    const curation = effectiveCuration(
      preferences({
        trusted: [ALICE],
        subscriptions: [subscription({ muted: [BOB] })],
      }),
    );

    expect(standing(curation, ALICE)).toBe("trusted");
    expect(standing(curation, BOB)).toBe("muted");
    expect(standing(curation, CAROL)).toBe("neutral");
  });

  it("lets your own lists override a subscription", () => {
    const curation = effectiveCuration(
      preferences({
        trusted: [ALICE],
        muted: [BOB],
        subscriptions: [subscription({ trusted: [BOB], muted: [ALICE] })],
      }),
    );

    expect(standing(curation, ALICE)).toBe("trusted");
    expect(standing(curation, BOB)).toBe("muted");
  });
});

describe("setStanding", () => {
  it("moves an author between trusted and muted", () => {
    const trusted = setStanding(DEFAULT_PREFERENCES, {
      pubkey: ALICE,
      standing: "trusted",
    });
    const muted = setStanding(trusted, { pubkey: ALICE, standing: "muted" });
    const cleared = setStanding(muted, { pubkey: ALICE, standing: "neutral" });

    expect(trusted).toMatchObject({ trusted: [ALICE], muted: [] });
    expect(muted).toMatchObject({ trusted: [], muted: [ALICE] });
    expect(cleared).toMatchObject({ trusted: [], muted: [] });
  });
});

describe("isUnfiltered", () => {
  it("is true only with no lists at all", () => {
    expect(isUnfiltered(DEFAULT_PREFERENCES)).toBe(true);
    expect(isUnfiltered(preferences({ muted: [BOB] }))).toBe(false);
    expect(
      isUnfiltered(preferences({ subscriptions: [subscription({})] })),
    ).toBe(false);
  });
});

describe("moderateFeed", () => {
  it("hides every report from muted authors", () => {
    const mine: Report = {
      ...VALID_REPORT,
      id: "1",
      pubkey: ALICE,
      portId: "p",
      createdAt: 1,
    };
    const theirs: Report = { ...mine, id: "2", pubkey: BOB };
    const feed: FeedSnapshot = {
      isLoading: false,
      reports: [mine, theirs],
      history: [mine, theirs],
      liveReports: [theirs],
      relays: [],
      cacheIssue: null,
    };

    const moderated = moderateFeed(feed, new Set([BOB]));

    expect(moderated.reports).toEqual([mine]);
    expect(moderated.history).toEqual([mine]);
    expect(moderated.liveReports).toEqual([]);
  });
});

describe("subscriptions", () => {
  const list = subscription({ muted: [BOB] });

  it("adds a new subscription and removes it", () => {
    const added = saveSubscription(DEFAULT_PREFERENCES, {
      subscription: list,
      isNew: true,
    });

    expect(added.subscriptions).toEqual([list]);
    expect(removeSubscription(added, CAROL).subscriptions).toEqual([]);
  });

  it("doesn't resubscribe when a refresh lands after unsubscribing", () => {
    expect(
      saveSubscription(DEFAULT_PREFERENCES, {
        subscription: list,
        isNew: false,
      }),
    ).toBe(DEFAULT_PREFERENCES);
  });
});
