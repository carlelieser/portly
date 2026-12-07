import { FileQuestion } from "lucide-react";
import { Link } from "react-router";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/features/seo/use-page-meta";

export function NotFoundPage() {
  usePageMeta({ title: "Page not found" });
  return (
    <EmptyState
      Icon={FileQuestion}
      title="Page not found"
      hint="This page doesn't exist on this build of Portly."
    >
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
      <Button variant="outline" asChild>
        <Link to="/reports">Browse reports</Link>
      </Button>
    </EmptyState>
  );
}
