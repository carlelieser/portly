import { getPow } from "nostr-tools/nip13";
import { getEventHash, type UnsignedEvent } from "nostr-tools/pure";

export type MinedEvent = UnsignedEvent & { id: string };

export const PROGRESS_INTERVAL = 4096;

/** NIP-13: the committed target in the nonce tag caps the credited difficulty. */
export function proofOfWork(event: { id: string; tags: string[][] }): number {
  const nonceTag = event.tags.find((tag) => tag[0] === "nonce");
  const committed = Number(nonceTag?.[2]);
  if (!nonceTag || !Number.isInteger(committed)) return 0;
  return Math.min(committed, getPow(event.id));
}

export function expectedAttempts(difficulty: number): number {
  return 2 ** difficulty;
}

interface MineOptions {
  onProgress?: (attempts: number) => void;
  shouldStop?: () => boolean;
}

/** Mines synchronously; run it in a worker for real difficulties. Returns null when stopped. */
export function mineEvent(
  unsigned: UnsignedEvent,
  difficulty: number,
  options: MineOptions = {},
): MinedEvent | null {
  const nonceTag = ["nonce", "0", String(difficulty)];
  const event = {
    ...unsigned,
    tags: [...unsigned.tags.filter((tag) => tag[0] !== "nonce"), nonceTag],
  };
  for (let attempts = 0; ; attempts += 1) {
    nonceTag[1] = String(attempts);
    const id = getEventHash(event);
    if (getPow(id) >= difficulty)
      return { ...event, tags: event.tags.map((tag) => [...tag]), id };
    if (attempts % PROGRESS_INTERVAL === 0 && attempts > 0) {
      options.onProgress?.(attempts);
      if (options.shouldStop?.()) return null;
    }
  }
}
