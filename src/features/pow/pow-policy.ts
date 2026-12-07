const DEFAULT_BITS = 16;
const DEFAULT_NEW_AUTHOR_BITS = 20;
export const NEW_AUTHOR_REPORT_COUNT = 3;

function bitsFrom(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const bits = Number(value);
  return Number.isInteger(bits) && bits >= 0 && bits <= 32 ? bits : fallback;
}

export interface PowPolicy {
  bits: number;
  newAuthorBits: number;
}

// Builds may lower these with VITE_POW_BITS / VITE_POW_NEW_AUTHOR_BITS (E2E tests do).
export const POW_POLICY: PowPolicy = {
  bits: bitsFrom(import.meta.env?.VITE_POW_BITS, DEFAULT_BITS),
  newAuthorBits: bitsFrom(
    import.meta.env?.VITE_POW_NEW_AUTHOR_BITS,
    DEFAULT_NEW_AUTHOR_BITS,
  ),
};

export function requiredBits(
  knownReports: number,
  policy: PowPolicy = POW_POLICY,
): number {
  return knownReports < NEW_AUTHOR_REPORT_COUNT
    ? Math.max(policy.bits, policy.newAuthorBits)
    : policy.bits;
}
