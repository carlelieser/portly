import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MarkdownEditor } from "@/features/markdown/MarkdownEditor";

import type { ReportDraft } from "./report-draft";

type TextName = {
  [Key in keyof ReportDraft]: ReportDraft[Key] extends string ? Key : never;
}[keyof ReportDraft];

interface TextFieldProps {
  name: TextName;
  label: string;
  placeholder?: string;
  description?: (value: string) => ReactNode;
}

export function TextField({
  name,
  label,
  placeholder,
  description,
}: TextFieldProps) {
  const { control } = useFormContext<ReportDraft>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            {...field}
            id={name}
            placeholder={placeholder}
            aria-invalid={fieldState.invalid}
          />
          {description && !fieldState.invalid ? (
            <FieldDescription>{description(field.value)}</FieldDescription>
          ) : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

interface MarkdownFieldProps {
  name: TextName;
  label: string;
  maxLength: number;
  placeholder: string;
}

export function MarkdownField({
  name,
  label,
  maxLength,
  placeholder,
}: MarkdownFieldProps) {
  const { control } = useFormContext<ReportDraft>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <div className="flex items-baseline justify-between gap-2">
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {field.value.length}/{maxLength}
            </span>
          </div>
          <MarkdownEditor
            id={name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            isInvalid={fieldState.invalid}
            placeholder={placeholder}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
