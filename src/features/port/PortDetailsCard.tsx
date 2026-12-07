import { Check, Copy, ExternalLink, PenLine } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { RelativeTime } from "@/components/RelativeTime";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PROJECT_TYPE_LABELS } from "@/features/reports/labels";
import { submitPathFor } from "@/features/reports/paths";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { formatTimestamp } from "@/lib/relative-time";

import type { PortDetails } from "./port-details";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

function SourceLink({ link }: { link: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="font-mono text-xs">{new URL(link).hostname}</span>
      <Button variant="outline" size="sm" asChild>
        <a href={link} target="_blank" rel="noopener noreferrer">
          Open <ExternalLink />
        </a>
      </Button>
    </span>
  );
}

function PortIdValue({ portId }: { portId: string }) {
  return (
    <div className="space-y-1 text-sm">
      <p className="text-muted-foreground">Port ID</p>
      <div className="flex items-start gap-1">
        <code className="font-mono text-xs break-all">{portId}</code>
        <Button
          variant="ghost"
          size="icon"
          className="size-6 shrink-0"
          aria-label="Copy port ID"
          onClick={() => void copyToClipboard("Port ID", portId)}
        >
          <Copy className="size-3" />
        </Button>
      </div>
    </div>
  );
}

export function PortDetailsCard({ details }: { details: PortDetails }) {
  const { current } = details;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="divide-y">
          <Row label="Source">
            <SourceLink link={current.link} />
          </Row>
          <Row label="Type">{PROJECT_TYPE_LABELS[current.projectType]}</Row>
          <Row label="Needs original files">
            <Check className="ml-auto size-4" aria-label="Yes" />
          </Row>
          <Row label="First seen">{formatTimestamp(details.firstSeen)}</Row>
          <Row label="Last update">
            <RelativeTime timestamp={current.createdAt} />
          </Row>
        </dl>
        <PortIdValue portId={details.portId} />
        <Button className="w-full" asChild>
          <Link to={submitPathFor(current)}>
            <PenLine /> Update this port
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
