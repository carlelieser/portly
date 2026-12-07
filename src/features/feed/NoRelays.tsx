import { Link } from "react-router";

import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/button";

export function NoRelays() {
  return (
    <ErrorState
      title="Couldn't reach any relay"
      description="Check your connection or try other relays in Settings."
    >
      <Button variant="outline" onClick={() => window.location.reload()}>
        Retry
      </Button>
      <Button variant="outline" asChild>
        <Link to="/settings?tab=relays">Relay settings</Link>
      </Button>
    </ErrorState>
  );
}
