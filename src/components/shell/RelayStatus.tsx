import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { RelayConnection } from "@/features/feed/feed-store";
import { relayHealth, type RelayHealth } from "@/features/relays/relay-health";
import { cn } from "@/lib/cn";

const HEALTH_STYLES: Record<RelayHealth, { dot: string; summary: string }> = {
  unconfigured: {
    dot: "bg-muted-foreground",
    summary: "No relays configured.",
  },
  healthy: {
    dot: "bg-status-complete",
    summary: "Connected to enough relays.",
  },
  degraded: {
    dot: "bg-status-progress",
    summary: "Some relays are unreachable.",
  },
  offline: { dot: "bg-destructive", summary: "No relays are reachable." },
};

function hostOf(url: string): string {
  return url.replace(/^wss?:\/\//, "").replace(/\/$/, "");
}

export function RelayStatus({ relays }: { relays: RelayConnection[] }) {
  const connected = relays.filter((relay) => relay.isConnected).length;
  const health = relayHealth({ connected, total: relays.length });
  const { dot, summary } = HEALTH_STYLES[health];
  const label = `${connected}/${relays.length} relays`;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Relay status: ${label}`}
          data-health={health}
        >
          <span className={cn("size-2 rounded-full", dot)} aria-hidden="true" />
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {label}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-2 text-sm">
        <div>
          <p className="font-medium">{label}</p>
          <p className="text-muted-foreground">{summary}</p>
        </div>
        <ul className="space-y-1">
          {relays.map((relay) => (
            <li
              key={relay.url}
              className="flex items-center justify-between gap-2 font-mono text-xs"
            >
              <span className="truncate">{hostOf(relay.url)}</span>
              <span
                className={
                  relay.isConnected
                    ? "text-status-complete"
                    : "text-muted-foreground"
                }
              >
                {relay.isConnected ? "connected" : "offline"}
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
