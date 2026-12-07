import {
  DEFAULT_PREFERENCES,
  preferencesSchema,
  type Preferences,
} from "./preferences";

export interface PreferencesStorage {
  read(): string | null;
  write(value: string): void;
}

const STORAGE_KEY = "portly:preferences";

export const localPreferencesStorage: PreferencesStorage = {
  read: () => localStorage.getItem(STORAGE_KEY),
  write: (value) => localStorage.setItem(STORAGE_KEY, value),
};

export const PREFERENCES_STORAGE_KEY = STORAGE_KEY;

interface Loaded {
  preferences: Preferences;
  issue: string | null;
}

const UNREADABLE =
  "Your saved settings couldn't be read, so defaults are in use";

function parse(raw: string | null): Loaded {
  if (raw === null) return { preferences: DEFAULT_PREFERENCES, issue: null };
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    return {
      preferences: DEFAULT_PREFERENCES,
      issue: `${UNREADABLE}: ${String(error)}`,
    };
  }
  const result = preferencesSchema.safeParse(json);
  return result.success
    ? { preferences: result.data, issue: null }
    : { preferences: DEFAULT_PREFERENCES, issue: `${UNREADABLE}.` };
}

/** Synchronous so filters apply before the first render. */
export class PreferencesStore {
  private readonly storage: PreferencesStorage;
  private readonly listeners = new Set<() => void>();
  private loaded: Loaded;

  constructor(storage: PreferencesStorage) {
    this.storage = storage;
    this.loaded = parse(storage.read());
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): Preferences => this.loaded.preferences;

  loadIssue(): string | null {
    return this.loaded.issue;
  }

  update(change: (current: Preferences) => Preferences): void {
    const next = change(this.loaded.preferences);
    this.storage.write(JSON.stringify(next));
    this.loaded = { preferences: next, issue: null };
    this.emit();
  }

  /** Picks up changes saved by another tab. */
  reload(): void {
    this.loaded = parse(this.storage.read());
    this.emit();
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}
