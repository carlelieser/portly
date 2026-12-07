import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";

import { MarkdownEditor } from "./MarkdownEditor";

function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <TooltipProvider>
      <label htmlFor="notes">Notes</label>
      <MarkdownEditor
        id="notes"
        value={value}
        onChange={setValue}
        onBlur={() => {}}
        inputRef={() => {}}
        isInvalid={false}
      />
    </TooltipProvider>
  );
}

describe("MarkdownEditor", () => {
  it("formats the selection from the toolbar", async () => {
    const user = userEvent.setup();
    render(<Harness initial="fix audio" />);
    const input = screen.getByLabelText("Notes") as HTMLTextAreaElement;
    input.setSelectionRange(4, 9);

    await user.click(screen.getByRole("button", { name: "Bold" }));

    expect(input).toHaveValue("fix **audio**");
  });

  it("formats with keyboard shortcuts", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByLabelText("Notes");

    await user.click(input);
    await user.keyboard("{Control>}i{/Control}");

    expect(input).toHaveValue("__");
  });

  it("previews the rendered text and hides the toolbar", async () => {
    const user = userEvent.setup();
    render(<Harness initial="**Crash** on boot" />);

    await user.click(screen.getByRole("radio", { name: "Preview" }));

    expect(screen.getByText("Crash").tagName).toBe("STRONG");
    expect(screen.queryByRole("group", { name: "Formatting" })).toBeNull();
  });

  it("keeps a mode selected when the active toggle is clicked again", async () => {
    const user = userEvent.setup();
    render(<Harness initial="notes" />);

    await user.click(screen.getByRole("radio", { name: "Write" }));

    expect(screen.getByRole("radio", { name: "Write" })).toBeChecked();
    expect(screen.getByRole("textbox")).toHaveValue("notes");
  });

  it("presses the toggles for the formatting around the caret", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByLabelText("Notes");
    const bold = screen.getByRole("button", { name: "Bold" });

    await user.click(input);
    await user.click(bold);
    await user.keyboard("loud");
    expect(bold).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{End}");
    expect(bold).toHaveAttribute("aria-pressed", "false");
  });
});
