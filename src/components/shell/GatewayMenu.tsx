import { ChevronDown, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BuildLocation } from "@/features/build/build-location";
import { useMirrors } from "@/features/build/use-mirrors";
import { copyToClipboard } from "@/lib/copy-to-clipboard";

/** Lists this build's gateways; choosing one copies its full URL. */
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
          Copy a gateway URL
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {mirrors.map((mirror) => (
          <DropdownMenuItem
            key={mirror.url}
            aria-label={`Copy ${mirror.label} URL`}
            className="justify-between gap-6"
            onSelect={() =>
              void copyToClipboard(`${mirror.label} URL`, mirror.url)
            }
          >
            {mirror.label}
            <Copy className="text-muted-foreground" aria-hidden="true" />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
