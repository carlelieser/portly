import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const uploadFolder = vi.fn();
const authenticated = vi.fn(() => ({ uploadFolder }));
vi.mock("@ardrive/turbo-sdk", () => ({ TurboFactory: { authenticated } }));

const { PORTLY_TAGS, uploadToArweave } = await import("./arweave.ts");

async function walletFile(): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "portly-wallet-"));
  const file = path.join(dir, "wallet.json");
  await writeFile(file, JSON.stringify({ kty: "RSA", n: "x" }));
  return file;
}

beforeEach(() => vi.clearAllMocks());

describe("uploadToArweave", () => {
  it("uploads the folder with a manifest and Portly tags", async () => {
    uploadFolder.mockResolvedValue({ manifestResponse: { id: "tx123" } });

    const id = await uploadToArweave("dist", await walletFile());

    expect(id).toBe("tx123");
    expect(authenticated).toHaveBeenCalledWith({
      privateKey: { kty: "RSA", n: "x" },
    });
    expect(uploadFolder).toHaveBeenCalledWith(
      expect.objectContaining({
        folderPath: "dist",
        dataItemOpts: { tags: PORTLY_TAGS },
        manifestOptions: {
          indexFile: "index.html",
          fallbackFile: "index.html",
        },
        throwOnFailure: true,
      }),
    );
  });

  it("fails when Turbo returns no manifest", async () => {
    uploadFolder.mockResolvedValue({ manifestResponse: undefined });

    await expect(uploadToArweave("dist", await walletFile())).rejects.toThrow(
      "Turbo returned no manifest",
    );
  });
});
