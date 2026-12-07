import {
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
  type RefObject,
} from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { Markdown } from "./Markdown";
import {
  activeCommands,
  applyCommand,
  SHORTCUTS,
  type MarkdownCommand,
} from "./markdown-commands";
import { MarkdownToolbar } from "./MarkdownToolbar";

type Mode = "write" | "preview";

interface Caret {
  start: number;
  end: number;
}

function useCommands(
  textarea: RefObject<HTMLTextAreaElement | null>,
  onChange: (value: string) => void,
) {
  const [caret, setCaret] = useState<Caret>({ start: 0, end: 0 });
  const syncCaret = () => {
    const element = textarea.current;
    if (element) {
      setCaret({ start: element.selectionStart, end: element.selectionEnd });
    }
  };
  const run = (command: MarkdownCommand) => {
    const element = textarea.current;
    if (!element) return;
    const { selectionStart: start, selectionEnd: end, value } = element;
    const next = applyCommand({ value, start, end }, command);
    onChange(next.value);
    setCaret(next);
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(next.start, next.end);
    });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const isModified = event.metaKey || event.ctrlKey;
    const command = isModified ? SHORTCUTS[event.key.toLowerCase()] : undefined;
    if (!command) return;
    event.preventDefault();
    run(command);
  };
  return { caret, syncCaret, run, onKeyDown };
}

function ModeToggle(props: { mode: Mode; onModeChange: (mode: Mode) => void }) {
  return (
    <ToggleGroup
      type="single"
      size="sm"
      spacing={0}
      variant="outline"
      aria-label="Editor mode"
      value={props.mode}
      // A single toggle group clears on re-click; keep one mode selected.
      onValueChange={(next) => next && props.onModeChange(next as Mode)}
    >
      <ToggleGroupItem value="write">Write</ToggleGroupItem>
      <ToggleGroupItem value="preview">Preview</ToggleGroupItem>
    </ToggleGroup>
  );
}

function Preview({ value }: { value: string }) {
  return (
    <div className="min-h-28 px-3 py-2">
      {value.trim() ? (
        <Markdown>{value}</Markdown>
      ) : (
        <p className="text-sm text-muted-foreground">Nothing to preview.</p>
      )}
    </div>
  );
}

export interface MarkdownEditorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLTextAreaElement>;
  isInvalid: boolean;
}

/** A plain text area with formatting toggles and a rendered preview. */
export function MarkdownEditor(props: MarkdownEditorProps) {
  const { id, value, onChange, onBlur, inputRef, isInvalid } = props;
  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const { caret, syncCaret, run, onKeyDown } = useCommands(textarea, onChange);
  const [mode, setMode] = useState<Mode>("write");
  const setRefs = (element: HTMLTextAreaElement | null) => {
    textarea.current = element;
    if (typeof inputRef === "function") inputRef(element);
  };
  return (
    <div
      className="overflow-hidden rounded-md border bg-transparent shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 data-[invalid=true]:border-destructive dark:bg-input/30"
      data-invalid={isInvalid}
    >
      <div className="flex items-center justify-between gap-2 border-b px-1.5 py-1">
        <ModeToggle mode={mode} onModeChange={setMode} />
        {mode === "write" ? (
          <MarkdownToolbar
            active={activeCommands({ value, ...caret })}
            onCommand={run}
          />
        ) : null}
      </div>
      {mode === "write" ? (
        <textarea
          ref={setRefs}
          id={id}
          value={value}
          rows={5}
          aria-invalid={isInvalid || undefined}
          onChange={(event) => onChange(event.target.value)}
          onSelect={syncCaret}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          className="block min-h-28 w-full resize-y bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          placeholder="Markdown supported: **bold**, _italic_, `code`, lists, and links"
        />
      ) : (
        <Preview value={value} />
      )}
    </div>
  );
}
