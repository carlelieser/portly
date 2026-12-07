import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  applyTheme,
  DARK_QUERY,
  parseThemeChoice,
  resolveTheme,
  THEME_STORAGE_KEY,
  withoutTransitions,
  type ThemeChoice,
} from "./theme";
import { ThemeContext, type ThemeState } from "./theme-context";

function useStoredChoice(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const [choice, setChoice] = useState(() =>
    parseThemeChoice(localStorage.getItem(THEME_STORAGE_KEY)),
  );
  useEffect(() => {
    // Another tab changed the theme.
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) {
        setChoice(parseThemeChoice(event.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const save = useCallback((next: ThemeChoice) => {
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setChoice(next);
  }, []);
  return [choice, save];
}

function usePrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState(
    () => window.matchMedia(DARK_QUERY).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onChange = () => setPrefersDark(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return prefersDark;
}

/**
 * Light, dark, or the device's setting, saved in localStorage. index.html
 * applies the saved theme before the app loads, so there's no flash.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useStoredChoice();
  const resolvedTheme = resolveTheme(theme, usePrefersDark());
  useEffect(() => {
    withoutTransitions(() =>
      applyTheme(document.documentElement, resolvedTheme),
    );
  }, [resolvedTheme]);
  const state = useMemo<ThemeState>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );
  return (
    <ThemeContext.Provider value={state}>{children}</ThemeContext.Provider>
  );
}
