import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { Providers } from "@/app/Providers";
import {
  fakeFeedStore,
  signedReport,
} from "@/features/feed/testing/fake-relays";
import { IdentityService } from "@/features/identity/identity-service";
import { LocalSigner } from "@/features/identity/local-signer";
import { MemoryKeyStore } from "@/features/identity/testing/memory-key-store";
import { MiningCancelled, type Miner } from "@/features/pow/miner";
import { mineEvent } from "@/features/pow/pow";

import { SubmitPage } from "./SubmitPage";

// canvas-confetti needs a real 2D canvas, which jsdom lacks.
vi.mock("@/components/ui/confetti", () => ({ Confetti: () => null }));

const RELAYS = [
  "wss://one.example",
  "wss://two.example",
  "wss://three.example",
];

const instantMiner: Miner = async ({ unsigned, onProgress }) => {
  onProgress(1);
  return mineEvent(unsigned, 0)!;
};

const stalledMiner: Miner = ({ signal }) =>
  new Promise((_resolve, reject) =>
    signal.addEventListener("abort", () => reject(new MiningCancelled())),
  );

function renderSubmit({ path = "/submit", miner = instantMiner } = {}) {
  const feed = fakeFeedStore(RELAYS);
  const identityService = new IdentityService(
    new LocalSigner(new MemoryKeyStore()),
    () => undefined,
  );
  const router = createMemoryRouter(
    [
      { path: "/submit", element: <SubmitPage miner={miner} /> },
      { path: "/port/:id", element: <p>Port page</p> },
      { path: "/reports", element: <p>Reports page</p> },
    ],
    { initialEntries: [path] },
  );
  render(
    <Providers feedStore={feed.store} identityService={identityService}>
      <RouterProvider router={router} />
    </Providers>,
  );
  feed.store.start();
  act(() => feed.transport.eose());
  return { ...feed, router, user: userEvent.setup() };
}

type User = ReturnType<typeof userEvent.setup>;

async function choose(user: User, group: string, option: string) {
  const choices = screen.getByRole("radiogroup", { name: group });
  await user.click(within(choices).getByRole("radio", { name: option }));
}

async function fillValidReport(user: User) {
  await user.click(screen.getByRole("combobox", { name: "Game" }));
  await user.type(
    await screen.findByPlaceholderText("Search or type a game"),
    "Sonic Mania",
  );
  await user.keyboard("{Escape}");
  await choose(user, "Platform", "Switch");
  await user.type(screen.getByLabelText("Project"), "sonic-mania-decomp");
  await choose(user, "Project type", "Decompilation");
  await choose(user, "Status", "Playable");
  await user.type(screen.getByLabelText("Headline"), "Boots to title screen");
  await user.type(
    screen.getByLabelText("Source link"),
    "https://github.com/example/sonic",
  );
  await user.click(screen.getByLabelText(/legally obtained game files/));
}

describe("SubmitPage", () => {
  it("keeps Publish disabled until the report is valid", async () => {
    const { user } = renderSubmit();
    const publish = screen.getByRole("button", { name: "Publish" });

    expect(publish).toBeDisabled();
    await fillValidReport(user);

    expect(publish).toBeEnabled();
  });

  it("rejects game-file links when the field loses focus", async () => {
    const { user } = renderSubmit();

    await user.type(
      screen.getByLabelText("Source link"),
      "https://files.example/game.nsp",
    );
    await user.tab();

    expect(
      await screen.findByText(/not a file download \(\.nsp\)/),
    ).toBeInTheDocument();
  });

  it("accepts a self-hosted source link", async () => {
    const { user } = renderSubmit();

    await user.type(
      screen.getByLabelText("Source link"),
      "https://git.example.org/team/port",
    );
    await user.tab();

    // Shown in the field hint and on the preview card.
    expect(await screen.findAllByText("git.example.org")).toHaveLength(2);
    expect(screen.queryByText(/Links must/)).not.toBeInTheDocument();
  });

  it("previews the report and its port ID as it is typed", async () => {
    const { user } = renderSubmit();

    await fillValidReport(user);

    const preview = screen.getByTestId("report-preview");
    expect(within(preview).getByText("Sonic Mania")).toBeInTheDocument();
    expect(within(preview).getByText("You")).toBeInTheDocument();
    expect(within(preview).getByText("github.com")).toBeInTheDocument();
    expect(
      screen.getByText("portly:v1:sonic-mania:switch:sonic-mania-decomp"),
    ).toBeInTheDocument();
  });

  it("prefills the port from the URL", () => {
    renderSubmit({
      path: "/submit?game=Celeste&platform=web&project=celeste-web&type=engine",
    });

    expect(screen.getByRole("combobox", { name: "Game" })).toHaveTextContent(
      "Celeste",
    );
    expect(screen.getByLabelText("Project")).toHaveValue("celeste-web");
  });

  it("prefills again when the URL changes while the page is open", async () => {
    const { router } = renderSubmit();

    act(() => void router.navigate("/submit?game=Celeste"));

    expect(
      await screen.findByRole("combobox", { name: "Game" }),
    ).toHaveTextContent("Celeste");
  });

  it("suggests games already in the feed", async () => {
    const { user, transport } = renderSubmit();
    act(() =>
      transport.emit(signedReport({ changes: { game: "Perfect Dark" } })),
    );

    await user.click(await screen.findByRole("combobox", { name: "Game" }));

    expect(
      await screen.findByRole("option", { name: "Perfect Dark" }),
    ).toBeInTheDocument();
  });

  it("publishes to every relay and links to the port", async () => {
    const { user, transport, store } = renderSubmit();
    await fillValidReport(user);

    await user.click(screen.getByRole("button", { name: "Publish" }));

    expect(await screen.findByText("Report published")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Accepted")).toHaveLength(3);
    const preview = screen.getByTestId("report-preview");
    expect(await within(preview).findByText(/^npub1/)).toBeInTheDocument();
    expect(transport.published).toHaveLength(1);
    await vi.waitFor(() =>
      expect(store.getSnapshot().reports[0]?.game).toBe("Sonic Mania"),
    );
    await user.click(screen.getByRole("link", { name: "View port" }));
    expect(await screen.findByText("Port page")).toBeInTheDocument();
  });

  it("retries the same signed report when too few relays accept", async () => {
    const { user, transport } = renderSubmit();
    transport.answers = [new Error("blocked"), new Error("full"), ""];
    await fillValidReport(user);

    await user.click(screen.getByRole("button", { name: "Publish" }));
    expect(
      await screen.findByText("Only 1 relay accepted the report"),
    ).toBeInTheDocument();

    transport.answers = [];
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Report published")).toBeInTheDocument();
    expect(transport.published).toHaveLength(2);
    expect(transport.published[1]).toBe(transport.published[0]);
  });

  it("returns to the filled form when proof-of-work is cancelled", async () => {
    const { user } = renderSubmit({ miner: stalledMiner });
    await fillValidReport(user);

    await user.click(screen.getByRole("button", { name: "Publish" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(await screen.findByLabelText("Headline")).toHaveValue(
      "Boots to title screen",
    );
  });

  it("asks before discarding unpublished changes", async () => {
    const { user, router } = renderSubmit();
    await user.type(screen.getByLabelText("Headline"), "Draft");

    act(() => void router.navigate("/reports"));
    await user.click(
      await screen.findByRole("button", { name: "Keep editing" }),
    );
    expect(screen.getByLabelText("Headline")).toHaveValue("Draft");

    act(() => void router.navigate("/reports"));
    await user.click(await screen.findByRole("button", { name: "Discard" }));
    expect(await screen.findByText("Reports page")).toBeInTheDocument();
  });

  it("describes each choice and marks the selected one", async () => {
    const { user } = renderSubmit();

    await choose(user, "Project type", "Decompilation");

    const decompilation = screen.getByRole("radio", { name: "Decompilation" });
    expect(decompilation).toBeChecked();
    expect(decompilation).toHaveAccessibleDescription(/original binary/);
  });

  it("offers less common platforms and asks for a name for others", async () => {
    const { user } = renderSubmit();

    await user.click(screen.getByRole("combobox", { name: "More platforms" }));
    await user.click(
      await screen.findByRole("option", { name: "Something else" }),
    );

    expect(screen.getByLabelText("Platform name")).toBeInTheDocument();
    const platforms = screen.getByRole("radiogroup", { name: "Platform" });
    expect(
      within(platforms).queryByRole("radio", { checked: true }),
    ).toBeNull();
  });
});
