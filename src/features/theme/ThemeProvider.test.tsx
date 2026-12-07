import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { DARK_QUERY, parseThemeChoice, resolveTheme } from "./theme";
import { useTheme } from "./theme-context";
import { ThemeProvider } from "./ThemeProvider";

const root = document.documentElement;
const originalMatchMedia = window.matchMedia;
let prefersDark = false;
let notifyChange: (() => void) | null = null;

function stubSystemTheme() {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      // Read live, like the real MediaQueryList.
      get matches() {
        return query === DARK_QUERY && prefersDark;
      },
      addEventListener: (_type: string, listener: () => void) => {
        if (query === DARK_QUERY) notifyChange = listener;
      },
      removeEventListener: () => {},
    }) as unknown as MediaQueryList;
}

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <button type="button" onClick={() => setTheme("dark")}>
      {theme}/{resolvedTheme}
    </button>
  );
}

beforeEach(() => {
  prefersDark = false;
  localStorage.clear();
  root.className = "";
  stubSystemTheme();
});
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("theme rules", () => {
  it("falls back to the device setting for unknown values", () => {
    expect(parseThemeChoice("purple")).toBe("system");
    expect(parseThemeChoice(null)).toBe("system");
  });

  it("follows the device only when set to system", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });
});

describe("ThemeProvider", () => {
  it("follows the device by default", () => {
    prefersDark = true;
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    expect(screen.getByRole("button")).toHaveTextContent("system/dark");
    expect(root).toHaveClass("dark");
  });

  it("switches when the device setting changes", () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    prefersDark = true;
    act(() => notifyChange?.());

    expect(root).toHaveClass("dark");
    expect(root).not.toHaveClass("light");
  });

  it("saves a chosen theme under the key next-themes used", async () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole("button"));

    expect(localStorage.getItem("theme")).toBe("dark");
    expect(root).toHaveClass("dark");
  });

  it("keeps a theme saved earlier", () => {
    prefersDark = true;
    localStorage.setItem("theme", "light");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    expect(root).toHaveClass("light");
  });
});
