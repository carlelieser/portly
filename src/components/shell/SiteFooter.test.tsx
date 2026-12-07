import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { PROTOCOL_URLS } from "@/lib/protocols";
import { FeedContext } from "@/features/feed/feed-context";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";

import { REPO_URL } from "./GitHubLink";
import { SiteFooter } from "./SiteFooter";

function Providers({ children }: { children: ReactNode }) {
  const { store } = fakeFeedStore();
  return (
    <MemoryRouter>
      <FeedContext.Provider value={store}>{children}</FeedContext.Provider>
    </MemoryRouter>
  );
}

function renderFooter() {
  render(<SiteFooter location={{ kind: "unknown" }} />, { wrapper: Providers });
}

describe("SiteFooter", () => {
  it("links to the app's pages", () => {
    renderFooter();
    const explore = screen.getByRole("navigation", { name: "Explore" });
    expect(
      within(explore).getByRole("link", { name: "Reports" }),
    ).toHaveAttribute("href", "/reports");
    expect(screen.getByRole("link", { name: "Mirror it" })).toHaveAttribute(
      "href",
      "/about#mirror",
    );
  });

  it("opens the repository and protocol sites in a new tab", () => {
    renderFooter();
    const external = [
      ["GitHub", REPO_URL],
      ["IPFS", PROTOCOL_URLS.IPFS],
      ["Arweave", PROTOCOL_URLS.Arweave],
      ["Nostr", PROTOCOL_URLS.Nostr],
    ];
    for (const [name, href] of external) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});
