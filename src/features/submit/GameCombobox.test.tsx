import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormProvider, useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";

import { GameCombobox } from "./GameCombobox";
import type { ReportDraft } from "./report-draft";

function Harness({ games }: { games: string[] }) {
  const form = useForm<ReportDraft>({ defaultValues: { game: "" } });
  return (
    <FormProvider {...form}>
      <GameCombobox games={games} />
    </FormProvider>
  );
}

async function openPicker(games: string[]) {
  render(<Harness games={games} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Game" }));
}

describe("GameCombobox", () => {
  it("shows an empty state and no group when no games are tracked", async () => {
    await openPicker([]);
    expect(
      screen.getByRole("heading", { name: "No games tracked yet" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Already tracked")).not.toBeInTheDocument();
  });

  it("lists tracked games under their group", async () => {
    await openPicker(["Celeste"]);
    expect(screen.getByText("Already tracked")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Celeste" })).toBeInTheDocument();
  });

  it("offers a typed name as a new game", async () => {
    await openPicker([]);
    await userEvent.type(
      screen.getByPlaceholderText("Search or type a game"),
      "Hollow Knight",
    );
    expect(screen.getByText("New game: “Hollow Knight”")).toBeInTheDocument();
  });
});
