import { describe, expect, it } from "vitest";

import { detectBuildLocation, mirrorsFor } from "./build-location";

const CID = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
const TX_ID = "bNbA3TEQVL60xlgCcqdz4ZPHFZ711cZ3hmkpGttDt_U";

describe("detectBuildLocation", () => {
  it("reads the CID from a subdomain gateway", () => {
    expect(
      detectBuildLocation(`https://${CID}.ipfs.dweb.link/#/reports`),
    ).toEqual({
      kind: "ipfs",
      cid: CID,
    });
  });

  it("reads the CID from a path gateway", () => {
    expect(detectBuildLocation(`https://ipfs.io/ipfs/${CID}/`)).toEqual({
      kind: "ipfs",
      cid: CID,
    });
  });

  it("reads the transaction ID from an Arweave gateway", () => {
    expect(detectBuildLocation(`https://arweave.net/${TX_ID}`)).toEqual({
      kind: "arweave",
      txId: TX_ID,
    });
  });

  it("reads the ENS name from an eth.limo gateway", () => {
    expect(detectBuildLocation("https://portly.eth.limo/")).toEqual({
      kind: "ens",
      name: "portly.eth",
    });
  });

  it("returns unknown for local and other hosts", () => {
    expect(detectBuildLocation("http://localhost:5173/")).toEqual({
      kind: "unknown",
    });
    expect(detectBuildLocation("https://example.com/ipfs/not-a-cid")).toEqual({
      kind: "unknown",
    });
  });
});

describe("mirrorsFor", () => {
  it("lists other gateways for the same CID", () => {
    const urls = mirrorsFor({ kind: "ipfs", cid: CID }).map(
      (mirror) => mirror.url,
    );

    expect(urls).toContain(`https://${CID}.ipfs.w3s.link`);
    expect(urls).toContain("https://portly.eth.limo");
  });

  it("falls back to the ENS address when the build location is unknown", () => {
    expect(mirrorsFor({ kind: "unknown" })).toEqual([
      { label: "portly.eth.limo", url: "https://portly.eth.limo" },
    ]);
  });
});
