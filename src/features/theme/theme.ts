export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

// The key next-themes used, so a saved choice survives the switch.
export const THEME_STORAGE_KEY = "theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

const CHOICES: ReadonlySet<string> = new Set(["system", "light", "dark"]);

export function parseThemeChoice(value: string | null): ThemeChoice {
  return value !== null && CHOICES.has(value)
    ? (value as ThemeChoice)
    : "system";
}

export function resolveTheme(
  choice: ThemeChoice,
  prefersDark: boolean,
): ResolvedTheme {
  if (choice !== "system") return choice;
  return prefersDark ? "dark" : "light";
}

/** Sets the theme class and native color scheme on the root element. */
export function applyTheme(root: HTMLElement, theme: ResolvedTheme): void {
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

/** Applies `change` with CSS transitions off, so colors swap in one frame. */
export function withoutTransitions(change: () => void): void {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  change();
  // Reading a computed style flushes it before transitions come back.
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => style.remove());
}
