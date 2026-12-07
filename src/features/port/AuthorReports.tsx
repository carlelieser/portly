import { MoreHorizontal } from "lucide-react";

import { RelativeTime } from "@/components/RelativeTime";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AuthorChip } from "@/features/reports/AuthorChip";
import type { Report } from "@/features/reports/report-event";
import { StatusBadge } from "@/features/reports/StatusBadge";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

function ReportActions({ report }: { report: Report }) {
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
          onSelect={() => void copyToClipboard("Event ID", report.id)}
        >
          Copy event ID
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AuthorReports({ reports }: { reports: Report[] }) {
  return (
    <ul className="space-y-3" aria-label="Reports by author">
      {reports.map((report) => (
        <li key={report.id} className="space-y-2 rounded-xl border p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium">{report.title}</p>
            <ReportActions report={report} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={report.status} />
            <AuthorChip pubkey={report.pubkey} />
            <RelativeTime timestamp={report.createdAt} />
          </div>
        </li>
      ))}
    </ul>
  );
}
