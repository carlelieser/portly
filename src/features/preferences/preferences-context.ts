import { createContext, useContext, useSyncExternalStore } from "react";

import type { Preferences } from "./preferences";
import type { PreferencesStore } from "./preferences-store";

export const PreferencesContext = createContext<PreferencesStore | null>(null);

export function usePreferencesStore(): PreferencesStore {
  const store = useContext(PreferencesContext);
  if (!store) {
    throw new Error(
      "usePreferencesStore: no PreferencesProvider above this component",
    );
  }
  return store;
}

export function usePreferences(): Preferences {
  const store = usePreferencesStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
