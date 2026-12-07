import { Eye } from "lucide-react";
import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSearchParams } from "react-router";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useFeed } from "@/features/feed/feed-context";
import { workerMiner, type Miner } from "@/features/pow/miner";
import { PublishProgress } from "@/features/submit/PublishProgress";
import {
  draftFromParams,
  draftResolver,
  knownGames,
  type ReportDraft,
} from "@/features/submit/report-draft";
import { ReportForm } from "@/features/submit/ReportForm";
import { ReportPreview } from "@/features/submit/ReportPreview";
import { UnsavedChangesDialog } from "@/features/submit/UnsavedChangesDialog";
import { usePublishReport } from "@/features/submit/use-publish-report";
import type { ReportInput } from "@/features/reports/schema";
import { usePageMeta } from "@/features/seo/use-page-meta";

function MobilePreview() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <Eye /> Preview
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Preview</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-4">
          <ReportPreview />
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface SubmitPageProps {
  miner?: Miner;
}

export function SubmitPage(props: SubmitPageProps) {
  usePageMeta({
    title: "Submit a report",
    description:
      "Report a community port's status, what changed, and what still breaks. No account needed.",
  });
  const [searchParams] = useSearchParams();
  return <SubmitForm key={searchParams.toString()} {...props} />;
}

function SubmitForm({ miner = workerMiner }: SubmitPageProps) {
  const [searchParams] = useSearchParams();
  const { reports } = useFeed();
  const games = useMemo(() => knownGames(reports), [reports]);
  const form = useForm<ReportDraft, unknown, ReportInput>({
    defaultValues: draftFromParams(searchParams),
    resolver: draftResolver,
    mode: "onTouched",
  });
  const flow = usePublishReport(miner);
  const isEditing = flow.state.phase === "editing";
  const isPublished = flow.state.phase === "published";
  const startOver = () => {
    if (isPublished) form.reset(draftFromParams(new URLSearchParams()));
    flow.reset();
  };

  return (
    <FormProvider {...form}>
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-semibold">Submit a report</h1>
            {isEditing ? <MobilePreview /> : null}
          </header>
          {flow.state.phase === "editing" ? (
            <ReportForm
              games={games}
              onSubmit={form.handleSubmit((input) => flow.publish(input))}
            />
          ) : (
            <PublishProgress
              state={flow.state}
              onCancel={flow.cancel}
              onRetry={flow.retry}
              onReset={startOver}
            />
          )}
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <ReportPreview />
          </div>
        </aside>
      </div>
      <UnsavedChangesDialog
        hasChanges={form.formState.isDirty && !isPublished}
      />
    </FormProvider>
  );
}
