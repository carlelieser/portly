import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { ReportsBanner } from "./ReportsBanner";

describe("ReportsBanner", () => {
  it("formats large counts and pluralizes them", () => {
    render(
      <MemoryRouter>
        <ReportsBanner portCount={12345} reportCount={1} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("12,345 ports tracked · 1 report"),
    ).toBeInTheDocument();
  });
});
