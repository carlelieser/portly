import { describe, expect, it } from "vitest";

import {
  checkRelayUrl,
  defaultRelaySettings,
  readRelays,
  writeRelays,
} from "./relay-config";

const EXISTING = [
  { url: "wss://read.example", read: true, write: false },
  { url: "wss://write.example", read: false, write: true },
];

describe("relay settings", () => {
  it("uses the build override as the defaults", () => {
    expect(defaultRelaySettings("ws://localhost:7778")).toEqual([
      { url: "ws://localhost:7778", read: true, write: true },
    ]);
  });

  it("splits read and write relays", () => {
    expect(readRelays(EXISTING)).toEqual(["wss://read.example"]);
    expect(writeRelays(EXISTING)).toEqual(["wss://write.example"]);
  });
});

describe("checkRelayUrl", () => {
  it("accepts a new secure relay address", () => {
    expect(checkRelayUrl(" wss://new.example ", EXISTING)).toEqual({
      ok: true,
      url: "wss://new.example/",
    });
  });

  it("rejects insecure, malformed, and duplicate addresses", () => {
    expect(checkRelayUrl("http://x.example", EXISTING)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/wss:\/\//),
    });
    expect(checkRelayUrl("wss://", EXISTING)).toMatchObject({ ok: false });
    expect(checkRelayUrl("wss://READ.example/", EXISTING)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/already/),
    });
  });
});
