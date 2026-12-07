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

function wrap(selection: TextSelection, marker: string): TextSelection {
  const { value, start, end } = selection;
  const before = value.slice(start - marker.length, start);
  const after = value.slice(end, end + marker.length);
  if (before === marker && after === marker) {
    const unwrapped =
      value.slice(0, start - marker.length) +
      value.slice(start, end) +
      value.slice(end + marker.length);
    return {
      value: unwrapped,
      start: start - marker.length,
      end: end - marker.length,
    };
  }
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

function list({ value, start, end }: TextSelection): TextSelection {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const lineEnd = value.indexOf("\n", end);
  const blockEnd = lineEnd === -1 ? value.length : lineEnd;
  const lines = value.slice(lineStart, blockEnd).split("\n");
  const isList = lines.every((line) => line.startsWith("- "));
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
