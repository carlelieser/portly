import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PORT_STATUSES, STATUS_STYLES } from "./status";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it.each(PORT_STATUSES)("shows a label and an icon for %s", (status) => {
    const { container } = render(<StatusBadge status={status} />);

    expect(screen.getByText(STATUS_STYLES[status].label)).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("gives every status a distinct label", () => {
    const labels = PORT_STATUSES.map((status) => STATUS_STYLES[status].label);

    expect(new Set(labels).size).toBe(PORT_STATUSES.length);
  });
});
