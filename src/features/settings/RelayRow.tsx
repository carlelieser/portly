import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { RelaySetting } from "@/features/preferences/preferences";
import { cn } from "@/lib/cn";

import type { RelayChange } from "./relay-list";

interface RelayRowProps {
  relay: RelaySetting;
  isConnected: boolean;
  onChange: (change: RelayChange) => void;
}

function ModeSwitch({
  relay,
  mode,
  onChange,
}: Pick<RelayRowProps, "relay" | "onChange"> & { mode: "read" | "write" }) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Switch
        size="sm"
        checked={relay[mode]}
        aria-label={`${mode === "read" ? "Read from" : "Write to"} ${relay.url}`}
        onCheckedChange={(isOn) =>
          onChange({ type: "toggle", url: relay.url, mode, isOn })
        }
      />
      {mode === "read" ? "Read" : "Write"}
    </label>
  );
}

export function RelayRow({ relay, isConnected, onChange }: RelayRowProps) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            isConnected ? "bg-status-complete" : "bg-muted-foreground/40",
          )}
          aria-hidden="true"
        />
        <span className="truncate font-mono text-sm">{relay.url}</span>
        <span className="sr-only">
          {isConnected ? "connected" : "not connected"}
        </span>
      </span>
      <ModeSwitch relay={relay} mode="read" onChange={onChange} />
      <ModeSwitch relay={relay} mode="write" onChange={onChange} />
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={`Remove ${relay.url}`}
        onClick={() => onChange({ type: "remove", url: relay.url })}
      >
        <X />
      </Button>
    </li>
  );
}
