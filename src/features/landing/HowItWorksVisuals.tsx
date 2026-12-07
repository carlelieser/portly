import {
  Check,
  ExternalLink,
  ListChecks,
  UserCheck,
  VolumeX,
} from "lucide-react";
import { useState } from "react";

import { Identicon } from "@/components/Identicon";
import { REPORT_CARD_CLASSES } from "@/features/reports/ReportCard";
import { ReportCardBody } from "@/features/reports/ReportCardBody";
import { shortNpub } from "@/features/reports/npub";
import { LINK_HOSTS } from "@/features/reports/schema";
import { StatusBadge } from "@/features/reports/StatusBadge";
import { cn } from "@/lib/cn";

import {
  EXAMPLE_AUTHORS,
  EXAMPLE_HISTORY,
  exampleReport,
  type ExampleAuthor,
} from "./how-it-works-example";

// Card backgrounds are illustrations: hidden from assistive tech, not focusable.
const BACKDROP =
  "pointer-events-none absolute top-4 right-6 left-6 [mask-image:linear-gradient(to_bottom,white_60%,transparent)]";

const AUTHOR_SAMPLE = (
  <span className="text-xs text-muted-foreground">Example author</span>
);

export function ReportExample() {
  const [now] = useState(() => Math.floor(Date.now() / 1000));
  return (
    <div className={BACKDROP} aria-hidden="true" inert>
      {/* The bento card is a hover group too; keep the sample title plain. */}
      <div className={cn(REPORT_CARD_CLASSES, "[&_h3]:no-underline!")}>
        <ReportCardBody report={exampleReport(now)} author={AUTHOR_SAMPLE} />
      </div>
    </div>
  );
}

export function HistoryExample() {
  return (
    <ol className={cn(BACKDROP, "space-y-2")} aria-hidden="true">
      {EXAMPLE_HISTORY.map((entry, index) => (
        <li
          key={entry.status}
          className={cn(
            "flex items-center gap-2 rounded-lg border bg-background px-3 py-1.5",
            index > 0 && "opacity-70",
          )}
        >
          <StatusBadge status={entry.status} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {entry.title}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {entry.when}
          </span>
        </li>
      ))}
    </ol>
  );
}

// Three rows fit above the card text at every width.
const SHOWN_HOSTS = LINK_HOSTS.slice(0, 3);

export function SourceExample() {
  return (
    <ul className={cn(BACKDROP, "space-y-2")} aria-hidden="true">
      {SHOWN_HOSTS.map((host) => (
        <li
          key={host}
          className="flex items-center justify-between rounded-lg border bg-background px-3 py-1.5 text-sm"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="size-3.5 text-muted-foreground" />
            {host}
          </span>
          <Check className="size-4 text-link" />
        </li>
      ))}
    </ul>
  );
}

const STANDINGS = {
  trusted: { Icon: UserCheck, label: "Trusted" },
  muted: { Icon: VolumeX, label: "Muted" },
  following: { Icon: ListChecks, label: "Following their list" },
} as const;

function StandingPill({ standing }: { standing: ExampleAuthor["standing"] }) {
  const { Icon, label } = STANDINGS[standing];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium",
        standing === "muted"
          ? "text-muted-foreground"
          : "border-primary/40 bg-primary/15 text-foreground",
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </span>
  );
}

export function TrustExample() {
  return (
    <ul className={cn(BACKDROP, "space-y-2")} aria-hidden="true">
      {EXAMPLE_AUTHORS.map((author) => (
        <li
          key={author.pubkey}
          className="flex items-center justify-between gap-3 rounded-lg border bg-background px-3 py-2"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Identicon pubkey={author.pubkey} className="size-6 shrink-0" />
            <span className="truncate font-mono text-xs text-muted-foreground">
              {shortNpub(author.pubkey)}
            </span>
          </span>
          <StandingPill standing={author.standing} />
        </li>
      ))}
    </ul>
  );
}
