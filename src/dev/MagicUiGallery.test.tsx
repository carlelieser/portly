import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MagicUiGallery } from "./MagicUiGallery";

const SECTION_TITLES = [
  "status",
  "hero",
  "data",
  "lists",
  "cards",
  "bento",
  "beam",
  "terminal",
];

describe("MagicUiGallery", () => {
  it("mounts every Magic UI section", () => {
    render(<MagicUiGallery />);

    for (const title of SECTION_TITLES) {
      expect(screen.getByTestId(`gallery-${title}`)).toBeInTheDocument();
    }
  });

  it("renders the theme toggle", () => {
    render(<MagicUiGallery />);

    expect(
      screen.getByRole("button", { name: "Toggle theme" }),
    ).toBeInTheDocument();
  });
});
