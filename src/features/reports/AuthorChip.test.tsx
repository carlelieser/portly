import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { npubEncode } from "nostr-tools/nip19";
import { generateSecretKey, getPublicKey } from "nostr-tools/pure";
import { createMemoryRouter, Link, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AuthorChip } from "./AuthorChip";

const PUBKEY = getPublicKey(generateSecretKey());

describe("AuthorChip", () => {
  it("copies the full public key without following a surrounding link", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    const router = createMemoryRouter([
      {
        path: "/",
        element: (
          <Link to="/port">
            <AuthorChip pubkey={PUBKEY} />
          </Link>
        ),
      },
      { path: "/port", element: <p>Port page</p> },
    ]);
    render(<RouterProvider router={router} />);

    await user.click(screen.getByRole("button", { name: /Copy public key/ }));

    expect(writeText).toHaveBeenCalledWith(npubEncode(PUBKEY));
    expect(router.state.location.pathname).toBe("/");
  });
});
