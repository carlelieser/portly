import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";

import { RelativeTime } from "@/components/RelativeTime";
import { Badge } from "@/components/ui/badge";

import { AuthorChip } from "./AuthorChip";
import { platformLabel } from "./labels";
import type { Report } from "./report-event";
import { StatusBadge } from "./StatusBadge";

function linkHost(link: string): string {
  return URL.canParse(link) ? new URL(link).hostname : "source link";
}

interface ReportCardBodyProps {
  report: Report;
  author?: ReactNode;
}

export function ReportCardBody({ report, author }: ReportCardBodyProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="leading-tight font-semibold group-hover:underline">
          {report.game}
        </h3>
        <StatusBadge status={report.status} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Badge variant="secondary">{platformLabel(report)}</Badge>
        <span className="truncate">{report.project}</span>
      </div>
      <p className="line-clamp-2 text-sm">{report.title}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        {author ?? <AuthorChip pubkey={report.pubkey} />}
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ExternalLink className="size-3" aria-hidden="true" />
            {linkHost(report.link)}
          </span>
          <RelativeTime timestamp={report.createdAt} />
        </span>
      </div>
    </>
  );
}
