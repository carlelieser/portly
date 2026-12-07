import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  relayHealth,
  type RelayCounts,
  type RelayHealth,
} from "@/features/relays/relay-health";
import { cn } from "@/lib/cn";

const HEALTH_STYLES: Record<RelayHealth, { dot: string; summary: string }> = {
  unconfigured: {
    dot: "bg-muted-foreground",
    summary: "No relays configured yet.",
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

export function RelayStatus({ connected, total }: RelayCounts) {
  const health = relayHealth({ connected, total });
  const { dot, summary } = HEALTH_STYLES[health];
  const label = `${connected}/${total} relays`;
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
      <PopoverContent align="end" className="w-64 text-sm">
        <p className="font-medium">{label}</p>
        <p className="text-muted-foreground">{summary}</p>
      </PopoverContent>
    </Popover>
  );
}
