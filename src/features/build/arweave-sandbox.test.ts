import { describe, expect, it } from "vitest";

import { arweaveSandbox } from "./arweave-sandbox";

describe("arweaveSandbox", () => {
  it("derives the subdomain ar.io gateways redirect a transaction to", () => {
    // Observed on turbo-gateway.com for a real Portly upload.
    expect(arweaveSandbox("k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4")).toBe(
      "spfz5emgukdd7l2wjfgzi4nef6bzxjvpqh5cidioxdxhuuzv5hpa",
    );
  });
});
