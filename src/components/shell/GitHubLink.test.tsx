import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GitHubLink, REPO_URL } from "./GitHubLink";

describe("GitHubLink", () => {
  it("links to the repository in a new tab", () => {
    render(<GitHubLink />);
    const link = screen.getByRole("link", { name: "Portly on GitHub" });
    expect(link).toHaveAttribute("href", REPO_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });
});
