import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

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
  /**
   * Makes the whole card a link. The title's link stretches over the card,
   * so buttons inside it, like copying the author's key, stay clickable.
   */
  href?: string;
}

function CardTitle({ game, href }: { game: string; href?: string }) {
  if (!href) return game;
  return (
    <Link
      to={href}
      className="outline-none after:absolute after:inset-0 after:rounded-xl"
    >
      {game}
    </Link>
  );
}

export function ReportCardBody({ report, author, href }: ReportCardBodyProps) {
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <h3 className="leading-tight font-semibold group-hover:underline">
          <CardTitle game={report.game} href={href} />
        </h3>
        <StatusBadge status={report.status} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Badge variant="secondary">{platformLabel(report)}</Badge>
        <span className="truncate">{report.project}</span>
      </div>
      <p className="line-clamp-2 text-sm">{report.title}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        {author ?? <AuthorChip pubkey={report.pubkey} className="shrink-0" />}
        {/* The source host gives way first when the footer runs short. */}
        <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
          <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{linkHost(report.link)}</span>
          </span>
          <RelativeTime timestamp={report.createdAt} />
        </span>
      </div>
    </>
  );
}
