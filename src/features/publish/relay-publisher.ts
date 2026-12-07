import type { NostrEvent } from "nostr-tools/pure";

export type RelayOutcome =
  | { url: string; status: "pending" }
  | { url: string; status: "accepted" }
  | { url: string; status: "rejected"; message: string };

export interface PublishTransport {
  publish(relays: string[], event: NostrEvent): Promise<string>[];
}

export interface RelayTarget {
  relays: string[];
  transport: PublishTransport;
}

const MIN_ACCEPTANCES = 2;

export function isPublished(outcomes: RelayOutcome[]): boolean {
  const accepted = outcomes.filter((outcome) => outcome.status === "accepted");
  return accepted.length >= Math.min(MIN_ACCEPTANCES, outcomes.length);
}

function rejectionMessage(reason: unknown): string {
  const message = reason instanceof Error ? reason.message : String(reason);
  return message || "Rejected without a reason";
}

export async function publishToRelays(
  event: NostrEvent,
  { relays, transport }: RelayTarget,
  onOutcome: (outcome: RelayOutcome) => void,
): Promise<RelayOutcome[]> {
  const attempts = transport.publish(relays, event);
  return Promise.all(
    relays.map(async (url, i): Promise<RelayOutcome> => {
      const outcome: RelayOutcome = await attempts[i]!.then(
        () => ({ url, status: "accepted" }),
        (reason: unknown) => ({
          url,
          status: "rejected",
          message: rejectionMessage(reason),
        }),
      );
      onOutcome(outcome);
      return outcome;
    }),
  );
}
