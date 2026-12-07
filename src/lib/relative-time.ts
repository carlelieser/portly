const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

const formatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
  style: "short",
});

export function formatRelativeTime(
  timestampSeconds: number,
  nowMs = Date.now(),
): string {
  const elapsed = Math.round(nowMs / 1000) - timestampSeconds;
  const match = UNITS.find(([, seconds]) => Math.abs(elapsed) >= seconds);
  if (!match) return "just now";
  const [unit, seconds] = match;
  return formatter.format(-Math.round(elapsed / seconds), unit);
}

export function formatTimestamp(timestampSeconds: number): string {
  return new Date(timestampSeconds * 1000).toLocaleString("en", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
