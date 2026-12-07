import { Check, ShieldAlert } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

import {
  PLATFORM_OPTIONS,
  PROJECT_TYPE_OPTIONS,
  STATUS_OPTIONS,
} from "./field-options";
import { ChoiceField, TextAreaField, TextField } from "./form-fields";
import { GameCombobox } from "./GameCombobox";
import type { ReportDraft } from "./report-draft";
import { SigningAs } from "./SigningAs";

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
        <ChoiceField
          name="platform"
          label="Platform"
          options={PLATFORM_OPTIONS}
        />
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
        <ChoiceField
          name="projectType"
          label="Project type"
          options={PROJECT_TYPE_OPTIONS}
        />
      </FieldGroup>
    </FieldSet>
  );
}

function StatusSection() {
  return (
    <FieldSet>
      <FieldLegend>Status</FieldLegend>
      <FieldGroup>
        <ChoiceField name="status" label="Status" options={STATUS_OPTIONS} />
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
        <TextAreaField
          name="issues"
          label="Known issues"
          maxLength={LIMITS.issues}
        />
        <TextAreaField name="notes" label="Notes" maxLength={LIMITS.notes} />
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
      <StatusSection />
      <DetailsSection />
      <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <SigningAs />
        <Button type="submit" disabled={!formState.isValid}>
          Publish
        </Button>
      </div>
    </form>
  );
}
