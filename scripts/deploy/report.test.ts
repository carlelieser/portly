import { describe, expect, it } from "vitest";

import { formatSummary, hasFailures } from "./report.ts";

const CID = "bafybeicq4rxrpr3zfessyouizjaynfxdondw6o4zih5oui2wjxdnzetaam";
const TX = "a".repeat(43);

describe("formatSummary", () => {
  it("lists the CID, steps, every gateway once, and the ENS value", () => {
    const text = formatSummary({
      cid: CID,
      ensName: "portlyapp.eth",
      arweaveTxId: TX,
      steps: [
        { name: "Kubo node", status: "done", detail: "imported and pinned" },
        { name: "Arweave", status: "failed", detail: "no credits" },
      ],
    });

    expect(text).toContain(`CID         ${CID}`);
    expect(text).toContain("✓ Kubo node: imported and pinned");
    expect(text).toContain("✗ Arweave: no credits");
    expect(text).toContain(`https://${CID}.ipfs.dweb.link`);
    expect(text).toContain(`https://arweave.net/${TX}`);
    expect(text.match(/portlyapp\.eth\.limo/g)).toHaveLength(1);
    expect(text).toContain(`ENS app (Content Hash): ipfs://${CID}`);
    expect(text).toContain("Resolver contract (raw): 0xe30101701220");
    expect(text).toContain("https://app.ens.domains/portlyapp.eth?tab=records");
  });

  it("says when nothing was published", () => {
    const text = formatSummary({
      cid: CID,
      ensName: "portlyapp.eth",
      steps: [],
    });

    expect(text).toContain("(dry run: nothing published)");
    expect(text).toContain("Arweave tx  (not uploaded)");
  });
});

describe("hasFailures", () => {
  it("is true only when a step failed", () => {
    expect(hasFailures([{ name: "a", status: "skipped", detail: "" }])).toBe(
      false,
    );
    expect(hasFailures([{ name: "a", status: "failed", detail: "" }])).toBe(
      true,
    );
  });
});
