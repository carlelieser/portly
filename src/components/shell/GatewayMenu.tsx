import { ChevronDown, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BuildLocation, Mirror } from "@/features/build/build-location";
import { useMirrors } from "@/features/build/use-mirrors";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

/**
 * One gateway: the row opens it, and a copy button on the right (shown on
 * hover, always on touch screens) copies its URL. The button sits beside
 * the item, since a menu item can't contain another control.
 */
function GatewayItem({ mirror }: { mirror: Mirror }) {
  return (
    <div className="group/gateway relative">
      <DropdownMenuItem asChild className="pr-10">
        <a href={mirror.url} target="_blank" rel="noreferrer">
          {mirror.label}
        </a>
      </DropdownMenuItem>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={`Copy ${mirror.label} URL`}
        className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground opacity-0 group-hover/gateway:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        onClick={() => void copyToClipboard(`${mirror.label} URL`, mirror.url)}
      >
        <Copy aria-hidden="true" />
      </Button>
    </div>
  );
}

/** Lists this build's gateways to open, each with a copy-URL button. */
export function GatewayMenu({ location }: { location: BuildLocation }) {
  const mirrors = useMirrors(location);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Gateways <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Gateways
        </DropdownMenuLabel>
        {mirrors.map((mirror) => (
          <GatewayItem key={mirror.url} mirror={mirror} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
