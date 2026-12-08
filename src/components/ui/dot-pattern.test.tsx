import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DOT_GLOW_GROUPS, DotPattern } from "./dot-pattern";

beforeEach(() => {
  vi.spyOn(SVGElement.prototype, "getBoundingClientRect").mockReturnValue({
    width: 200,
    height: 100,
  } as DOMRect);
});

describe("DotPattern", () => {
  it("fills its box with one dot per grid cell", () => {
    const { container } = render(<DotPattern width={10} height={10} />);
    expect(container.querySelectorAll("circle")).toHaveLength(200);
  });

  it("animates a few groups of dots, not each dot", () => {
    const { container } = render(<DotPattern width={10} height={10} glow />);
    const groups = container.querySelectorAll("g[data-glow-group]");
    expect(groups).toHaveLength(DOT_GLOW_GROUPS);
    expect(container.querySelectorAll("[style*='animation']")).toHaveLength(
      DOT_GLOW_GROUPS,
    );
    expect(container.querySelectorAll("circle")).toHaveLength(200);
  });
});
