import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Markdown } from "./Markdown";

describe("Markdown", () => {
  it("renders lists, emphasis, and code", () => {
    render(<Markdown>{"- **Audio** stutters\n- needs `--fast`"}</Markdown>);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Audio").tagName).toBe("STRONG");
    expect(screen.getByText("--fast").tagName).toBe("CODE");
  });

  it("opens links in a new tab without trusting them", () => {
    render(<Markdown>{"[build](https://github.com/x/y)"}</Markdown>);

    const link = screen.getByRole("link", { name: "build" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer nofollow ugc");
  });

  it("drops scripts, raw HTML, images, and javascript links", () => {
    const { container } = render(
      <Markdown>
        {
          '<script>alert(1)</script><b onclick="x">hi</b>\n\n![pixel](https://tracker.example/p.gif)\n\n[click](javascript:alert(1))'
        }
      </Markdown>,
    );

    expect(container.querySelector("script, b, img")).toBeNull();
    expect(screen.getByText("click")).not.toHaveAttribute(
      "href",
      expect.stringContaining("javascript"),
    );
  });
});
