import { Archive, Laptop, RadioTower } from "lucide-react";
import { forwardRef, useRef, type ReactNode, type RefObject } from "react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/cn";

const RELAY_COUNT = 4;

const Node = forwardRef<
  HTMLDivElement,
  { label: string; children: ReactNode; className?: string }
>(({ label, children, className }, ref) => (
  <div
    ref={ref}
    title={label}
    className={cn(
      "z-10 flex size-11 items-center justify-center rounded-full border bg-background shadow-sm [&_svg]:size-5",
      className,
    )}
  >
    {children}
    <span className="sr-only">{label}</span>
  </div>
));
Node.displayName = "Node";

interface RelayNodeProps {
  index: number;
  container: RefObject<HTMLDivElement | null>;
  browser: RefObject<HTMLDivElement | null>;
  archive: RefObject<HTMLDivElement | null>;
}

function RelayNode({ index, container, browser, archive }: RelayNodeProps) {
  const relay = useRef<HTMLDivElement>(null);
  return (
    <>
      <Node
        ref={relay}
        label={`Relay ${index + 1} of ${RELAY_COUNT}`}
        className="size-9 [&_svg]:size-4"
      >
        <RadioTower />
      </Node>
      <AnimatedBeam
        containerRef={container}
        fromRef={browser}
        toRef={relay}
        delay={index * 0.2}
      />
      <AnimatedBeam
        containerRef={container}
        fromRef={relay}
        toRef={archive}
        delay={1 + index * 0.2}
      />
    </>
  );
}

/** Browser publishes to several relays; an archive copies from them. */
export function RelayDiagram({ className }: { className?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const browser = useRef<HTMLDivElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={container}
      className={cn(
        "relative flex items-center justify-between px-6",
        className,
      )}
    >
      <Node ref={browser} label="Your browser">
        <Laptop />
      </Node>
      <div className="flex flex-col gap-3">
        {Array.from({ length: RELAY_COUNT }, (_, index) => (
          <RelayNode
            key={index}
            index={index}
            container={container}
            browser={browser}
            archive={archive}
          />
        ))}
      </div>
      <Node ref={archive} label="Permanent archive">
        <Archive />
      </Node>
    </div>
  );
}
