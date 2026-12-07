import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { CID } from "multiformats/cid";
import { afterEach, describe, expect, it } from "vitest";

import { packSite } from "./pack.ts";

const roots: string[] = [];

async function siteWith(files: Record<string, string>): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "portly-pack-"));
  roots.push(root);
  for (const [name, body] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await writeFile(path.join(root, name), body);
  }
  return root;
}

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true })),
  );
});

describe("packSite", () => {
  it("gives the same CID for the same files, whatever order they were written in", async () => {
    const first = await siteWith({
      "index.html": "<p>hi</p>",
      "assets/app.js": "1",
    });
    const second = await siteWith({
      "assets/app.js": "1",
      "index.html": "<p>hi</p>",
    });

    const [a, b] = await Promise.all([packSite(first), packSite(second)]);

    expect(a.cid).toBe(b.cid);
    expect(a.cid).toMatch(/^bafy/);
  });

  it("changes the CID when any file changes", async () => {
    const before = await siteWith({
      "index.html": "<p>hi</p>",
      "assets/app.js": "1",
    });
    const after = await siteWith({
      "index.html": "<p>hi</p>",
      "assets/app.js": "2",
    });

    const [a, b] = await Promise.all([packSite(before), packSite(after)]);

    expect(a.cid).not.toBe(b.cid);
  });

  it("writes a CAR file that names the root CID", async () => {
    const root = await siteWith({ "index.html": "<p>hi</p>" });

    const { cid, car } = await packSite(root);

    expect(car.byteLength).toBeGreaterThan(0);
    // The CAR header stores the root CID as raw bytes.
    const rootBytes = CID.parse(cid).bytes;
    expect(Buffer.from(car).includes(Buffer.from(rootBytes))).toBe(true);
  });

  it("refuses an empty directory", async () => {
    const root = await siteWith({});

    await expect(packSite(root)).rejects.toThrow("No files to pack");
  });
});
