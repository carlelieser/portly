import type { UnsignedEvent } from "nostr-tools/pure";

import { mineEvent } from "./pow";

export interface MineRequest {
  unsigned: UnsignedEvent;
  difficulty: number;
}

export type MineMessage =
  | { type: "progress"; attempts: number }
  | { type: "done"; event: NonNullable<ReturnType<typeof mineEvent>> };

self.onmessage = (message: MessageEvent<MineRequest>) => {
  const { unsigned, difficulty } = message.data;
  const event = mineEvent(unsigned, difficulty, {
    onProgress: (attempts) =>
      self.postMessage({ type: "progress", attempts } satisfies MineMessage),
  });
  if (event) self.postMessage({ type: "done", event } satisfies MineMessage);
};
