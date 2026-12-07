import { describe, expect, it } from "vitest";

import {
  cidFromIpfsPath,
  detectBuildLocation,
  mirrorsFor,
} from "./build-location";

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

  it("reads the transaction ID behind an ar.io sandbox subdomain", () => {
    const tx = "k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4";
    const sandbox = "spfz5emgukdd7l2wjfgzi4nef6bzxjvpqh5cidioxdxhuuzv5hpa";

    expect(
      detectBuildLocation(
        `https://${sandbox}.turbo-gateway.com/${tx}/?#/about`,
      ),
    ).toEqual({ kind: "arweave", txId: tx });
  });

  it("treats a path that only looks like a transaction ID as a domain", () => {
    expect(detectBuildLocation(`https://portly.example/${TX_ID}/`)).toEqual({
      kind: "domain",
      name: "portly.example",
    });
  });

  it("reads the ENS name from an eth.limo gateway", () => {
    expect(detectBuildLocation("https://portlyapp.eth.limo/")).toEqual({
      kind: "ens",
      name: "portlyapp.eth",
    });
  });

  it("returns unknown for a local build", () => {
    expect(detectBuildLocation("http://localhost:5173/")).toEqual({
      kind: "unknown",
    });
    expect(detectBuildLocation("http://127.0.0.1:4173/")).toEqual({
      kind: "unknown",
    });
  });

  it("treats any other host as a domain, such as one using DNSLink", () => {
    expect(detectBuildLocation("https://example.com/ipfs/not-a-cid")).toEqual({
      kind: "domain",
      name: "example.com",
    });
  });
});

describe("cidFromIpfsPath", () => {
  it("reads the CID from a gateway's X-Ipfs-Path header", () => {
    expect(cidFromIpfsPath(`/ipfs/${CID}/index.html`)).toBe(CID);
  });

  it("ignores missing and non-IPFS paths", () => {
    expect(cidFromIpfsPath(null)).toBeNull();
    expect(cidFromIpfsPath("/ipns/portlyapp.eth/")).toBeNull();
    expect(cidFromIpfsPath("/ipfs/not-a-cid/")).toBeNull();
  });
});

describe("mirrorsFor", () => {
  it("lists other gateways for the same CID", () => {
    const urls = mirrorsFor({ kind: "ipfs", cid: CID }).map(
      (mirror) => mirror.url,
    );

    expect(urls).toContain(`https://${CID}.ipfs.w3s.link`);
    expect(urls).toContain("https://portlyapp.eth.limo");
  });

  it("falls back to the ENS address when the build location is unknown", () => {
    expect(mirrorsFor({ kind: "unknown" })).toEqual([
      { label: "portlyapp.eth.limo", url: "https://portlyapp.eth.limo" },
    ]);
  });

  it("lists IPFS gateways once a named host reports its CID", () => {
    const urls = mirrorsFor({
      kind: "domain",
      name: "portly.example",
      cid: CID,
    }).map((mirror) => mirror.url);

    expect(urls).toContain(`https://ipfs.io/ipfs/${CID}/`);
  });

  it("adds the Arweave upload of the same build once it's known", () => {
    const urls = mirrorsFor({ kind: "ipfs", cid: CID }, TX_ID).map(
      (mirror) => mirror.url,
    );

    expect(urls).toContain(`https://arweave.net/${TX_ID}`);
  });

  it("ignores an Arweave upload when the CID is unknown", () => {
    expect(mirrorsFor({ kind: "unknown" }, TX_ID)).toHaveLength(1);
  });
});
