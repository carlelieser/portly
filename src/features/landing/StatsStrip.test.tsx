import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatsStrip } from "./StatsStrip";

describe("StatsStrip", () => {
  it("uses singular labels for a count of one", () => {
    render(
      <StatsStrip
        stats={{ ports: 1, reports: 1, relaysOnline: 1 }}
        isUnreachable={false}
      />,
    );

    expect(screen.getByText("port tracked")).toBeInTheDocument();
    expect(screen.getByText("report")).toBeInTheDocument();
    expect(screen.getByText("relay online")).toBeInTheDocument();
  });

  it("uses plural labels otherwise", () => {
    render(
      <StatsStrip
        stats={{ ports: 0, reports: 2, relaysOnline: 3 }}
        isUnreachable={false}
      />,
    );

    expect(screen.getByText("ports tracked")).toBeInTheDocument();
    expect(screen.getByText("reports")).toBeInTheDocument();
    expect(screen.getByText("relays online")).toBeInTheDocument();
  });
});
