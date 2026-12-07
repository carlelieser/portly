import { describe, expect, it, vi } from "vitest";

import { DEFAULT_PREFERENCES } from "./preferences";
import { PreferencesStore } from "./preferences-store";
import { MemoryPreferencesStorage } from "./testing/memory-preferences";

const ALICE = "a".repeat(64);

describe("PreferencesStore", () => {
  it("starts with defaults when nothing is saved", () => {
    const store = new PreferencesStore(new MemoryPreferencesStorage());

    expect(store.getSnapshot()).toEqual(DEFAULT_PREFERENCES);
    expect(store.loadIssue()).toBeNull();
  });

  it("saves updates and notifies subscribers", () => {
    const storage = new MemoryPreferencesStorage();
    const store = new PreferencesStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);

    store.update((current) => ({ ...current, muted: [ALICE] }));

    expect(listener).toHaveBeenCalledOnce();
    expect(new PreferencesStore(storage).getSnapshot().muted).toEqual([ALICE]);
  });

  it("fills fields missing from older saved settings", () => {
    const storage = new MemoryPreferencesStorage(
      JSON.stringify({ trusted: [ALICE] }),
    );

    const preferences = new PreferencesStore(storage).getSnapshot();

    expect(preferences).toEqual({ ...DEFAULT_PREFERENCES, trusted: [ALICE] });
  });

  it("falls back to defaults and reports unreadable settings", () => {
    const store = new PreferencesStore(new MemoryPreferencesStorage("{oops"));

    expect(store.getSnapshot()).toEqual(DEFAULT_PREFERENCES);
    expect(store.loadIssue()).toMatch(/couldn't be read/);
  });

  it("rejects settings with malformed keys", () => {
    const storage = new MemoryPreferencesStorage(
      JSON.stringify({ muted: ["not-a-key"] }),
    );

    expect(new PreferencesStore(storage).loadIssue()).toMatch(
      /couldn't be read/,
    );
  });

  it("reloads changes saved by another tab", () => {
    const storage = new MemoryPreferencesStorage();
    const store = new PreferencesStore(storage);
    storage.value = JSON.stringify({ reduceMotion: true });

    store.reload();

    expect(store.getSnapshot().reduceMotion).toBe(true);
  });
});
