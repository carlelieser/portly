import { ExternalLink } from "lucide-react";
import { Link } from "react-router";

import { RelativeTime } from "@/components/RelativeTime";
import { Badge } from "@/components/ui/badge";
import type { PortSummary } from "@/features/feed/report-index";

import { AuthorChip } from "./AuthorChip";
import { platformLabel } from "./labels";
import { portPath } from "./paths";
import { StatusBadge } from "./StatusBadge";

function linkHost(link: string): string {
  return new URL(link).hostname;
}

export function ReportCard({ port }: { port: PortSummary }) {
  const { latest } = port;
  return (
    <Link
      to={portPath(port.portId)}
      className="group flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      data-testid="report-card"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="leading-tight font-semibold group-hover:underline">
          {latest.game}
        </h3>
        <StatusBadge status={latest.status} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Badge variant="secondary">{platformLabel(latest)}</Badge>
        <span className="truncate">{latest.project}</span>
      </div>
      <p className="line-clamp-2 text-sm">{latest.title}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <AuthorChip pubkey={latest.pubkey} />
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ExternalLink className="size-3" aria-hidden="true" />
            {linkHost(latest.link)}
          </span>
          <RelativeTime timestamp={latest.createdAt} />
        </span>
      </div>
    </Link>
  );
}
