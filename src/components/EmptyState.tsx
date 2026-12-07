import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  hint: string;
  children?: ReactNode;
  /** For popovers and dialogs: less padding, smaller type, an h3. */
  isCompact?: boolean;
}

export function EmptyState({
  Icon,
  title,
  hint,
  children,
  isCompact = false,
}: EmptyStateProps) {
  const Heading = isCompact ? "h3" : "h2";
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border text-center",
        isCompact ? "gap-1.5 px-4 py-6" : "min-h-80 gap-3 px-6 py-16",
      )}
    >
      <DotPattern
        className={cn(
          "text-muted-foreground/40",
          isCompact
            ? "[mask-image:radial-gradient(120px_circle_at_center,white,transparent)]"
            : "[mask-image:radial-gradient(260px_circle_at_center,white,transparent)]",
        )}
      />
      <Icon
        className={cn(
          "relative text-muted-foreground",
          isCompact ? "mb-1 size-5" : "size-8",
        )}
        aria-hidden="true"
      />
      <Heading
        className={cn(
          "relative font-semibold",
          isCompact ? "text-sm" : "text-xl",
        )}
      >
        {title}
      </Heading>
      <p
        className={cn(
          "relative max-w-sm text-muted-foreground",
          isCompact ? "text-xs" : "text-sm",
        )}
      >
        {hint}
      </p>
      {children ? (
        <div className="relative mt-2 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}
