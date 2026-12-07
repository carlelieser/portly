import { NumberTicker } from "@/components/ui/number-ticker";

import type { LandingStats } from "./landing-data";

function AnimatedCount({ value }: { value: number }) {
  return (
    <>
      <NumberTicker value={value} aria-hidden="true" />
      <span className="sr-only">{value}</span>
    </>
  );
}

interface StatProps {
  label: string;
  value: number | null;
  hasLiveDot?: boolean;
}

function Stat({ label, value, hasLiveDot = false }: StatProps) {
  return (
    <div className="flex flex-col items-center gap-1 py-6">
      <span className="flex items-center gap-2 text-4xl font-semibold tabular-nums">
        {hasLiveDot ? (
          <span
            className="size-2.5 rounded-full bg-status-complete"
            aria-hidden="true"
          />
        ) : null}
        {value === null ? "—" : <AnimatedCount value={value} />}
      </span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

interface StatsStripProps {
  stats: LandingStats | null;
  isUnreachable: boolean;
}

export function StatsStrip({ stats, isUnreachable }: StatsStripProps) {
  return (
    <section
      aria-label="Live stats"
      className="grid divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <Stat label="ports tracked" value={stats?.ports ?? null} />
      <Stat label="reports" value={stats?.reports ?? null} />
      <Stat
        label={isUnreachable ? "relays unreachable" : "relays online"}
        value={isUnreachable ? null : (stats?.relaysOnline ?? null)}
        hasLiveDot={!isUnreachable && stats !== null}
      />
    </section>
  );
}
