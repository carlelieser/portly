import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { shortenKey } from "@/lib/shorten-key";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface KeyTextProps {
  label: string;
  value: string;
}

async function copyValue({ label, value }: KeyTextProps) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch (error) {
    toast.error(
      `Couldn't copy ${label}: ${error instanceof Error ? error.message : "clipboard unavailable"}`,
    );
  }
}

export function KeyText({ label, value }: KeyTextProps) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-muted-foreground">{label}</span>
      <Tooltip>
        <TooltipTrigger asChild>
          <code className="font-mono text-xs">{shortenKey(value)}</code>
        </TooltipTrigger>
        <TooltipContent className="font-mono">{value}</TooltipContent>
      </Tooltip>
      <Button
        variant="ghost"
        size="icon"
        className="size-6"
        aria-label={`Copy ${label}`}
        onClick={() => void copyValue({ label, value })}
      >
        <Copy className="size-3" />
      </Button>
    </span>
  );
}
