import { generateSecretKey } from "nostr-tools/pure";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FeedStore } from "./feed-store";
import {
  FakeTransport,
  MemoryCache,
  signedReport,
} from "./testing/fake-relays";

const RELAYS = ["wss://one.example", "wss://two.example"];

function setup(cache = new MemoryCache()) {
  const transport = new FakeTransport();
  const store = new FeedStore({
    relays: RELAYS,
    transport,
    cache,
    minPowBits: 0,
  });
  const stop = store.start();
  return { store, transport, cache, stop };
}

async function settle() {
  await vi.advanceTimersByTimeAsync(100);
}

describe("FeedStore", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is loading until relays finish sending stored events", async () => {
    const { store, transport } = setup();
    transport.emit(signedReport());
    await settle();
    expect(store.getSnapshot().isLoading).toBe(true);

    transport.eose();

    expect(store.getSnapshot()).toMatchObject({
      isLoading: false,
      reports: [expect.anything()],
    });
  });

  it("drops invalid events", async () => {
    const { store, transport } = setup();
    const tampered = { ...signedReport(), content: "{}" };

    transport.emit(tampered);
    transport.eose();

    expect(store.getSnapshot().reports).toEqual([]);
  });

  it("deduplicates the same event from several relays", async () => {
    const { store, transport } = setup();
    const event = signedReport();

    transport.emit(event);
    transport.emit(event);
    transport.eose();

    expect(store.getSnapshot().reports).toHaveLength(1);
  });

  it("keeps only each author's newest report per port", async () => {
    const { store, transport } = setup();
    const secretKey = generateSecretKey();
    transport.emit(
      signedReport({
        secretKey,
        createdAt: 200,
        changes: { status: "complete" },
      }),
    );
    transport.emit(
      signedReport({
        secretKey,
        createdAt: 100,
        changes: { status: "in-progress" },
      }),
    );
    transport.eose();

    expect(store.getSnapshot().reports.map((report) => report.status)).toEqual([
      "complete",
    ]);
  });

  it("keeps replaced reports in history, without listing them as live", async () => {
    const { store, transport, cache } = setup();
    const secretKey = generateSecretKey();
    const newer = signedReport({ secretKey, createdAt: 200 });
    const older = signedReport({
      secretKey,
      createdAt: 100,
      changes: { status: "in-progress" },
    });
    transport.eose();

    transport.emit(newer);
    transport.emit(older);
    transport.emit(older);
    await settle();

    const snapshot = store.getSnapshot();
    expect(snapshot.history.map((report) => report.id).sort()).toEqual(
      [newer.id, older.id].sort(),
    );
    expect(snapshot.reports.map((report) => report.id)).toEqual([newer.id]);
    expect(snapshot.liveReports.map((report) => report.id)).toEqual([newer.id]);
    expect(cache.saved).toHaveLength(2);
  });

  it("keeps reports from different authors on the same port", async () => {
    const { store, transport } = setup();
    transport.emit(signedReport());
    transport.emit(signedReport());
    transport.eose();

    expect(store.getSnapshot().reports).toHaveLength(2);
  });

  it("lists reports that arrive after loading as live, newest first", async () => {
    const { store, transport } = setup();
    transport.eose();

    transport.emit(signedReport({ changes: { game: "First" } }));
    transport.emit(signedReport({ changes: { game: "Second" } }));
    await settle();

    expect(
      store.getSnapshot().liveReports.map((report) => report.game),
    ).toEqual(["Second", "First"]);
    expect(store.getSnapshot().reports).toHaveLength(2);
  });

  it("shows cached reports before relays respond and caches new ones", async () => {
    const cached = signedReport({ changes: { game: "Cached Game" } });
    const { store, transport, cache } = setup(new MemoryCache([cached]));
    await settle();
    expect(store.getSnapshot().reports.map((report) => report.game)).toEqual([
      "Cached Game",
    ]);

    const fresh = signedReport();
    transport.emit(fresh);
    await settle();

    expect(cache.saved.map((event) => event.id)).toContain(fresh.id);
  });

  it("reports cache failures instead of hiding them", async () => {
    const cache = new MemoryCache();
    cache.failure = new Error("quota exceeded");
    const { store } = setup(cache);
    await settle();

    expect(store.getSnapshot().cacheIssue).toBe(
      "Couldn't read cached reports: quota exceeded",
    );
  });

  it("tracks which relays are connected", async () => {
    const { store, transport } = setup();
    transport.connected.set("wss://one.example/", true);

    await vi.advanceTimersByTimeAsync(2000);

    expect(store.getSnapshot().relays).toEqual([
      { url: "wss://one.example", isConnected: true },
      { url: "wss://two.example", isConnected: false },
    ]);
  });

  it("closes the subscription when stopped", () => {
    const { transport, stop } = setup();

    stop();

    expect(transport.isClosed).toBe(true);
  });

  it("adds a published report to the feed once enough relays accept it", async () => {
    const { store, transport } = setup();
    transport.eose();
    const report = signedReport();

    await store.publish(report, () => {});
    await settle();

    expect(transport.published).toEqual([report]);
    expect(store.getSnapshot().reports.map((r) => r.id)).toEqual([report.id]);
  });

  it("leaves the feed unchanged when relays reject the report", async () => {
    const { store, transport } = setup();
    transport.eose();
    transport.answers = [new Error("blocked"), ""];

    const outcomes = await store.publish(signedReport(), () => {});
    await settle();

    expect(outcomes[0]).toMatchObject({
      status: "rejected",
      message: "blocked",
    });
    expect(store.getSnapshot().reports).toEqual([]);
  });
});

describe("FeedStore relays", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("publishes to write relays and lists every relay", async () => {
    const transport = new FakeTransport();
    const store = new FeedStore({
      relays: ["wss://read.example"],
      writeRelays: ["wss://write.example"],
      transport,
      cache: new MemoryCache(),
      minPowBits: 0,
    });

    const outcomes = await store.publish(signedReport(), () => {});

    expect(outcomes.map((outcome) => outcome.url)).toEqual([
      "wss://write.example",
    ]);
    expect(store.getSnapshot().relays.map((relay) => relay.url)).toEqual([
      "wss://read.example",
      "wss://write.example",
    ]);
  });

  it("answers a query once relays finish sending", async () => {
    const { store, transport } = setup();
    const event = signedReport();

    const answer = store.query({ kinds: [30000] });
    transport.answerQuery([event]);

    await expect(answer).resolves.toEqual([event]);
  });

  it("gives up on a query when relays don't answer", async () => {
    const { store } = setup();

    const answer = store.query({ kinds: [30000] });
    await vi.advanceTimersByTimeAsync(5000);

    await expect(answer).resolves.toEqual([]);
  });

  it("ignores reports past an author's hourly limit", async () => {
    const { store, transport } = setup();
    const secretKey = generateSecretKey();
    for (let i = 0; i < 7; i += 1) {
      transport.emit(
        signedReport({
          secretKey,
          createdAt: 1000 + i,
          changes: { project: `project-${i}` },
        }),
      );
    }
    transport.eose();

    expect(store.getSnapshot().history).toHaveLength(5);
  });
});
