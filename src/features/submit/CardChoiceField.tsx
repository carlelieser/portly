import { useId, type ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { Field, FieldError, FieldTitle } from "@/components/ui/field";

import type { ReportDraft } from "./report-draft";

type ChoiceName = "status" | "platform" | "projectType";

export interface ChoiceControl {
  labelId: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid: boolean;
}

interface CardChoiceFieldProps {
  name: ChoiceName;
  label: string;
  children: (control: ChoiceControl) => ReactNode;
}

export function CardChoiceField({
  name,
  label,
  children,
}: CardChoiceFieldProps) {
  const { control } = useFormContext<ReportDraft>();
  const labelId = useId();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} onBlur={field.onBlur}>
          <FieldTitle id={labelId}>{label}</FieldTitle>
          {children({
            labelId,
            value: field.value,
            onChange: field.onChange,
            isInvalid: fieldState.invalid,
          })}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
