import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { generateSecretKey } from "nostr-tools/pure";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { Providers } from "@/app/Providers";
import {
  fakeFeedStore,
  signedReport,
} from "@/features/feed/testing/fake-relays";
import { portPath } from "@/features/reports/paths";

import { PortPage } from "./PortPage";

const PORT = "portly:v1:sonic-mania:switch:sonic-mania-decomp";

function renderPort(portId = PORT, { isOnline = true } = {}) {
  const feed = fakeFeedStore(["wss://one.example"]);
  feed.transport.connected.set("wss://one.example/", isOnline);
  const router = createMemoryRouter(
    [
      { path: "/port/:id", element: <PortPage /> },
      { path: "/submit", element: <p>Submit page</p> },
    ],
    { initialEntries: [portPath(portId)] },
  );
  render(
    <Providers feedStore={feed.store}>
      <RouterProvider router={router} />
    </Providers>,
  );
  feed.store.start();
  return { ...feed, router, user: userEvent.setup() };
}

function seedHistory(transport: ReturnType<typeof fakeFeedStore>["transport"]) {
  const alice = generateSecretKey();
  act(() => {
    transport.emit(
      signedReport({
        secretKey: alice,
        createdAt: 100,
        changes: { status: "in-progress", title: "Boots" },
      }),
    );
    transport.emit(
      signedReport({
        secretKey: alice,
        createdAt: 300,
        changes: { title: "Act 2 audio fixed" },
      }),
    );
    transport.emit(
      signedReport({
        createdAt: 200,
        changes: { status: "in-progress", title: "Menus work" },
      }),
    );
    transport.eose();
  });
}

describe("PortPage", () => {
  it("shows the newest report as the current status, with agreement", async () => {
    const { transport } = renderPort();
    seedHistory(transport);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Sonic Mania" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Act 2 audio fixed" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 2 authors agree")).toBeInTheDocument();
    expect(
      screen.getByText("Occasional stutter in Studiopolis"),
    ).toBeInTheDocument();
  });

  it("lists every report in the history with status changes", async () => {
    const { transport, user } = renderPort();
    seedHistory(transport);

    await user.click(await screen.findByRole("tab", { name: "History" }));

    const history = screen.getByRole("list", { name: "History" });
    expect(within(history).getAllByRole("listitem")).toHaveLength(3);
    expect(within(history).getByText("Boots")).toBeInTheDocument();
    expect(within(history).getAllByLabelText("to")).toHaveLength(1);
  });

  it("links the source safely and offers a prefilled update", async () => {
    const { transport, user } = renderPort();
    seedHistory(transport);

    const source = await screen.findByRole("link", { name: /Open/ });
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
    expect(source).toHaveAttribute("target", "_blank");

    await user.click(screen.getByRole("link", { name: /Update this port/ }));
    expect(await screen.findByText("Submit page")).toBeInTheDocument();
  });

  it("offers to submit the first report for an unknown port", async () => {
    const { transport } = renderPort("portly:v1:celeste:web:celeste-web");
    act(() => transport.eose());

    const submit = await screen.findByRole("link", { name: "Submit one" });
    expect(submit.getAttribute("href")).toContain("game=celeste");
    expect(submit.getAttribute("href")).toContain("platform=web");
  });

  it("says when no relay is reachable and nothing is cached", async () => {
    const { transport } = renderPort(PORT, { isOnline: false });
    act(() => transport.eose());

    expect(
      await screen.findByText("Couldn't reach any relay"),
    ).toBeInTheDocument();
  });

  it("marks cached data while offline", async () => {
    const { transport } = renderPort(PORT, { isOnline: false });
    seedHistory(transport);

    expect(await screen.findByText(/Showing cached data/)).toBeInTheDocument();
  });

  it("lets a trusted author's report set the status", async () => {
    const { transport, user } = renderPort();
    seedHistory(transport);
    await user.click(await screen.findByRole("tab", { name: /Reports/ }));
    const menuFor = (title: string) =>
      within(screen.getByText(title).closest("li") as HTMLElement).getByRole(
        "button",
        { name: "Report actions" },
      );

    await user.click(menuFor("Menus work"));
    await user.click(screen.getByRole("menuitem", { name: "Trust author" }));
    await user.click(screen.getByRole("tab", { name: "Overview" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Menus work" }),
    ).toBeInTheDocument();
  });

  it("hides a muted author's reports", async () => {
    const { transport, user } = renderPort();
    seedHistory(transport);
    await user.click(await screen.findByRole("tab", { name: /Reports/ }));
    const reports = screen.getByRole("list", { name: "Reports by author" });
    const menu = within(
      within(reports)
        .getByText("Act 2 audio fixed")
        .closest("li") as HTMLElement,
    ).getByRole("button", { name: "Report actions" });

    await user.click(menu);
    await user.click(screen.getByRole("menuitem", { name: "Mute author" }));

    expect(
      screen.getByRole("tab", { name: "Reports (1)" }),
    ).toBeInTheDocument();
    expect(within(reports).queryByText("Act 2 audio fixed")).toBeNull();
  });

  it("renders known issues and notes as markdown", async () => {
    const { transport } = renderPort();
    act(() => {
      transport.emit(
        signedReport({
          changes: {
            issues: "- **Crash** in [Encore](https://github.com/x/y)",
          },
        }),
      );
      transport.eose();
    });

    expect((await screen.findByText("Crash")).tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "Encore" })).toHaveAttribute(
      "rel",
      "noopener noreferrer nofollow ugc",
    );
  });
});
