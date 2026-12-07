import { Bold, Code, Italic, Link, List, type LucideIcon } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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

interface MarkdownToolbarProps {
  active: MarkdownCommand[];
  onCommand: (command: MarkdownCommand) => void;
}

/**
 * Formatting toggles. Pressed state mirrors the text around the caret, so the
 * group is driven by `active` and clicks run commands rather than set values.
 */
export function MarkdownToolbar({ active, onCommand }: MarkdownToolbarProps) {
  return (
    <ToggleGroup
      type="multiple"
      size="sm"
      spacing={0}
      variant="outline"
      aria-label="Formatting"
      value={active}
    >
      {ACTIONS.map(({ command, label, Icon, shortcut }) => (
        <Tooltip key={command}>
          <TooltipTrigger asChild>
            <ToggleGroupItem
              value={command}
              aria-label={label}
              aria-keyshortcuts={
                shortcut ? `Control+${shortcut} Meta+${shortcut}` : undefined
              }
              // Keep focus and selection in the text area.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onCommand(command)}
            >
              <Icon />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>
            {label}
            {shortcut ? (
              <kbd className="ml-1.5 opacity-70">⌘{shortcut}</kbd>
            ) : null}
          </TooltipContent>
        </Tooltip>
      ))}
    </ToggleGroup>
  );
}
