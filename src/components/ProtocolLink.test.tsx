import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PROTOCOL_URLS, type Protocol } from "@/lib/protocols";

import { ProtocolLink } from "./ProtocolLink";

describe("ProtocolLink", () => {
  it.each(Object.keys(PROTOCOL_URLS) as Protocol[])(
    "links %s to its site in a new tab",
    (name) => {
      render(<ProtocolLink name={name} />);
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", PROTOCOL_URLS[name]);
      expect(link).toHaveAttribute("target", "_blank");
    },
  );
});
