import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import {
  CAREncoderStream,
  createDirectoryEncoderStream,
  type Block,
} from "ipfs-car";

export interface PackedSite {
  /** Root CID of the directory, as every IPFS node computes it. */
  cid: string;
  /** The whole directory as a CAR file whose header names `cid` as root. */
  car: Uint8Array<ArrayBuffer>;
}

async function readSite(root: string): Promise<File[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const names = entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(root, path.join(entry.parentPath, entry.name)),
    )
    .sort();
  return Promise.all(
    names.map(async (name) => {
      const bytes = await readFile(path.join(root, name));
      // Forward slashes keep the directory tree the same on every platform.
      return new File([bytes], name.split(path.sep).join("/"));
    }),
  );
}

async function readAll<T>(stream: ReadableStream<T>): Promise<T[]> {
  const items: T[] = [];
  await stream.pipeTo(
    new WritableStream({ write: (item) => void items.push(item) }),
  );
  return items;
}

function streamOf<T>(items: T[]): ReadableStream<T> {
  return new ReadableStream({
    start(controller) {
      for (const item of items) controller.enqueue(item);
      controller.close();
    },
  });
}

/** Packs a built site into a CAR file and returns its root CID. */
export async function packSite(root: string): Promise<PackedSite> {
  const files = await readSite(root);
  if (files.length === 0) throw new Error(`No files to pack in ${root}`);
  // The directory encoder emits the root block last.
  const blocks = await readAll<Block>(createDirectoryEncoderStream(files));
  const rootCid = blocks.at(-1)!.cid;
  const chunks = await readAll<Uint8Array>(
    streamOf(blocks).pipeThrough(new CAREncoderStream([rootCid])),
  );
  return { cid: rootCid.toString(), car: Buffer.concat(chunks) };
}
