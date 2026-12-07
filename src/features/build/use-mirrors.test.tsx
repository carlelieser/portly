import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
} from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import { FeedContext } from "@/features/feed/feed-context";
import { fakeFeedStore } from "@/features/feed/testing/fake-relays";

import { buildReleaseEvent } from "./release-event";
import { useArweaveTwin } from "./use-mirrors";

const TX = "k8uekYaihj-vVklNlHGkL4Obpq-B-iQNDrjuelM16d4";
const releaseKey = generateSecretKey();
const RELEASE = getPublicKey(releaseKey);

function setup(cid: string, pubkey: string | null = RELEASE) {
  const { store, transport } = fakeFeedStore();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <FeedContext.Provider value={store}>{children}</FeedContext.Provider>
  );
  const hook = renderHook(() => useArweaveTwin(cid, pubkey), { wrapper });
  return { hook, transport };
}

describe("useArweaveTwin", () => {
  it("finds the Arweave copy the release key announced", async () => {
    const { hook, transport } = setup("bafyfound");

    await act(async () => {
      transport.answerQuery([
        finalizeEvent(buildReleaseEvent("bafyfound", TX), releaseKey),
      ]);
    });

    await waitFor(() => expect(hook.result.current).toBe(TX));
  });

  it("stays empty when relays have no announcement", async () => {
    const { hook, transport } = setup("bafymissing");

    await act(async () => transport.answerQuery([]));

    expect(hook.result.current).toBeNull();
  });

  it("doesn't ask relays without a release key", () => {
    const { transport } = setup("bafynokey", null);

    expect(transport.queries).toHaveLength(0);
  });
});
