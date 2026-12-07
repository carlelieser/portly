import { afterEach, describe, expect, it, vi } from "vitest";

import { dnslinkRecord, ensContenthash, setDnslink } from "./names.ts";

const DNS = { zoneId: "zone", token: "secret" };
const RECORD = dnslinkRecord("portly.example", "bafytest");

function respond(result: unknown, ok = true) {
  return new Response(
    JSON.stringify({
      success: ok,
      errors: ok ? [] : [{ message: "nope" }],
      result,
    }),
    { status: ok ? 200 : 403 },
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("ensContenthash", () => {
  it("encodes an IPFS CID as ENS expects", () => {
    // Test vector from the @ensdomains/content-hash README.
    expect(
      ensContenthash("QmRAQB6YaCyidP37UdDnjFY5vQuiBrcqdyoW1CuDgwxkD4"),
    ).toBe(
      "0xe3010170122029f2d17be6139079dc48696d1f582a8530eb9805b561eda517e22a892c7e3f1f",
    );
  });
});

describe("dnslinkRecord", () => {
  it("points the _dnslink subdomain at the CID", () => {
    expect(RECORD).toEqual({
      name: "_dnslink.portly.example",
      content: "dnslink=/ipfs/bafytest",
    });
  });
});

describe("setDnslink", () => {
  it("creates the record when none exists", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(respond([]))
      .mockResolvedValueOnce(respond({}));
    vi.stubGlobal("fetch", fetch);

    await setDnslink(DNS, RECORD);

    const [url, init] = fetch.mock.calls[1]!;
    expect(url).toBe(
      "https://api.cloudflare.com/client/v4/zones/zone/dns_records",
    );
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toMatchObject({ type: "TXT", ...RECORD });
    expect(init.headers.authorization).toBe("Bearer secret");
  });

  it("updates the existing record in place", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(respond([{ id: "rec1" }]))
      .mockResolvedValueOnce(respond({}));
    vi.stubGlobal("fetch", fetch);

    await setDnslink(DNS, RECORD);

    const [url, init] = fetch.mock.calls[1]!;
    expect(url).toMatch(/\/dns_records\/rec1$/);
    expect(init.method).toBe("PUT");
  });

  it("reports Cloudflare's error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respond(null, false)));

    await expect(setDnslink(DNS, RECORD)).rejects.toThrow(
      "Cloudflare 403: nope",
    );
  });
});
