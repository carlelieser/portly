import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { act } from "react";
import { describe, expect, it, vi } from "vitest";

import { fakeFeedStore } from "@/features/feed/testing/fake-relays";

import { NAV_ITEMS, PLACEHOLDER_PAGES } from "./navigation";
import { Providers } from "./Providers";
import { routes } from "./routes";

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers feedStore={fakeFeedStore().store}>
      <RouterProvider router={router} />
    </Providers>,
  );
  return router;
}

const STATIC_PAGES = PLACEHOLDER_PAGES.filter(
  (spec) => !spec.path.includes(":"),
);

describe("routes", () => {
  it("renders the landing page at /", () => {
    renderAt("/");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Community port progress/,
      }),
    ).toBeInTheDocument();
  });

  it.each(STATIC_PAGES)("renders the $title page at /$path", (spec) => {
    renderAt(`/${spec.path}`);

    expect(
      screen.getByRole("heading", { level: 1, name: spec.title }),
    ).toBeInTheDocument();
  });

  it("renders the port page for any port id", () => {
    renderAt("/port/portly%3Av1%3Asonic-mania%3Aswitch%3Adecomp");

    expect(
      screen.getByRole("status", { name: "Loading port" }),
    ).toBeInTheDocument();
  });

  it("renders not found for unknown routes", () => {
    renderAt("/nowhere");

    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
  });
});

describe("app shell", () => {
  it("marks the current page in the main nav", () => {
    renderAt("/submit");

    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Submit" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(nav).getByRole("link", { name: "Reports" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("links every nav item", () => {
    renderAt("/");

    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const item of NAV_ITEMS) {
      expect(
        within(nav).getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.to);
    }
  });

  it("shows the mobile menu with nav links", async () => {
    renderAt("/");

    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("link", { name: "About" }),
    ).toBeInTheDocument();
  });

  it("toggles between light and dark themes", async () => {
    renderAt("/");
    const root = document.documentElement;
    const toggle = await screen.findByRole("button", {
      name: /switch to (dark|light) theme/i,
    });
    const wasDark = root.classList.contains("dark");

    await userEvent.click(toggle);

    const expected = wasDark ? "light" : "dark";
    await waitFor(() => expect(root.classList.contains("dark")).toBe(!wasDark));
    await waitFor(() => expect(localStorage.getItem("theme")).toBe(expected));
  });

  it("reports a local build in the footer", () => {
    renderAt("/");

    expect(screen.getByText("Local build")).toBeInTheDocument();
  });

  it("starts each new page at the top", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const router = renderAt("/");

    await act(() => router.navigate("/reports"));

    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    scrollTo.mockRestore();
  });
});
