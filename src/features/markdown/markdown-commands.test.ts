import { describe, expect, it } from "vitest";

import { applyCommand, type TextSelection } from "./markdown-commands";

function select(value: string, selected: string): TextSelection {
  const start = value.indexOf(selected);
  return { value, start, end: start + selected.length };
}

function selectedText({ value, start, end }: TextSelection): string {
  return value.slice(start, end);
}

describe("applyCommand", () => {
  it("wraps the selection and keeps it selected", () => {
    const result = applyCommand(select("fix audio now", "audio"), "bold");

    expect(result.value).toBe("fix **audio** now");
    expect(selectedText(result)).toBe("audio");
  });

  it("unwraps when applied twice", () => {
    const once = applyCommand(select("fix audio", "audio"), "italic");

    expect(applyCommand(once, "italic")).toEqual(select("fix audio", "audio"));
  });

  it("inserts a link and selects its address", () => {
    const result = applyCommand(select("see docs", "docs"), "link");

    expect(result.value).toBe("see [docs](https://)");
    expect(selectedText(result)).toBe("https://");
  });

  it("turns selected lines into a list and back", () => {
    const value = "intro\nfirst\nsecond";
    const listed = applyCommand(
      { value, start: value.indexOf("first") + 2, end: value.length },
      "list",
    );

    expect(listed.value).toBe("intro\n- first\n- second");
    expect(applyCommand(listed, "list").value).toBe(value);
  });

  it("starts a list item on an empty line", () => {
    expect(applyCommand({ value: "", start: 0, end: 0 }, "list")).toEqual({
      value: "- ",
      start: 2,
      end: 2,
    });
  });
});
