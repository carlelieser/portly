import { Info } from "lucide-react";
import { useWatch } from "react-hook-form";

import { BorderBeam } from "@/components/ui/border-beam";
import { useFeed } from "@/features/feed/feed-context";
import { useIdentity } from "@/features/identity/identity-context";
import { REPORT_CARD_CLASSES } from "@/features/reports/ReportCard";
import { ReportCardBody } from "@/features/reports/ReportCardBody";

import { draftPortId, previewReport, type ReportDraft } from "./report-draft";

const UNKNOWN_AUTHOR = "0".repeat(64);

const NEW_AUTHOR = <span className="text-xs text-muted-foreground">You</span>;

function useLocalPubkey(): string | null {
  const state = useIdentity();
  if (state.status !== "ready") return null;
  return state.identity.kind === "local" ? state.identity.pubkey : null;
}

function UpdateNotice({ portId, pubkey }: { portId: string; pubkey: string }) {
  const { reports } = useFeed();
  const hasReport = reports.some(
    (report) => report.pubkey === pubkey && report.portId === portId,
  );
  if (!hasReport) return null;
  return (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      You're updating your report for this port.
    </p>
  );
}

export function ReportPreview() {
  const draft = useWatch<ReportDraft>() as ReportDraft;
  const pubkey = useLocalPubkey();
  const portId = draftPortId(draft);
  return (
    <section aria-label="Preview" className="space-y-4">
      <h2 className="hidden text-sm font-medium text-muted-foreground lg:block">
        Preview
      </h2>
      <div
        className={`relative overflow-hidden ${REPORT_CARD_CLASSES}`}
        data-testid="report-preview"
      >
        <ReportCardBody
          report={previewReport(draft, pubkey ?? UNKNOWN_AUTHOR)}
          author={pubkey ? undefined : NEW_AUTHOR}
        />
        <BorderBeam size={80} duration={8} />
      </div>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Port ID</p>
        <p className="font-mono text-xs break-all">
          {portId ?? "Fill in game, platform, and project"}
        </p>
      </div>
      {portId && pubkey ? (
        <UpdateNotice portId={portId} pubkey={pubkey} />
      ) : null}
    </section>
  );
}
