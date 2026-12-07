import { afterEach, describe, expect, it, vi } from "vitest";

import { importToKubo, pinRemotely } from "./ipfs.ts";

const CID = "bafyroot";
const CAR = new Uint8Array([1, 2, 3]);
const NODE = { apiUrl: "http://kubo:5001", authorization: "Basic abc" };
const SERVICE = { name: "pinata", endpoint: "https://psa.example", token: "t" };

function kuboLines(cid: string, pinError = "") {
  return new Response(
    `${JSON.stringify({ Root: { Cid: { "/": cid }, PinErrorMsg: pinError } })}\n`,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("importToKubo", () => {
  it("imports the CAR with its root pinned", async () => {
    const fetch = vi.fn().mockResolvedValue(kuboLines(CID));
    vi.stubGlobal("fetch", fetch);

    await importToKubo(NODE, CAR, CID);

    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe("http://kubo:5001/api/v0/dag/import?pin-roots=true");
    expect(init.headers).toEqual({ authorization: "Basic abc" });
    expect(init.body.get("file")).toBeInstanceOf(Blob);
  });

  it("fails when Kubo computes a different root", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(kuboLines("bafyother")));

    await expect(importToKubo(NODE, CAR, CID)).rejects.toThrow(
      "Kubo imported bafyother, not bafyroot",
    );
  });

  it("fails when Kubo can't pin the root", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(kuboLines(CID, "disk full")),
    );

    await expect(importToKubo(NODE, CAR, CID)).rejects.toThrow(
      "Kubo pin: disk full",
    );
  });
});

describe("importToKubo on a remote node", () => {
  it("names the node in errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("paid only", { status: 403 })),
    );
    const remote = { ...NODE, name: "filebase" };

    await expect(importToKubo(remote, CAR, CID)).rejects.toThrow(
      "filebase 403: paid only",
    );
  });
});

describe("pinRemotely", () => {
  it("requests a pin with origins", async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ requestid: "r1", status: "queued" }), {
        status: 202,
      }),
    );
    vi.stubGlobal("fetch", fetch);

    const status = await pinRemotely(SERVICE, CID, ["/dns4/node/tcp/4001"]);

    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe("https://psa.example/pins");
    expect(init.headers.authorization).toBe("Bearer t");
    expect(JSON.parse(init.body)).toEqual({
      cid: CID,
      name: "portly-bafyroot",
      origins: ["/dns4/node/tcp/4001"],
    });
    expect(status.status).toBe("queued");
  });

  it("names the service when it refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("bad token", { status: 401 })),
    );

    await expect(pinRemotely(SERVICE, CID, [])).rejects.toThrow(
      "pinata 401: bad token",
    );
  });
});
