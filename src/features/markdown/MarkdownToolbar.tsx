import { Bold, Code, Italic, Link, List, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { MarkdownCommand } from "./markdown-commands";

interface ToolbarAction {
  command: MarkdownCommand;
  label: string;
  Icon: LucideIcon;
  shortcut?: string;
}

const ACTIONS: ToolbarAction[] = [
  { command: "bold", label: "Bold", Icon: Bold, shortcut: "B" },
  { command: "italic", label: "Italic", Icon: Italic, shortcut: "I" },
  { command: "code", label: "Code", Icon: Code, shortcut: "E" },
  { command: "link", label: "Link", Icon: Link, shortcut: "K" },
  { command: "list", label: "Bulleted list", Icon: List },
];

export function MarkdownToolbar({
  onCommand,
}: {
  onCommand: (command: MarkdownCommand) => void;
}) {
  return (
    <div
      className="flex items-center gap-0.5"
      role="toolbar"
      aria-label="Formatting"
    >
      {ACTIONS.map(({ command, label, Icon, shortcut }) => (
        <Tooltip key={command}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground"
              aria-label={label}
              aria-keyshortcuts={
                shortcut ? `Control+${shortcut} Meta+${shortcut}` : undefined
              }
              // Keep focus and selection in the text area.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onCommand(command)}
            >
              <Icon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {label}
            {shortcut ? (
              <kbd className="ml-1.5 opacity-70">⌘{shortcut}</kbd>
            ) : null}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
