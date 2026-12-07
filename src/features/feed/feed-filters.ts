import {
  PLATFORMS,
  PROJECT_TYPES,
  type Platform,
  type ProjectType,
} from "@/features/reports/schema";
import { PORT_STATUSES, type PortStatus } from "@/features/reports/status";

import type { PortSummary } from "./report-index";

export const SORTS = ["newest", "most-reports", "game"] as const;
export type Sort = (typeof SORTS)[number];

export const SORT_LABELS: Record<Sort, string> = {
  newest: "Newest update",
  "most-reports": "Most reports",
  game: "Game A–Z",
};

export interface FeedFilters {
  query: string;
  status: PortStatus | null;
  platform: Platform | null;
  projectType: ProjectType | null;
  sort: Sort;
}

export const EMPTY_FILTERS: FeedFilters = {
  query: "",
  status: null,
  platform: null,
  projectType: null,
  sort: "newest",
};

function oneOf<T extends string>(
  options: readonly T[],
  value: string | null,
): T | null {
  return options.find((option) => option === value) ?? null;
}

export function filtersFromParams(params: URLSearchParams): FeedFilters {
  return {
    query: params.get("q") ?? "",
    status: oneOf(PORT_STATUSES, params.get("status")),
    platform: oneOf(PLATFORMS, params.get("platform")),
    projectType: oneOf(PROJECT_TYPES, params.get("type")),
    sort: oneOf(SORTS, params.get("sort")) ?? "newest",
  };
}

export function paramsFromFilters(filters: FeedFilters): URLSearchParams {
  const entries: Array<[string, string | null]> = [
    ["q", filters.query.trim() || null],
    ["status", filters.status],
    ["platform", filters.platform],
    ["type", filters.projectType],
    ["sort", filters.sort === "newest" ? null : filters.sort],
  ];
  return new URLSearchParams(
    entries.filter((entry): entry is [string, string] => entry[1] !== null),
  );
}

export function hasActiveFilters(filters: FeedFilters): boolean {
  return paramsFromFilters({ ...filters, sort: "newest" }).size > 0;
}

function matches(port: PortSummary, filters: FeedFilters): boolean {
  const { latest } = port;
  const query = filters.query.trim().toLowerCase();
  const matchesQuery =
    !query || `${latest.game} ${latest.project}`.toLowerCase().includes(query);
  const checks = [
    matchesQuery,
    !filters.status || latest.status === filters.status,
    !filters.platform || latest.platform === filters.platform,
    !filters.projectType || latest.projectType === filters.projectType,
  ];
  return checks.every(Boolean);
}

const COMPARATORS: Record<Sort, (a: PortSummary, b: PortSummary) => number> = {
  newest: (a, b) => b.latest.createdAt - a.latest.createdAt,
  "most-reports": (a, b) =>
    b.reportCount - a.reportCount || b.latest.createdAt - a.latest.createdAt,
  game: (a, b) =>
    a.latest.game.localeCompare(b.latest.game) ||
    a.portId.localeCompare(b.portId),
};

export function applyFilters(
  ports: PortSummary[],
  filters: FeedFilters,
): PortSummary[] {
  return ports
    .filter((port) => matches(port, filters))
    .sort(COMPARATORS[filters.sort]);
}
