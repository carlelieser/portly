import { Search } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

import type { FeedFilters } from "./feed-filters";
import { FilterMenu } from "./FilterMenu";

interface FilterBarProps {
  filters: FeedFilters;
  onChange: (changes: Partial<FeedFilters>) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div className="mx-auto flex w-full max-w-xl gap-2">
      <InputGroup className="flex-1">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search games…"
          aria-label="Search games"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
        />
      </InputGroup>
      <FilterMenu filters={filters} onChange={onChange} />
    </div>
  );
}
