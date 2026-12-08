import { Check, ChevronsUpDown, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/cn";

import type { ReportDraft } from "./report-draft";

interface GameListProps {
  value: string;
  games: string[];
  onChange: (game: string) => void;
  onPick: (game: string) => void;
}

function GameList({ value, games, onChange, onPick }: GameListProps) {
  return (
    <Command>
      <CommandInput
        value={value}
        onValueChange={onChange}
        placeholder="Search or type a game"
      />
      <CommandList>
        <CommandEmpty className={cn(!value.trim() && "p-2")}>
          {value.trim() ? (
            `New game: “${value.trim()}”`
          ) : (
            <EmptyState
              Icon={Gamepad2}
              title="No games tracked yet"
              hint="Type a game's name to add the first one."
              isCompact
            />
          )}
        </CommandEmpty>
        {games.length > 0 ? (
          <CommandGroup heading="Already tracked">
            {games.map((game) => (
              <CommandItem
                key={game}
                value={game}
                onSelect={() => onPick(game)}
              >
                <Check
                  className={cn(game === value ? "opacity-100" : "opacity-0")}
                />
                {game}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
      </CommandList>
    </Command>
  );
}

export function GameCombobox({ games }: { games: string[] }) {
  const { control } = useFormContext<ReportDraft>();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Controller
      name="game"
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="game">Game</FieldLabel>
          <Popover
            open={isOpen}
            onOpenChange={(open) => {
              setIsOpen(open);
              if (!open) field.onBlur();
            }}
          >
            <PopoverTrigger asChild>
              <Button
                id="game"
                variant="outline"
                role="combobox"
                aria-expanded={isOpen}
                aria-invalid={fieldState.invalid}
                className="w-full justify-between font-normal"
              >
                <span className={cn(!field.value && "text-muted-foreground")}>
                  {field.value || "Select or type a game"}
                </span>
                <ChevronsUpDown className="opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
              <GameList
                value={field.value}
                games={games}
                onChange={field.onChange}
                onPick={(game) => {
                  field.onChange(game);
                  setIsOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
