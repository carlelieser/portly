import { describe, expect, it } from "vitest";

import { portIdFor } from "./port-id";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Sonic Mania", "sonic-mania"],
    [
      "  The Legend of Zelda: Ocarina of Time ",
      "the-legend-of-zelda-ocarina-of-time",
    ],
    ["Pokémon Émeraude", "pokemon-emeraude"],
    ["ファイナルファンタジー", "ファイナルファンタジー"],
    ["ファイナルファンタシー", "ファイナルファンタシー"],
    ["Jak II: Renegade!!", "jak-ii-renegade"],
  ])("slugs %j to %j", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe("portIdFor", () => {
  const identity = {
    game: "Sonic Mania",
    platform: "switch",
    project: "Mania Decomp",
  } as const;

  it("joins the slugged parts under a versioned prefix", () => {
    expect(portIdFor(identity)).toBe(
      "portly:v1:sonic-mania:switch:mania-decomp",
    );
  });

  it("is the same for differently formatted names of one port", () => {
    expect(portIdFor({ ...identity, game: "SONIC  mania!" })).toBe(
      portIdFor(identity),
    );
  });

  it("namespaces other platforms by their name", () => {
    expect(
      portIdFor({
        ...identity,
        platform: "other",
        platformName: "Sega Saturn",
      }),
    ).toBe("portly:v1:sonic-mania:other-sega-saturn:mania-decomp");
  });
});
