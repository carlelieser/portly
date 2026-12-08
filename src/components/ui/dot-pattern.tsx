import type { CSSProperties, RefObject, SVGProps } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/cn";

/**
 * Glowing dots twinkle in this many groups. Animating a handful of groups
 * keeps the compositor to a few layers; one animation per dot created
 * thousands and made the page lag.
 */
export const DOT_GLOW_GROUPS = 6;

interface DotPatternProps extends SVGProps<SVGSVGElement> {
  /** Horizontal spacing between dots. */
  width?: number;
  /** Vertical spacing between dots. */
  height?: number;
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  /** Dot radius. */
  cr?: number;
  className?: string;
  /** Twinkle the dots. Colour follows the text colour. */
  glow?: boolean;
}

interface Dot {
  x: number;
  y: number;
}

function useBoxSize(ref: RefObject<SVGSVGElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const { width, height } = ref.current.getBoundingClientRect();
      setSize({ width, height });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [ref]);
  return size;
}

interface GridSpec extends Dot {
  width: number;
  height: number;
  cx: number;
  cy: number;
}

function gridDots(
  box: { width: number; height: number },
  { width, height, x, y, cx, cy }: GridSpec,
): Dot[] {
  const cols = Math.ceil(box.width / width);
  const rows = Math.ceil(box.height / height);
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: (i % cols) * width + cx + x,
    y: Math.floor(i / cols) * height + cy + y,
  }));
}

/** Spreads neighbouring dots across groups so the twinkle looks random. */
function glowGroupOf(index: number): number {
  return (Math.imul(index + 1, 2654435761) >>> 0) % DOT_GLOW_GROUPS;
}

function glowStyle(group: number): CSSProperties {
  const duration = 2 + ((group * 7) % 5) * 0.6;
  const delay = -((group * 1.3) % duration);
  return {
    animation: `dot-glow ${duration}s ease-in-out ${delay}s infinite alternate`,
  };
}

function Dots({ dots, r, fill }: { dots: Dot[]; r: number; fill: string }) {
  return dots.map((dot) => (
    <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={r} fill={fill} />
  ));
}

export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
  glow = false,
  ...props
}: DotPatternProps) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const box = useBoxSize(ref);
  const dots = useMemo(
    () => gridDots(box, { width, height, x, y, cx, cy }),
    [box, width, height, x, y, cx, cy],
  );
  const groups = useMemo(() => {
    if (!glow) return [];
    const buckets: Dot[][] = Array.from({ length: DOT_GLOW_GROUPS }, () => []);
    dots.forEach((dot, i) => buckets[glowGroupOf(i)].push(dot));
    return buckets;
  }, [dots, glow]);

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full text-neutral-400/80",
        className,
      )}
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-gradient`}>
          <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      {glow ? (
        groups.map((group, i) => (
          <g key={i} data-glow-group={i} style={glowStyle(i)}>
            <Dots dots={group} r={cr * 1.5} fill={`url(#${id}-gradient)`} />
          </g>
        ))
      ) : (
        <Dots dots={dots} r={cr} fill="currentColor" />
      )}
    </svg>
  );
}
