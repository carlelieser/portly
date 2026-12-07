export interface RelayCounts {
  connected: number;
  total: number;
}

export type RelayHealth = "unconfigured" | "healthy" | "degraded" | "offline";

const HEALTHY_MINIMUM = 3;

export function relayHealth({ connected, total }: RelayCounts): RelayHealth {
  if (total === 0) return "unconfigured";
  if (connected === 0) return "offline";
  return connected >= Math.min(HEALTHY_MINIMUM, total) ? "healthy" : "degraded";
}
