import { useMemo, type CSSProperties } from "react";

import { cn } from "@/lib/cn";

interface MeteorsProps {
  number?: number;
  minDelay?: number;
  maxDelay?: number;
  minDuration?: number;
  maxDuration?: number;
  angle?: number;
  className?: string;
}

// Magic UI meteors (https://magicui.design/docs/components/meteors), with
// styles computed once per render setup instead of in an effect.
export function Meteors({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}: MeteorsProps) {
  const styles = useMemo(
    () =>
      Array.from({ length: number }, () => ({
        "--angle": `${-angle}deg`,
        top: "-5%",
        left: `${Math.floor(Math.random() * 100)}%`,
        animationDelay: `${Math.random() * (maxDelay - minDelay) + minDelay}s`,
        animationDuration: `${Math.floor(Math.random() * (maxDuration - minDuration) + minDuration)}s`,
      })) as CSSProperties[],
    [number, minDelay, maxDelay, minDuration, maxDuration, angle],
  );

  return styles.map((style, index) => (
    <span
      key={index}
      style={style}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute size-0.5 rotate-(--angle) animate-meteor rounded-full bg-zinc-500 shadow-[0_0_0_1px_#ffffff10] motion-reduce:hidden",
        className,
      )}
    >
      <span className="pointer-events-none absolute top-1/2 -z-10 h-px w-12.5 -translate-y-1/2 bg-linear-to-r from-zinc-500 to-transparent" />
    </span>
  ));
}
