import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Providers } from "@/app/Providers";
import { routes } from "@/app/routes";
import {
  fakeFeedStore,
  signedReport,
} from "@/features/feed/testing/fake-relays";

function renderReports(path = "/reports") {
  const feed = fakeFeedStore(["wss://one.example", "wss://two.example"]);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers feedStore={feed.store}>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { ...feed, router };
}

async function flush() {
  await act(() => vi.advanceTimersByTimeAsync(100));
}

function connect(transport: ReturnType<typeof fakeFeedStore>["transport"]) {
  transport.connected.set("wss://one.example/", true);
}

describe("ReportsPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  it("shows skeletons while loading", () => {
    renderReports();

    expect(screen.getByLabelText("Loading reports")).toBeInTheDocument();
  });

  it("shows an empty state when relays have no reports", async () => {
    const { transport } = renderReports();
    connect(transport);

    act(() => transport.eose());

    expect(
      await screen.findByRole("heading", { name: "No reports yet" }),
    ).toBeInTheDocument();
  });

  it("shows an error when no relay is reachable and nothing is cached", async () => {
    const { transport } = renderReports();

    act(() => transport.eose());

    expect(
      await screen.findByText("Couldn't reach any relay"),
    ).toBeInTheDocument();
  });

  it("shows one card per port with its latest status", async () => {
    const { transport } = renderReports();
    connect(transport);
    transport.emit(
      signedReport({ createdAt: 100, changes: { status: "in-progress" } }),
    );
    transport.emit(
      signedReport({ createdAt: 200, changes: { status: "playable" } }),
    );
    transport.emit(signedReport({ changes: { game: "Super Metroid" } }));
    act(() => transport.eose());
    await flush();

    const cards = screen.getAllByTestId("report-card");
    expect(cards).toHaveLength(2);
    expect(
      screen.getByText(/^2 ports tracked · \d+ reports?$/),
    ).toBeInTheDocument();
    const mania = cards.find((card) => within(card).queryByText("Sonic Mania"));
    expect(within(mania!).getByText("Playable")).toBeInTheDocument();
  });

  it("filters from the URL and clears filters", async () => {
    const { transport, router } = renderReports("/reports?status=complete");
    connect(transport);
    transport.emit(signedReport({ changes: { status: "playable" } }));
    act(() => transport.eose());
    await flush();

    expect(
      screen.getByRole("heading", { name: "No ports match these filters" }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Clear filters" }),
    );

    expect(screen.getAllByTestId("report-card")).toHaveLength(1);
    expect(router.state.location.search).toBe("");
  });

  it("writes the search query to the URL", async () => {
    const { transport, router } = renderReports();
    act(() => transport.eose());

    await userEvent.type(
      screen.getByRole("searchbox", { name: "Search games" }),
      "mania",
    );

    expect(router.state.location.search).toBe("?q=mania");
  });

  it("shows reports that arrive after loading in the live strip", async () => {
    const { transport } = renderReports();
    connect(transport);
    act(() => transport.eose());

    transport.emit(
      signedReport({
        changes: { game: "Perfect Dark", title: "Boots on N64 hardware" },
      }),
    );
    await flush();

    const live = screen.getByRole("region", { name: "Live reports" });
    expect(within(live).getByText("Perfect Dark")).toBeInTheDocument();
  });

  it("lets the user dismiss the unfiltered notice for good", async () => {
    renderReports();

    await userEvent.click(
      screen.getByRole("button", { name: "Dismiss notice" }),
    );

    expect(screen.queryByText(/Unfiltered/)).not.toBeInTheDocument();
    expect(localStorage.getItem("portly:unfiltered-notice-dismissed")).toBe(
      "true",
    );
  });

  it("drops the unfiltered notice once the user filters", () => {
    localStorage.setItem(
      "portly:preferences",
      JSON.stringify({ muted: ["b".repeat(64)] }),
    );

    renderReports();

    expect(screen.queryByText(/Unfiltered/)).not.toBeInTheDocument();
  });
});
