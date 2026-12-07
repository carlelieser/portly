import { CircleCheck, CircleX, Loader2 } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Link } from "react-router";

import { ErrorState } from "@/components/ErrorState";
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/components/ui/confetti";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { RelayOutcome } from "@/features/publish/relay-publisher";
import { portPath } from "@/features/reports/paths";

import type { PublishState } from "./use-publish-report";

function MiningProgress({
  attempts,
  expectedAttempts,
  onCancel,
}: {
  attempts: number;
  expectedAttempts: number;
  onCancel: () => void;
}) {
  const percent = Math.min(99, Math.round((attempts / expectedAttempts) * 100));
  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      <AnimatedCircularProgressBar
        value={percent}
        gaugePrimaryColor="var(--primary)"
        gaugeSecondaryColor="var(--muted)"
      />
      <div>
        <p className="font-medium">Securing your report…</p>
        <p className="text-sm text-muted-foreground">
          A short proof-of-work keeps spam off the relays.
        </p>
      </div>
      <Button variant="outline" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}

function OutcomeIcon({ outcome }: { outcome: RelayOutcome }) {
  if (outcome.status === "pending")
    return <Loader2 className="size-4 animate-spin" aria-label="Waiting" />;
  if (outcome.status === "accepted")
    return (
      <CircleCheck
        className="size-4 text-status-complete"
        aria-label="Accepted"
      />
    );
  return (
    <Tooltip>
      <TooltipTrigger aria-label={`Rejected: ${outcome.message}`}>
        <CircleX className="size-4 text-destructive" />
      </TooltipTrigger>
      <TooltipContent>{outcome.message}</TooltipContent>
    </Tooltip>
  );
}

function RelayOutcomes({ outcomes }: { outcomes: RelayOutcome[] }) {
  return (
    <ul className="divide-y rounded-xl border" aria-label="Relays">
      {outcomes.map((outcome) => (
        <li
          key={outcome.url}
          className="flex items-center justify-between gap-3 px-4 py-2.5"
        >
          <span className="truncate font-mono text-sm">{outcome.url}</span>
          <OutcomeIcon outcome={outcome} />
        </li>
      ))}
    </ul>
  );
}

function acceptedCount(outcomes: RelayOutcome[]): number {
  return outcomes.filter((outcome) => outcome.status === "accepted").length;
}

function Published({
  portId,
  onReset,
}: {
  portId: string;
  onReset: () => void;
}) {
  const isReducedMotion = useReducedMotion();
  return (
    <div className="relative space-y-3">
      {isReducedMotion ? null : (
        <Confetti className="pointer-events-none absolute inset-0 size-full" />
      )}
      <h2 className="text-xl font-semibold">Report published</h2>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to={portPath(portId)}>View port</Link>
        </Button>
        <Button variant="outline" onClick={onReset}>
          Submit another
        </Button>
      </div>
    </div>
  );
}

interface NotPublishedProps {
  outcomes: RelayOutcome[];
  onRetry: () => void;
  onReset: () => void;
}

function NotPublished({ outcomes, onRetry, onReset }: NotPublishedProps) {
  const accepted = acceptedCount(outcomes);
  return (
    <ErrorState
      title={`Only ${accepted} ${accepted === 1 ? "relay" : "relays"} accepted the report`}
      description="At least two relays need a copy so the report stays available. Retrying sends the same signed report."
    >
      <Button variant="outline" onClick={onRetry}>
        Retry
      </Button>
      <Button variant="ghost" onClick={onReset}>
        Back to form
      </Button>
    </ErrorState>
  );
}

type ProgressState = Exclude<PublishState, { phase: "editing" }>;

interface PublishProgressProps {
  state: ProgressState;
  onCancel: () => void;
  onRetry: () => void;
  onReset: () => void;
}

function Outcome({ state, onRetry, onReset }: PublishProgressProps) {
  if (state.phase === "published")
    return <Published portId={state.portId} onReset={onReset} />;
  if (state.phase === "failed")
    return (
      <NotPublished
        outcomes={state.outcomes}
        onRetry={onRetry}
        onReset={onReset}
      />
    );
  return <h2 className="text-xl font-semibold">Publishing…</h2>;
}

export function PublishProgress(props: PublishProgressProps) {
  const { state } = props;
  if (state.phase === "mining")
    return <MiningProgress {...state} onCancel={props.onCancel} />;
  if (state.phase === "error") {
    return (
      <ErrorState
        title="Couldn't publish your report"
        description={state.message}
      >
        <Button variant="outline" onClick={props.onReset}>
          Back to form
        </Button>
      </ErrorState>
    );
  }
  return (
    <div className="space-y-6">
      <Outcome {...props} />
      <RelayOutcomes outcomes={state.outcomes} />
    </div>
  );
}
