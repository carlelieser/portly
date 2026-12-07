import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CursorPreference } from "./CursorPreference";
import type { Preferences } from "./preferences";
import { PreferencesProvider } from "./PreferencesProvider";
import { PreferencesStore } from "./preferences-store";
import { MemoryPreferencesStorage } from "./testing/memory-preferences";

const originalMatchMedia = window.matchMedia;

function stubPointer(isFine: boolean) {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      matches: query.includes("pointer") && isFine,
    }) as MediaQueryList;
}

function renderCursor(saved: Partial<Preferences>) {
  const store = new PreferencesStore(
    new MemoryPreferencesStorage(JSON.stringify(saved)),
  );
  return render(
    <PreferencesProvider store={store}>
      <CursorPreference />
    </PreferencesProvider>,
  );
}

const root = document.documentElement;

beforeEach(() => stubPointer(true));
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("CursorPreference", () => {
  it("hides the native pointer when switched on", () => {
    renderCursor({ smoothCursor: true });
    expect(root).toHaveClass("smooth-cursor");
  });

  it("restores the native pointer when removed", () => {
    renderCursor({ smoothCursor: true }).unmount();
    expect(root).not.toHaveClass("smooth-cursor");
  });

  it("is on by default", () => {
    renderCursor({});
    expect(root).toHaveClass("smooth-cursor");
  });

  it("stays off when switched off", () => {
    renderCursor({ smoothCursor: false });
    expect(root).not.toHaveClass("smooth-cursor");
  });

  it("stays off when motion is reduced", () => {
    renderCursor({ smoothCursor: true, reduceMotion: true });
    expect(root).not.toHaveClass("smooth-cursor");
  });

  it("stays off on touch-only devices", () => {
    stubPointer(false);
    renderCursor({ smoothCursor: true });
    expect(root).not.toHaveClass("smooth-cursor");
  });
});
