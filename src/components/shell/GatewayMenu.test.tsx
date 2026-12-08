import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { FeedContext } from "@/features/feed/feed-context";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";

import { GatewayMenu } from "./GatewayMenu";

const CID = "bafybeigrvgyt5hoezlscgsell2oc62ntaru3jbty5jof3w3iursdeba64y";

function Providers({ children }: { children: ReactNode }) {
  const { store } = fakeFeedStore();
  return <FeedContext.Provider value={store}>{children}</FeedContext.Provider>;
}

async function openMenu() {
  const user = userEvent.setup();
  render(<GatewayMenu location={{ kind: "ipfs", cid: CID }} />, {
    wrapper: Providers,
  });
  await user.click(screen.getByRole("button", { name: /gateways/i }));
  return user;
}

describe("GatewayMenu", () => {
  it("labels the list Gateways without a divider", async () => {
    await openMenu();
    expect(
      screen.getByText("Gateways", {
        selector: "[data-slot=dropdown-menu-label]",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("opens a gateway in a new tab", async () => {
    await openMenu();
    const item = screen.getByRole("menuitem", { name: "ipfs.io" });
    expect(item).toHaveAttribute("href", `https://ipfs.io/ipfs/${CID}/`);
    expect(item).toHaveAttribute("target", "_blank");
  });

  it("copies a gateway's full URL from its copy button", async () => {
    const user = await openMenu();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();

    await user.click(screen.getByRole("button", { name: "Copy ipfs.io URL" }));

    expect(writeText).toHaveBeenCalledWith(`https://ipfs.io/ipfs/${CID}/`);
  });
});
