import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ErrorStateProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function ErrorState({ title, description, children }: ErrorStateProps) {
  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{description}</p>
        {children ? (
          <div className="mt-3 flex flex-wrap gap-2">{children}</div>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
