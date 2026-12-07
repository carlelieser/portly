import { act, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { Providers } from "@/app/Providers";
import {
  fakeFeedStore,
  signedReport,
} from "@/features/feed/testing/fake-relays";

import { LandingPage } from "./LandingPage";

const NOW = Math.floor(Date.now() / 1000);

function renderLanding({ isOnline = true } = {}) {
  const feed = fakeFeedStore(["wss://one.example", "wss://two.example"]);
  feed.transport.connected.set("wss://one.example/", isOnline);
  const router = createMemoryRouter([{ path: "/", element: <LandingPage /> }]);
  render(
    <Providers feedStore={feed.store}>
      <RouterProvider router={router} />
    </Providers>,
  );
  feed.store.start();
  return feed;
}

function statValue(label: string): string {
  const stats = screen.getByRole("region", { name: "Live stats" });
  const stat = within(stats).getByText(label).parentElement!;
  return stat.querySelector(".sr-only")?.textContent ?? stat.textContent!;
}

describe("LandingPage", () => {
  it("shows placeholders while the first relay query runs", () => {
    renderLanding();

    expect(statValue("ports tracked")).toContain("—");
    expect(
      screen.getByRole("status", { name: "Loading reports" }),
    ).toBeInTheDocument();
  });

  it("shows live stats, recent ports, and the most active port", async () => {
    const { transport } = renderLanding();
    act(() => {
      transport.emit(signedReport({ createdAt: NOW - 60 }));
      transport.emit(signedReport({ createdAt: NOW - 30 }));
      transport.emit(
        signedReport({
          createdAt: NOW,
          changes: { game: "Celeste", platform: "web" },
        }),
      );
      transport.eose();
    });

    expect(
      await screen.findByText("Most active this week"),
    ).toBeInTheDocument();
    expect(statValue("ports tracked")).toBe("2");
    expect(statValue("reports")).toBe("3");
    expect(statValue("relay online")).toBe("1");
    expect(screen.getByTestId("featured-port")).toHaveTextContent(
      "Sonic Mania",
    );
    expect(screen.getAllByTestId("report-card").length).toBeGreaterThan(0);
  });

  it("invites the first report when there are none", async () => {
    const { transport } = renderLanding();
    act(() => transport.eose());

    expect(
      await screen.findByText("No reports yet — be the first"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Most active this week")).not.toBeInTheDocument();
  });

  it("keeps the page up when no relay is reachable", async () => {
    const { transport } = renderLanding({ isOnline: false });
    act(() => transport.eose());

    expect(await screen.findByText("relays unreachable")).toBeInTheDocument();
    expect(screen.queryByText("Happening now")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "How it works" }),
    ).toBeInTheDocument();
  });

  it("sends each how-it-works card to the place to act", () => {
    renderLanding();
    const section = within(
      screen.getByRole("region", { name: "How it works" }),
    );

    // Bento cards render their link once for mobile and once for desktop.
    const hrefs = new Set(
      section.getAllByRole("link").map((link) => link.getAttribute("href")),
    );
    expect([...hrefs]).toEqual([
      "#/submit",
      "#/reports",
      "#/about",
      "#/settings?tab=curation",
    ]);
    // The example port is an illustration, not a real report.
    expect(
      section.queryByRole("heading", { name: "Starfall Racers" }),
    ).not.toBeInTheDocument();
  });
});
