import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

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

interface TextAreaFieldProps {
  name: TextName;
  label: string;
  maxLength: number;
  placeholder?: string;
}

export function TextAreaField({
  name,
  label,
  maxLength,
  placeholder,
}: TextAreaFieldProps) {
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
          <Textarea
            {...field}
            id={name}
            rows={4}
            placeholder={placeholder}
            aria-invalid={fieldState.invalid}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

export interface ChoiceOption {
  value: string;
  label: string;
}

interface ChoiceFieldProps {
  name: TextName;
  label: string;
  options: ChoiceOption[];
}

export function ChoiceField({ name, label, options }: ChoiceFieldProps) {
  const { control } = useFormContext<ReportDraft>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Select
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              id={name}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="w-full"
            >
              <SelectValue placeholder={`Choose ${label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
