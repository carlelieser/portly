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
  count: number;
  isCompact: boolean;
  container: RefObject<HTMLDivElement | null>;
  browser: RefObject<HTMLDivElement | null>;
  archive: RefObject<HTMLDivElement | null>;
}

function RelayNode(props: RelayNodeProps) {
  const { index, count, isCompact, container, browser, archive } = props;
  const relay = useRef<HTMLDivElement>(null);
  return (
    <>
      <Node
        ref={relay}
        label={`Relay ${index + 1} of ${count}`}
        className={cn("[&_svg]:size-4", isCompact ? "size-8" : "size-9")}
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

interface RelayDiagramProps {
  className?: string;
  /** Three smaller relays, for tight spaces such as a bento card. */
  isCompact?: boolean;
}

/** Browser publishes to several relays; an archive copies from them. */
export function RelayDiagram({
  className,
  isCompact = false,
}: RelayDiagramProps) {
  const count = isCompact ? 3 : RELAY_COUNT;
  const container = useRef<HTMLDivElement>(null);
  const browser = useRef<HTMLDivElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={container}
      className={cn(
        "relative flex items-center justify-between px-10",
        className,
      )}
    >
      <Node ref={browser} label="Your browser">
        <Laptop />
      </Node>
      <div className={cn("flex flex-col", isCompact ? "gap-2" : "gap-3")}>
        {Array.from({ length: count }, (_, index) => (
          <RelayNode
            key={index}
            index={index}
            count={count}
            isCompact={isCompact}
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
