import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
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
        onClick={() => void copyToClipboard(label, value)}
      >
        <Copy className="size-3" />
      </Button>
    </span>
  );
}
