import { SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { EMPTY_FILTERS, type FeedFilters } from "./feed-filters";
import {
  activeFilterCount,
  changeFor,
  FILTER_GROUPS,
  groupValue,
  NARROWING_GROUPS,
  SORT_GROUP,
  type FilterGroup,
} from "./filter-groups";

interface FilterMenuProps {
  filters: FeedFilters;
  onChange: (changes: Partial<FeedFilters>) => void;
}

const RESET: Partial<FeedFilters> = {
  platform: EMPTY_FILTERS.platform,
  projectType: EMPTY_FILTERS.projectType,
  status: EMPTY_FILTERS.status,
  sort: EMPTY_FILTERS.sort,
};

function TriggerButton({ filters, ...props }: { filters: FeedFilters }) {
  const count = activeFilterCount(filters);
  return (
    <Button
      variant="outline"
      size="icon"
      className="relative"
      aria-label={count ? `Filters (${count} active)` : "Filters"}
      {...props}
    >
      <SlidersHorizontal />
      {count ? (
        <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px] tabular-nums">
          {count}
        </Badge>
      ) : null}
    </Button>
  );
}

function GroupRadios({
  group,
  filters,
  onChange,
}: FilterMenuProps & { group: FilterGroup }) {
  return (
    <DropdownMenuRadioGroup
      value={groupValue(filters, group.key)}
      onValueChange={(value) => onChange(changeFor(group.key, value))}
    >
      {group.options.map((option) => (
        <DropdownMenuRadioItem key={option.value} value={option.value}>
          {option.label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}

/** A filter as a submenu whose trigger shows the current choice. */
function GroupSubmenu(props: FilterMenuProps & { group: FilterGroup }) {
  const { group, filters } = props;
  const current = group.options.find(
    (option) => option.value === groupValue(filters, group.key),
  );
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        {group.label}
        <span className="ml-auto truncate pl-4 text-muted-foreground">
          {current?.label}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="max-h-80 overflow-y-auto">
        <GroupRadios {...props} />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

function FilterDropdown({ filters, onChange }: FilterMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <TriggerButton filters={filters} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Filter</DropdownMenuLabel>
          {NARROWING_GROUPS.map((group) => (
            <GroupSubmenu
              key={group.key}
              group={group}
              filters={filters}
              onChange={onChange}
            />
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{SORT_GROUP.label}</DropdownMenuLabel>
        <GroupRadios group={SORT_GROUP} filters={filters} onChange={onChange} />
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onChange(RESET)}>
          Reset filters
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function FilterSheet({ filters, onChange }: FilterMenuProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <TriggerButton filters={filters} />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="max-h-[85svh] gap-4 overflow-y-auto p-4"
      >
        <SheetTitle>Filters</SheetTitle>
        {FILTER_GROUPS.map((group) => (
          <section key={group.key} className="space-y-2">
            <h3 className="text-sm font-medium">{group.label}</h3>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-label={group.label}
              value={groupValue(filters, group.key)}
              // Toggle groups emit "" when the pressed item is pressed again.
              onValueChange={(value) =>
                value && onChange(changeFor(group.key, value))
              }
              className="flex w-full flex-wrap justify-start gap-2"
              spacing={2}
            >
              {group.options.map((option) => (
                <ToggleGroupItem key={option.value} value={option.value}>
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </section>
        ))}
        <Button variant="secondary" onClick={() => onChange(RESET)}>
          Reset filters
        </Button>
      </SheetContent>
    </Sheet>
  );
}

/** One icon button: a grouped dropdown on wide screens, a sheet on phones. */
export function FilterMenu(props: FilterMenuProps) {
  return (
    <>
      <div className="hidden md:block">
        <FilterDropdown {...props} />
      </div>
      <div className="md:hidden">
        <FilterSheet {...props} />
      </div>
    </>
  );
}
