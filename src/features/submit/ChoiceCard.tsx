import { CircleCheck } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useId, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export const CHOICE_CARD_CLASSES =
  "relative flex rounded-lg border bg-card text-left text-sm text-card-foreground transition-colors outline-none hover:bg-accent/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

const CHECKED_CLASSES =
  "data-[state=checked]:border-foreground/50 data-[state=checked]:bg-accent";

interface ChoiceCardGroupProps {
  labelledBy: string;
  value: string;
  onValueChange: (value: string) => void;
  isInvalid?: boolean;
  className?: string;
  children: ReactNode;
}

export function ChoiceCardGroup({
  labelledBy,
  value,
  onValueChange,
  isInvalid,
  className,
  children,
}: ChoiceCardGroupProps) {
  return (
    <RadioGroupPrimitive.Root
      aria-labelledby={labelledBy}
      aria-invalid={isInvalid || undefined}
      value={value}
      onValueChange={onValueChange}
      className={cn("grid gap-2", className)}
    >
      {children}
    </RadioGroupPrimitive.Root>
  );
}

interface ChoiceCardProps {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** A radio rendered as a card: title names it, description describes it. */
export function ChoiceCard({
  value,
  title,
  description,
  icon,
  className,
}: ChoiceCardProps) {
  const id = useId();
  // Title-only cards center their row; described cards align to the title.
  const hasDescription = Boolean(description);
  return (
    <RadioGroupPrimitive.Item
      value={value}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cn(
        CHOICE_CARD_CLASSES,
        CHECKED_CLASSES,
        "gap-2.5 p-3",
        hasDescription ? "items-start" : "items-center",
        className,
      )}
    >
      {icon ? (
        <span
          className={cn(
            "flex shrink-0 [&_svg]:size-4",
            hasDescription && "mt-0.5",
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5 pr-5">
        <span id={`${id}-title`} className="font-medium">
          {title}
        </span>
        {description ? (
          <span
            id={`${id}-description`}
            className="text-xs text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
      </span>
      <RadioGroupPrimitive.Indicator
        className={cn(
          "absolute right-2.5 flex",
          hasDescription ? "top-2.5" : "top-1/2 -translate-y-1/2",
        )}
      >
        <CircleCheck className="size-4" aria-hidden="true" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}
