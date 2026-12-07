import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatRelativeTime, formatTimestamp } from "@/lib/relative-time";

export function RelativeTime({ timestamp }: { timestamp: number }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <time
          dateTime={new Date(timestamp * 1000).toISOString()}
          className="text-xs text-muted-foreground"
        >
          {formatRelativeTime(timestamp)}
        </time>
      </TooltipTrigger>
      <TooltipContent>{formatTimestamp(timestamp)}</TooltipContent>
    </Tooltip>
  );
}
