import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import * as buildLocation from "./build-location";
import { fetchServedCid, useBuildLocation } from "./use-build-location";

const CID = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";

function gatewayResponse(path: string | null): Response {
  return new Response(null, {
    headers: path ? { "x-ipfs-path": path } : {},
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetchServedCid", () => {
  it("reads the CID the gateway reports for the page", async () => {
    const fetch = vi.fn().mockResolvedValue(gatewayResponse(`/ipfs/${CID}/`));
    vi.stubGlobal("fetch", fetch);

    await expect(fetchServedCid("https://one.example/#/reports")).resolves.toBe(
      CID,
    );
    expect(fetch).toHaveBeenCalledWith("https://one.example/", {
      method: "HEAD",
      cache: "no-store",
    });
  });

  it("asks once per page", async () => {
    const fetch = vi.fn().mockResolvedValue(gatewayResponse(`/ipfs/${CID}/`));
    vi.stubGlobal("fetch", fetch);

    await fetchServedCid("https://two.example/#/a");
    await fetchServedCid("https://two.example/#/b");

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("gives no CID when the host isn't a gateway", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(gatewayResponse(null)));

    await expect(fetchServedCid("https://three.example/")).resolves.toBeNull();
  });

  it("gives no CID when the host refuses the request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("blocked")));

    await expect(fetchServedCid("https://four.example/")).resolves.toBeNull();
  });
});

describe("useBuildLocation", () => {
  it("leaves a local build alone", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    const { result } = renderHook(() => useBuildLocation());

    expect(result.current).toEqual({ kind: "unknown" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fills in the CID a named host reports", async () => {
    vi.spyOn(buildLocation, "detectBuildLocation").mockReturnValue({
      kind: "domain",
      name: "portly.example",
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(gatewayResponse(`/ipfs/${CID}/`)),
    );

    const { result } = renderHook(() => useBuildLocation());

    await waitFor(() =>
      expect(result.current).toEqual({
        kind: "domain",
        name: "portly.example",
        cid: CID,
      }),
    );
  });
});
