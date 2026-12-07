import { getPow } from "nostr-tools/nip13";
import { generateSecretKey, getPublicKey } from "nostr-tools/pure";
import { describe, expect, it, vi } from "vitest";

import {
  expectedAttempts,
  mineEvent,
  proofOfWork,
  PROGRESS_INTERVAL,
} from "./pow";
import { NEW_AUTHOR_REPORT_COUNT, requiredBits } from "./pow-policy";

const unsigned = {
  kind: 30078,
  created_at: 1_765_000_000,
  tags: [["t", "portly"]],
  content: "{}",
  pubkey: getPublicKey(generateSecretKey()),
};

describe("mineEvent", () => {
  it("finds an id with the requested leading zero bits and commits the target", () => {
    const mined = mineEvent(unsigned, 10)!;

    expect(getPow(mined.id)).toBeGreaterThanOrEqual(10);
    expect(mined.tags).toContainEqual(["nonce", expect.any(String), "10"]);
    expect(mined.created_at).toBe(unsigned.created_at);
  });

  it("reports progress and stops when asked", () => {
    const onProgress = vi.fn();

    const mined = mineEvent(unsigned, 30, {
      onProgress,
      shouldStop: () => onProgress.mock.calls.length >= 2,
    });

    expect(mined).toBeNull();
    expect(onProgress).toHaveBeenLastCalledWith(2 * PROGRESS_INTERVAL);
  });

  it("replaces an existing nonce tag", () => {
    const mined = mineEvent({ ...unsigned, tags: [["nonce", "5", "1"]] }, 4)!;

    expect(mined.tags.filter((tag) => tag[0] === "nonce")).toHaveLength(1);
  });
});

describe("proofOfWork", () => {
  it("credits at most the committed target", () => {
    const mined = mineEvent(unsigned, 8)!;
    const lowered = {
      ...mined,
      tags: mined.tags.map((tag) =>
        tag[0] === "nonce" ? [tag[0], tag[1]!, "2"] : tag,
      ),
    };

    expect(proofOfWork(mined)).toBe(8);
    expect(proofOfWork(lowered)).toBe(2);
  });

  it("is zero without a nonce tag", () => {
    expect(proofOfWork({ id: "0000ff", tags: [] })).toBe(0);
  });
});

describe("requiredBits", () => {
  const policy = { bits: 16, newAuthorBits: 20 };

  it("asks new authors for more work", () => {
    expect(requiredBits(0, policy)).toBe(20);
    expect(requiredBits(NEW_AUTHOR_REPORT_COUNT - 1, policy)).toBe(20);
    expect(requiredBits(NEW_AUTHOR_REPORT_COUNT, policy)).toBe(16);
  });

  it("estimates attempts from difficulty", () => {
    expect(expectedAttempts(16)).toBe(65_536);
  });
});
