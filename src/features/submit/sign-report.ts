import type { NostrEvent } from "nostr-tools/pure";

import type { FeedStore } from "@/features/feed/feed-store";
import type { IdentityService } from "@/features/identity/identity-service";
import type { Miner } from "@/features/pow/miner";
import { requiredBits } from "@/features/pow/pow-policy";
import { buildReportEvent } from "@/features/reports/report-event";
import type { ReportInput } from "@/features/reports/schema";

export interface SigningDependencies {
  store: FeedStore;
  identity: IdentityService;
  miner: Miner;
}

export interface SigningJob {
  signal: AbortSignal;
  onProgress: (attempts: number, difficulty: number) => void;
}

export async function signReport(
  input: ReportInput,
  { store, identity, miner }: SigningDependencies,
  { signal, onProgress }: SigningJob,
): Promise<NostrEvent> {
  const signer = identity.signer();
  const pubkey = await signer.getPublicKey();
  const knownReports = store
    .getSnapshot()
    .reports.filter((report) => report.pubkey === pubkey).length;
  const difficulty = requiredBits(knownReports);
  onProgress(0, difficulty);
  const mined = await miner({
    unsigned: { ...buildReportEvent(input), pubkey },
    difficulty,
    signal,
    onProgress: (attempts) => onProgress(attempts, difficulty),
  });
  return signer.signEvent(mined);
}
