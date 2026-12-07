import { describe, expect, it } from "vitest";

import type { PortDetails } from "@/features/port/port-details";

import { portMeta } from "./port-meta";

describe("portMeta", () => {
  it("names the project and game", () => {
    const details = {
      current: { project: "Ship of Harkinian", game: "Ocarina of Time" },
    } as PortDetails;
    expect(portMeta(details)).toEqual({
      title: "Ship of Harkinian (Ocarina of Time)",
      description:
        "Status and report history for Ship of Harkinian, a community port of Ocarina of Time.",
    });
  });

  it("uses a generic title before the reports load", () => {
    expect(portMeta(null)).toEqual({ title: "Port" });
  });
});
