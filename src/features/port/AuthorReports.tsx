import { BadgeCheck, MoreHorizontal } from "lucide-react";

import { RelativeTime } from "@/components/RelativeTime";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { standing, type AuthorStanding } from "@/features/curation/curation";
import { useCuration } from "@/features/curation/use-curation";
import { useCurationActions } from "@/features/curation/use-curation-actions";
import { AuthorCard } from "@/features/curation/AuthorCard";
import type { Report } from "@/features/reports/report-event";
import { StatusBadge } from "@/features/reports/StatusBadge";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

interface ReportActionsProps {
  report: Report;
  authorStanding: AuthorStanding;
}

function ReportActions({ report, authorStanding }: ReportActionsProps) {
  const { setAuthorStanding } = useCurationActions();
  const set = (next: AuthorStanding) => setAuthorStanding(report.pubkey, next);
  const isTrusted = authorStanding === "trusted";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Report actions"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onSelect={() => set(isTrusted ? "neutral" : "trusted")}
        >
          {isTrusted ? "Stop trusting author" : "Trust author"}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => set("muted")}>
          Mute author
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void copyToClipboard("Event ID", report.id)}
        >
          Copy event ID
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AuthorReports({ reports }: { reports: Report[] }) {
  const curation = useCuration();
  return (
    <ul className="space-y-3" aria-label="Reports by author">
      {reports.map((report) => {
        const authorStanding = standing(curation, report.pubkey);
        return (
          <li key={report.id} className="space-y-2 rounded-xl border p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium">{report.title}</p>
              <ReportActions report={report} authorStanding={authorStanding} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={report.status} />
              <AuthorCard pubkey={report.pubkey} />
              {authorStanding === "trusted" ? (
                <Badge variant="secondary">
                  <BadgeCheck /> Trusted
                </Badge>
              ) : null}
              <RelativeTime timestamp={report.createdAt} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
