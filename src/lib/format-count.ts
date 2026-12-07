// English UI, so English grouping: 12,345. Matches the landing stats ticker.
const COUNT_FORMAT = new Intl.NumberFormat("en-US");

/** A count with thousands separators, e.g. 12,345. */
export function formatCount(count: number): string {
  return COUNT_FORMAT.format(count);
}

/** A formatted count with its noun, singular only for exactly one. */
export function countLabel(count: number, one: string, other: string): string {
  return `${formatCount(count)} ${count === 1 ? one : other}`;
}
