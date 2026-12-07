import { Construction } from "lucide-react";

import type { PlaceholderPageSpec } from "@/app/navigation";
import { EmptyState } from "@/components/EmptyState";

export function PlaceholderPage({ spec }: { spec: PlaceholderPageSpec }) {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">{spec.title}</h1>
        <p className="text-muted-foreground">{spec.description}</p>
      </header>
      <EmptyState
        Icon={Construction}
        title="Coming soon"
        hint={`This page is built in milestone ${spec.milestone}.`}
      />
    </div>
  );
}
