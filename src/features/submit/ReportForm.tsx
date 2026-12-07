import { Check, ShieldAlert } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { LIMITS, linkProblem } from "@/features/reports/schema";

import { MarkdownField, TextField } from "./form-fields";
import { GameCombobox } from "./GameCombobox";
import { PlatformPicker } from "./PlatformPicker";
import { ProjectTypePicker } from "./ProjectTypePicker";
import type { ReportDraft } from "./report-draft";
import { SigningAs } from "./SigningAs";
import { StatusPicker } from "./StatusPicker";

function linkHostNote(value: string) {
  if (linkProblem(value.trim()) !== null)
    return "GitHub, GitLab, Codeberg, or SourceHut";
  return (
    <span className="inline-flex items-center gap-1">
      <Check className="size-3.5 text-status-complete" aria-hidden="true" />
      {new URL(value.trim()).hostname}
    </span>
  );
}

function PortSection({ games }: { games: string[] }) {
  const platform = useWatch<ReportDraft, "platform">({ name: "platform" });
  return (
    <FieldSet>
      <FieldLegend>Port</FieldLegend>
      <FieldGroup>
        <GameCombobox games={games} />
        <PlatformPicker />
        {platform === "other" ? (
          <TextField
            name="platformName"
            label="Platform name"
            placeholder="e.g. PlayStation 2"
          />
        ) : null}
        <TextField
          name="project"
          label="Project"
          placeholder="e.g. sonic-mania-decomp"
        />
        <ProjectTypePicker />
      </FieldGroup>
    </FieldSet>
  );
}

function ProgressSection() {
  return (
    <FieldSet>
      <FieldLegend>Progress</FieldLegend>
      <FieldGroup>
        <StatusPicker />
        <TextField name="title" label="Headline" placeholder="What changed?" />
        <TextField
          name="link"
          label="Source link"
          placeholder="https://github.com/…"
          description={linkHostNote}
        />
        <TextField
          name="version"
          label="Version (optional)"
          placeholder="e.g. v1.2.0"
        />
      </FieldGroup>
    </FieldSet>
  );
}

function OriginalFilesConfirmation() {
  const { control } = useFormContext<ReportDraft>();
  return (
    <Controller
      name="requiresOriginalFiles"
      control={control}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id="requiresOriginalFiles"
            checked={field.value}
            onCheckedChange={(checked) => field.onChange(checked === true)}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
          />
          <div className="space-y-1">
            <FieldLabel htmlFor="requiresOriginalFiles" className="font-normal">
              This project requires the player's own legally obtained game files
            </FieldLabel>
            <FieldError errors={[fieldState.error]} />
          </div>
        </Field>
      )}
    />
  );
}

function DetailsSection() {
  return (
    <FieldSet>
      <FieldLegend>Details</FieldLegend>
      <FieldGroup>
        <MarkdownField
          name="issues"
          label="Known issues"
          maxLength={LIMITS.issues}
          placeholder="What's broken or missing? For example: audio crackles in later levels, no controller rumble."
        />
        <MarkdownField
          name="notes"
          label="Notes"
          maxLength={LIMITS.notes}
          placeholder="Anything else players should know, like setup steps, performance tips, or credits."
        />
        <OriginalFilesConfirmation />
      </FieldGroup>
    </FieldSet>
  );
}

interface ReportFormProps {
  games: string[];
  onSubmit: () => void;
}

export function ReportForm({ games, onSubmit }: ReportFormProps) {
  const { formState } = useFormContext<ReportDraft>();
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <Alert>
        <ShieldAlert />
        <AlertDescription>
          Reports hold progress and a link to source code only — never game
          files.
        </AlertDescription>
      </Alert>
      <PortSection games={games} />
      <ProgressSection />
      <DetailsSection />
      <div className="flex flex-col gap-4">
        <SigningAs />
        <RainbowButton
          type="submit"
          className="self-end"
          disabled={!formState.isValid}
        >
          Publish
        </RainbowButton>
      </div>
    </form>
  );
}
