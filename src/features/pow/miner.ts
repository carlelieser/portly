import type { UnsignedEvent } from "nostr-tools/pure";

import type { MinedEvent } from "./pow";
import type { MineMessage, MineRequest } from "./pow.worker";

export interface MineJob {
  unsigned: UnsignedEvent;
  difficulty: number;
  onProgress: (attempts: number) => void;
  signal: AbortSignal;
}

export type Miner = (job: MineJob) => Promise<MinedEvent>;

export class MiningCancelled extends Error {
  constructor() {
    super("Proof-of-work cancelled");
    this.name = "MiningCancelled";
  }
}

export const workerMiner: Miner = ({
  unsigned,
  difficulty,
  onProgress,
  signal,
}) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./pow.worker.ts", import.meta.url), {
      type: "module",
    });
    const finish = () => {
      worker.terminate();
      signal.removeEventListener("abort", cancel);
    };
    const cancel = () => {
      finish();
      reject(new MiningCancelled());
    };
    signal.addEventListener("abort", cancel);
    worker.onmessage = (message: MessageEvent<MineMessage>) => {
      if (message.data.type === "progress")
        return onProgress(message.data.attempts);
      finish();
      resolve(message.data.event);
    };
    worker.onerror = (error) => {
      finish();
      reject(new Error(`Proof-of-work worker failed: ${error.message}`));
    };
    worker.postMessage({ unsigned, difficulty } satisfies MineRequest);
  });
