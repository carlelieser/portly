import { Info, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isUnfiltered } from "@/features/curation/curation";
import { usePreferences } from "@/features/preferences/preferences-context";

const STORAGE_KEY = "portly:unfiltered-notice-dismissed";

export function UnfilteredNotice() {
  const [isDismissed, setIsDismissed] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "true",
  );
  const isFiltering = !isUnfiltered(usePreferences());
  if (isDismissed || isFiltering) return null;
  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setIsDismissed(true);
  };
  return (
    <Alert>
      <Info />
      <AlertDescription>
        <p>
          Unfiltered: you're seeing every valid report.{" "}
          <Link
            to="/settings?tab=curation"
            className="text-link underline-offset-4 hover:underline"
          >
            Set up filtering
          </Link>
        </p>
      </AlertDescription>
      {/* A one-line notice: center the action rather than pin it to the top. */}
      <AlertAction className="top-1/2 -translate-y-1/2">
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Dismiss notice"
          onClick={dismiss}
        >
          <X />
        </Button>
      </AlertAction>
    </Alert>
  );
}
