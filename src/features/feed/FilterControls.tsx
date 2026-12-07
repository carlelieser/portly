import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PLATFORM_LABELS,
  PROJECT_TYPE_LABELS,
} from "@/features/reports/labels";
import { PLATFORMS, PROJECT_TYPES } from "@/features/reports/schema";

import { SORTS, SORT_LABELS, type FeedFilters } from "./feed-filters";

const ANY = "any";

interface OptionSelectProps<T extends string> {
  label: string;
  value: T | null;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T | null) => void;
}

function OptionSelect<T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
}: OptionSelectProps<T>) {
  return (
    <Select
      value={value ?? ANY}
      onValueChange={(next) => onChange(next === ANY ? null : (next as T))}
    >
      <SelectTrigger aria-label={label} className="w-full sm:w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>Any {label.toLowerCase()}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {labels[option]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface FilterControlsProps {
  filters: FeedFilters;
  onChange: (changes: Partial<FeedFilters>) => void;
}

export function FilterControls({ filters, onChange }: FilterControlsProps) {
  return (
    <>
      <OptionSelect
        label="Platform"
        value={filters.platform}
        options={PLATFORMS}
        labels={PLATFORM_LABELS}
        onChange={(platform) => onChange({ platform })}
      />
      <OptionSelect
        label="Type"
        value={filters.projectType}
        options={PROJECT_TYPES}
        labels={PROJECT_TYPE_LABELS}
        onChange={(projectType) => onChange({ projectType })}
      />
      <Select
        value={filters.sort}
        onValueChange={(sort) =>
          onChange({ sort: sort as FeedFilters["sort"] })
        }
      >
        <SelectTrigger aria-label="Sort" className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORTS.map((sort) => (
            <SelectItem key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
