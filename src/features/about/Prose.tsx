import type { ReactNode } from "react";

import { BlurFade } from "@/components/ui/blur-fade";

interface ProseSectionProps {
  id?: string;
  title: string;
  children: ReactNode;
}

export function ProseSection({ id, title, children }: ProseSectionProps) {
  return (
    <BlurFade inView>
      <section
        id={id}
        className="scroll-mt-24 space-y-4"
        aria-labelledby={`${id ?? title}-heading`}
      >
        <h2 id={`${id ?? title}-heading`} className="text-2xl font-semibold">
          {title}
        </h2>
        <div className="space-y-4 text-base leading-relaxed text-muted-foreground [&_strong]:text-foreground">
          {children}
        </div>
      </section>
    </BlurFade>
  );
}
