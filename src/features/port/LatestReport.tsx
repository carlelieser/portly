import { RelativeTime } from "@/components/RelativeTime";
import { Markdown } from "@/features/markdown/Markdown";
import { AuthorChip } from "@/features/reports/AuthorChip";
import type { Report } from "@/features/reports/report-event";

function Prose({ title, text }: { title: string; text?: string }) {
  if (!text) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">{title}</h3>
      <Markdown className="text-muted-foreground">{text}</Markdown>
    </section>
  );
}

export function LatestReport({ report }: { report: Report }) {
  return (
    <article className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Latest report
        </p>
        <h2 className="text-xl font-semibold">{report.title}</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <AuthorChip pubkey={report.pubkey} />
          <span aria-hidden="true">·</span>
          <RelativeTime timestamp={report.createdAt} />
          {report.version ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{report.version}</span>
            </>
          ) : null}
        </div>
      </div>
      <Prose title="Known issues" text={report.issues} />
      <Prose title="Notes" text={report.notes} />
    </article>
  );
}
