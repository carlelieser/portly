import { describe, expect, it } from "vitest";

import { mirrorScript } from "./mirror-script";

const CID = "bafybeidwkf43cqkhe4bobbk57tngakadhyezf4ch2lerp7smank7yna7sq";
const MIRROR = "https://portlyapp.eth.limo";

describe("mirrorScript", () => {
  it("pins the served CID with a real IPFS command", () => {
    const script = mirrorScript(CID, [MIRROR]);
    expect(script).toContainEqual({
      kind: "command",
      text: `$ ipfs pin add ${CID}`,
    });
    expect(script).toContainEqual({ kind: "output", text: MIRROR });
  });

  it("lists mirrors without a command when the CID is unknown", () => {
    const script = mirrorScript(null, [MIRROR]);
    expect(script.some((line) => line.kind === "command")).toBe(false);
    expect(script).toContainEqual({ kind: "output", text: MIRROR });
  });

  it("shows nothing when there's nothing to show", () => {
    expect(mirrorScript(null, [])).toEqual([]);
  });
});
