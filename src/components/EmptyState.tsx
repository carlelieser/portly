import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { DotPattern } from "@/components/ui/dot-pattern";

interface EmptyStateProps {
  Icon: LucideIcon;
  title: string;
  hint: string;
  children?: ReactNode;
}

export function EmptyState({ Icon, title, hint, children }: EmptyStateProps) {
  return (
    <div className="relative flex min-h-80 flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border px-6 py-16 text-center">
      <DotPattern className="[mask-image:radial-gradient(260px_circle_at_center,white,transparent)] text-muted-foreground/40" />
      <Icon
        className="relative size-8 text-muted-foreground"
        aria-hidden="true"
      />
      <h2 className="relative text-xl font-semibold">{title}</h2>
      <p className="relative max-w-sm text-sm text-muted-foreground">{hint}</p>
      {children ? (
        <div className="relative mt-2 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}
