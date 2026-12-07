import {
  PLATFORM_LABELS,
  PROJECT_TYPE_LABELS,
} from "@/features/reports/labels";
import { PLATFORMS, PROJECT_TYPES } from "@/features/reports/schema";
import { PORT_STATUSES, STATUS_STYLES } from "@/features/reports/status";

import { SORTS, SORT_LABELS, type FeedFilters } from "./feed-filters";

/** The value an optional filter takes when nothing is chosen. */
export const ANY = "any";

type GroupKey = "platform" | "projectType" | "status" | "sort";

export interface FilterGroup {
  key: GroupKey;
  label: string;
  options: { value: string; label: string }[];
}

function optional<T extends string>(
  anyLabel: string,
  values: readonly T[],
  label: (value: T) => string,
) {
  return [
    { value: ANY, label: anyLabel },
    ...values.map((value) => ({ value, label: label(value) })),
  ];
}

/** Filters that narrow the results, in display order. */
export const NARROWING_GROUPS: FilterGroup[] = [
  {
    key: "platform",
    label: "Platform",
    options: optional("Any platform", PLATFORMS, (p) => PLATFORM_LABELS[p]),
  },
  {
    key: "projectType",
    label: "Type",
    options: optional("Any type", PROJECT_TYPES, (t) => PROJECT_TYPE_LABELS[t]),
  },
  {
    key: "status",
    label: "Status",
    options: optional(
      "Any status",
      PORT_STATUSES,
      (s) => STATUS_STYLES[s].label,
    ),
  },
];

export const SORT_GROUP: FilterGroup = {
  key: "sort",
  label: "Sort",
  options: SORTS.map((sort) => ({ value: sort, label: SORT_LABELS[sort] })),
};

/** Every option the filter menu offers, in display order. */
export const FILTER_GROUPS: FilterGroup[] = [...NARROWING_GROUPS, SORT_GROUP];

export function groupValue(filters: FeedFilters, key: GroupKey): string {
  return filters[key] ?? ANY;
}

/** The filter change a chosen option makes; "any" clears the filter. */
export function changeFor(key: GroupKey, value: string): Partial<FeedFilters> {
  if (key === "sort") return { sort: value as FeedFilters["sort"] };
  return { [key]: value === ANY ? null : value } as Partial<FeedFilters>;
}

/** How many filters narrow the results; sorting doesn't count. */
export function activeFilterCount(filters: FeedFilters): number {
  return [filters.platform, filters.projectType, filters.status].filter(
    (value) => value !== null,
  ).length;
}
