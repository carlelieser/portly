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

describe("GatewayMenu", () => {
  it("copies a gateway's full URL instead of opening it", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    render(<GatewayMenu location={{ kind: "ipfs", cid: CID }} />, {
      wrapper: Providers,
    });

    await user.click(screen.getByRole("button", { name: /gateways/i }));
    const item = screen.getByRole("menuitem", { name: "Copy ipfs.io URL" });
    expect(item.tagName).not.toBe("A");
    await user.click(item);

    expect(writeText).toHaveBeenCalledWith(`https://ipfs.io/ipfs/${CID}/`);
  });
});
