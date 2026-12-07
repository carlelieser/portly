import type { NostrEvent } from "nostr-tools/pure";
import { useCallback, useEffect, useRef, useState } from "react";

import { useFeedStore } from "@/features/feed/feed-context";
import { useIdentityService } from "@/features/identity/identity-context";
import { MiningCancelled, type Miner } from "@/features/pow/miner";
import { expectedAttempts } from "@/features/pow/pow";
import {
  isPublished,
  type RelayOutcome,
} from "@/features/publish/relay-publisher";
import { portIdFor } from "@/features/reports/port-id";
import type { ReportInput } from "@/features/reports/schema";

import { signReport } from "./sign-report";

export type PublishState =
  | { phase: "editing" }
  | { phase: "mining"; attempts: number; expectedAttempts: number }
  | { phase: "publishing"; outcomes: RelayOutcome[] }
  | { phase: "published"; portId: string; outcomes: RelayOutcome[] }
  | {
      phase: "failed";
      portId: string;
      outcomes: RelayOutcome[];
      event: NostrEvent;
    }
  | { phase: "error"; message: string };

const EDITING: PublishState = { phase: "editing" };

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function useRelaySender(setState: (state: PublishState) => void) {
  const store = useFeedStore();
  return useCallback(
    async (event: NostrEvent, portId: string) => {
      let outcomes: RelayOutcome[] = store
        .getSnapshot()
        .relays.map(({ url }) => ({ url, status: "pending" }));
      setState({ phase: "publishing", outcomes });
      const results = await store.publish(event, (outcome) => {
        outcomes = outcomes.map((current) =>
          current.url === outcome.url ? outcome : current,
        );
        setState({ phase: "publishing", outcomes });
      });
      setState(
        isPublished(results)
          ? { phase: "published", portId, outcomes: results }
          : { phase: "failed", portId, outcomes: results, event },
      );
    },
    [store, setState],
  );
}

export function usePublishReport(miner: Miner) {
  const store = useFeedStore();
  const identity = useIdentityService();
  const [state, setState] = useState<PublishState>(EDITING);
  const controller = useRef<AbortController | null>(null);
  const send = useRelaySender(setState);
  useEffect(() => () => controller.current?.abort(), []);

  const publish = async (input: ReportInput) => {
    controller.current = new AbortController();
    const onProgress = (attempts: number, difficulty: number) =>
      setState({
        phase: "mining",
        attempts,
        expectedAttempts: expectedAttempts(difficulty),
      });
    try {
      const event = await signReport(
        input,
        { store, identity, miner },
        { signal: controller.current.signal, onProgress },
      );
      await send(event, portIdFor(input));
    } catch (error) {
      setState(
        error instanceof MiningCancelled
          ? EDITING
          : { phase: "error", message: describe(error) },
      );
    }
  };

  const retry = () => {
    if (state.phase === "failed") void send(state.event, state.portId);
  };

  return {
    state,
    publish,
    retry,
    cancel: () => controller.current?.abort(),
    reset: () => setState(EDITING),
  };
}
