import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  PORT_STATUSES,
  STATUS_STYLES,
  type PortStatus,
} from "@/features/reports/status";

import type { FeedFilters } from "./feed-filters";
import { FilterControls } from "./FilterControls";

const ALL = "all";

interface FilterBarProps {
  filters: FeedFilters;
  onChange: (changes: Partial<FeedFilters>) => void;
}

function StatusToggle({ filters, onChange }: FilterBarProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label="Status"
      value={filters.status ?? ALL}
      onValueChange={(value) =>
        onChange({
          status: value && value !== ALL ? (value as PortStatus) : null,
        })
      }
      className="w-max"
    >
      <ToggleGroupItem value={ALL}>All</ToggleGroupItem>
      {PORT_STATUSES.map((status) => (
        <ToggleGroupItem key={status} value={status}>
          {STATUS_STYLES[status].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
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
        <div className="hidden gap-2 md:flex">
          <FilterControls filters={filters} onChange={onChange} />
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="md:hidden">
              <SlidersHorizontal /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="gap-3 p-4">
            <SheetTitle>Filters</SheetTitle>
            <FilterControls filters={filters} onChange={onChange} />
          </SheetContent>
        </Sheet>
      </div>
      <div className="overflow-x-auto pb-1">
        <StatusToggle filters={filters} onChange={onChange} />
      </div>
    </div>
  );
}
