import { createContext, useContext } from "react";

import type { ResolvedTheme, ThemeChoice } from "./theme";

export interface ThemeState {
  theme: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemeChoice) => void;
}

export const ThemeContext = createContext<ThemeState | null>(null);

export function useTheme(): ThemeState {
  const state = useContext(ThemeContext);
  if (!state)
    throw new Error("useTheme: no ThemeProvider above this component");
  return state;
}
