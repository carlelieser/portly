import { ArrowRight } from "lucide-react";

import { RelativeTime } from "@/components/RelativeTime";
import { AuthorCard } from "@/features/curation/AuthorCard";
import { STATUS_STYLES } from "@/features/reports/status";
import { StatusBadge } from "@/features/reports/StatusBadge";

import type { HistoryEntry } from "./port-details";

function StatusChange({ entry }: { entry: HistoryEntry }) {
  if (!entry.previousStatus) return null;
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground">
      {STATUS_STYLES[entry.previousStatus].label}
      <ArrowRight className="size-3" aria-label="to" />
      {STATUS_STYLES[entry.report.status].label}
    </span>
  );
}

export function HistoryTimeline({ entries }: { entries: HistoryEntry[] }) {
  return (
    <ol className="relative space-y-6 border-l pl-6" aria-label="History">
      {entries.map((entry) => (
        <li key={entry.report.id} className="relative space-y-1.5">
          <span
            className="absolute top-1.5 -left-[29px] size-2.5 rounded-full border-2 border-background bg-primary"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center gap-2">
            <RelativeTime timestamp={entry.report.createdAt} />
            <StatusBadge status={entry.report.status} />
            <StatusChange entry={entry} />
          </div>
          <p className="text-sm">{entry.report.title}</p>
          <AuthorCard pubkey={entry.report.pubkey} />
        </li>
      ))}
    </ol>
  );
}
