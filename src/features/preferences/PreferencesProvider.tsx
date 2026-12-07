import { useEffect, useState, type ReactNode } from "react";

import { PreferencesContext } from "./preferences-context";
import {
  localPreferencesStorage,
  PREFERENCES_STORAGE_KEY,
  PreferencesStore,
} from "./preferences-store";

interface PreferencesProviderProps {
  store?: PreferencesStore;
  children: ReactNode;
}

export function PreferencesProvider({
  store,
  children,
}: PreferencesProviderProps) {
  const [preferencesStore] = useState(
    () => store ?? new PreferencesStore(localPreferencesStorage),
  );
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === PREFERENCES_STORAGE_KEY) preferencesStore.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [preferencesStore]);
  return (
    <PreferencesContext.Provider value={preferencesStore}>
      {children}
    </PreferencesContext.Provider>
  );
}
