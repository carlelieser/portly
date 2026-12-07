const GRID = 5;

// Deterministic symmetric 5x5 pattern from a hex public key; no external avatar service.
function cellsFor(hex: string): boolean[] {
  const half = Math.ceil(GRID / 2);
  return Array.from(
    { length: GRID * half },
    (_, i) => parseInt(hex[i % hex.length] ?? "0", 16) % 2 === 0,
  );
}

export function Identicon({
  pubkey,
  className,
}: {
  pubkey: string;
  className?: string;
}) {
  const hue = parseInt(pubkey.slice(-6), 16) % 360;
  const half = Math.ceil(GRID / 2);
  const cells = cellsFor(pubkey);
  const filled = cells.flatMap((isOn, i) => {
    if (!isOn) return [];
    const row = Math.floor(i / half);
    const column = i % half;
    const mirror = GRID - 1 - column;
    return column === mirror
      ? [[column, row]]
      : [
          [column, row],
          [mirror, row],
        ];
  });
  return (
    <svg
      viewBox={`0 0 ${GRID} ${GRID}`}
      className={className}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect width={GRID} height={GRID} fill={`hsl(${hue} 45% 22%)`} />
      {filled.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          fill={`hsl(${hue} 70% 62%)`}
        />
      ))}
    </svg>
  );
}
