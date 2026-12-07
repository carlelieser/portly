import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { Providers } from "@/app/Providers";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";

import { AboutPage } from "./AboutPage";

function renderAbout(path = "/about") {
  const router = createMemoryRouter(
    [{ path: "/about", element: <AboutPage /> }],
    {
      initialEntries: [path],
    },
  );
  render(
    <Providers feedStore={fakeFeedStore().store}>
      <RouterProvider router={router} />
    </Providers>,
  );
}

describe("AboutPage", () => {
  it("covers what Portly is, isn't, and how to mirror it", () => {
    renderAbout();

    for (const heading of [
      "What Portly is",
      "What Portly isn't",
      "How it works",
      "Moderation",
      "Mirror it",
      "FAQ",
    ]) {
      expect(
        screen.getByRole("heading", { level: 2, name: heading }),
      ).toBeInTheDocument();
    }
    expect(
      screen.getByRole("link", { name: "https://portlyapp.eth.limo" }),
    ).toBeInTheDocument();
  });

  it("scrolls to the mirror section when linked directly", () => {
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");

    renderAbout("/about#mirror");

    expect(scrollIntoView).toHaveBeenCalled();
    expect(scrollIntoView.mock.contexts[0]).toHaveAttribute("id", "mirror");
    scrollIntoView.mockRestore();
  });

  it("expands FAQ answers", async () => {
    renderAbout();

    await userEvent.click(
      screen.getByRole("button", { name: "Can Portly be taken down?" }),
    );

    expect(screen.getByText(/any copy anywhere keeps working/)).toBeVisible();
  });
});
