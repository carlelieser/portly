import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { platformLabel, PROJECT_TYPE_LABELS } from "@/features/reports/labels";
import { StatusBadge } from "@/features/reports/StatusBadge";

import { AuthorStack } from "./AuthorStack";
import type { PortDetails } from "./port-details";

function PortBreadcrumb({ details }: { details: PortDetails }) {
  const { current } = details;
  const gameSearch = new URLSearchParams({ q: current.game }).toString();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/reports">Reports</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to={`/reports?${gameSearch}`}>{current.game}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{platformLabel(current)}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function Agreement({ details }: { details: PortDetails }) {
  const total = details.authorReports.length;
  return (
    <span className="flex items-center gap-2 text-sm text-muted-foreground">
      {total === 1
        ? "1 author"
        : `${details.agreeingAuthors} of ${total} authors agree`}
      <AuthorStack
        pubkeys={details.authorReports.map((report) => report.pubkey)}
      />
    </span>
  );
}

export function PortHeader({ details }: { details: PortDetails }) {
  const { current } = details;
  return (
    <header className="space-y-4">
      <PortBreadcrumb details={details} />
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">{current.game}</h1>
        <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <span>{current.project}</span>
          <span aria-hidden="true">·</span>
          <Badge variant="secondary">{platformLabel(current)}</Badge>
          <Badge variant="secondary">
            {PROJECT_TYPE_LABELS[current.projectType]}
          </Badge>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <StatusBadge status={current.status} size="lg" />
        <Agreement details={details} />
      </div>
    </header>
  );
}
