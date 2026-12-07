import { describe, expect, it, vi } from "vitest";

import { signedReport } from "@/features/feed/testing/fake-relays";

import {
  isPublished,
  publishToRelays,
  type PublishTransport,
  type RelayOutcome,
} from "./relay-publisher";

const RELAYS = [
  "wss://one.example",
  "wss://two.example",
  "wss://three.example",
];

function transportAnswering(answers: Array<string | Error>): PublishTransport {
  return {
    publish: () =>
      answers.map((answer) =>
        answer instanceof Error
          ? Promise.reject(answer)
          : Promise.resolve(answer),
      ),
  };
}

describe("publishToRelays", () => {
  it("reports each relay's answer as it arrives", async () => {
    const onOutcome = vi.fn();
    const transport = transportAnswering(["", new Error("blocked: pow"), ""]);

    const outcomes = await publishToRelays(
      signedReport(),
      { relays: RELAYS, transport },
      onOutcome,
    );

    expect(outcomes).toEqual([
      { url: RELAYS[0], status: "accepted" },
      { url: RELAYS[1], status: "rejected", message: "blocked: pow" },
      { url: RELAYS[2], status: "accepted" },
    ]);
    expect(onOutcome).toHaveBeenCalledTimes(3);
  });

  it("describes rejections that carry no reason", async () => {
    const transport: PublishTransport = { publish: () => [Promise.reject("")] };

    const [outcome] = await publishToRelays(
      signedReport(),
      { relays: [RELAYS[0]!], transport },
      () => {},
    );

    expect(outcome).toMatchObject({ message: "Rejected without a reason" });
  });
});

describe("isPublished", () => {
  const accepted: RelayOutcome = { url: "a", status: "accepted" };
  const rejected: RelayOutcome = {
    url: "b",
    status: "rejected",
    message: "no",
  };

  it("needs two relays to accept", () => {
    expect(isPublished([accepted, rejected, rejected])).toBe(false);
    expect(isPublished([accepted, accepted, rejected])).toBe(true);
  });

  it("accepts a single configured relay", () => {
    expect(isPublished([accepted])).toBe(true);
    expect(isPublished([rejected])).toBe(false);
  });
});
