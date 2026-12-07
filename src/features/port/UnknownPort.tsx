import { SearchX } from "lucide-react";
import { Link } from "react-router";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { submitPathFor } from "@/features/reports/paths";
import { portIdentityFromId } from "@/features/reports/port-id";

export function UnknownPort({ portId }: { portId: string }) {
  const identity = portIdentityFromId(portId);
  return (
    <EmptyState
      Icon={SearchX}
      title="No reports for this port"
      hint="Nobody has reported on it yet, or your relays don't have it."
    >
      <Button asChild>
        <Link to={identity ? submitPathFor(identity) : "/submit"}>
          Submit one
        </Link>
      </Button>
      <Button variant="outline" asChild>
        <Link to="/reports">Back to reports</Link>
      </Button>
    </EmptyState>
  );
}
