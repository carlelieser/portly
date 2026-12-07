export interface TextSelection {
  value: string;
  start: number;
  end: number;
}

export type MarkdownCommand = "bold" | "italic" | "code" | "link" | "list";

/** Ctrl or Cmd plus these keys run a command. */
export const SHORTCUTS: Partial<Record<string, MarkdownCommand>> = {
  b: "bold",
  i: "italic",
  e: "code",
  k: "link",
};

const WRAPPERS = { bold: "**", italic: "_", code: "`" } as const;

interface MarkerPair {
  open: number;
  close: number;
}

function lineBounds(value: string, start: number, end: number) {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const lineEnd = value.indexOf("\n", end);
  return { lineStart, lineEnd: lineEnd === -1 ? value.length : lineEnd };
}

/** Finds the marker pair on the current line that encloses the selection. */
function findEnclosing(
  { value, start, end }: TextSelection,
  marker: string,
): MarkerPair | null {
  const { lineStart, lineEnd } = lineBounds(value, start, end);
  const before = value.slice(lineStart, start);
  // An odd count before the selection means a span is still open.
  const isOpen = before.split(marker).length % 2 === 0;
  if (!isOpen) return null;
  const close = value.indexOf(marker, end);
  if (close === -1 || close + marker.length > lineEnd) return null;
  return { open: lineStart + before.lastIndexOf(marker), close };
}

function unwrap(
  { value, start, end }: TextSelection,
  { open, close }: MarkerPair,
  length: number,
): TextSelection {
  return {
    value:
      value.slice(0, open) +
      value.slice(open + length, close) +
      value.slice(close + length),
    start: start - length,
    end: end - length,
  };
}

function wrap(selection: TextSelection, marker: string): TextSelection {
  const pair = findEnclosing(selection, marker);
  if (pair) return unwrap(selection, pair, marker.length);
  const { value, start, end } = selection;
  const wrapped =
    value.slice(0, start) +
    marker +
    value.slice(start, end) +
    marker +
    value.slice(end);
  return {
    value: wrapped,
    start: start + marker.length,
    end: end + marker.length,
  };
}

function link({ value, start, end }: TextSelection): TextSelection {
  const text = value.slice(start, end) || "link text";
  const inserted = `[${text}](https://)`;
  const urlStart = start + text.length + 3;
  return {
    value: value.slice(0, start) + inserted + value.slice(end),
    start: urlStart,
    end: urlStart + "https://".length,
  };
}

function selectedLines({ value, start, end }: TextSelection) {
  const { lineStart, lineEnd } = lineBounds(value, start, end);
  const lines = value.slice(lineStart, lineEnd).split("\n");
  const isList = lines.every((line) => line.startsWith("- "));
  return { lineStart, blockEnd: lineEnd, lines, isList };
}

function list(selection: TextSelection): TextSelection {
  const { value, start, end } = selection;
  const { lineStart, blockEnd, lines, isList } = selectedLines(selection);
  const changed = lines.map((line) => (isList ? line.slice(2) : `- ${line}`));
  const block = changed.join("\n");
  const blockEndAfter = lineStart + block.length;
  // With nothing selected, leave the caret ready to type the item.
  const isCaret = start === end;
  return {
    value: value.slice(0, lineStart) + block + value.slice(blockEnd),
    start: isCaret ? blockEndAfter : lineStart,
    end: blockEndAfter,
  };
}

/** Applies a toolbar command; wrapping commands toggle off when repeated. */
export function applyCommand(
  selection: TextSelection,
  command: MarkdownCommand,
): TextSelection {
  if (command === "link") return link(selection);
  if (command === "list") return list(selection);
  return wrap(selection, WRAPPERS[command]);
}

/** The commands whose formatting already covers the selection. */
export function activeCommands(selection: TextSelection): MarkdownCommand[] {
  const wrapped = (Object.keys(WRAPPERS) as (keyof typeof WRAPPERS)[]).filter(
    (command) => findEnclosing(selection, WRAPPERS[command]) !== null,
  );
  return selectedLines(selection).isList ? [...wrapped, "list"] : wrapped;
}
