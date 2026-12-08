import { ArrowRight } from "lucide-react";
import { useReducedMotionConfig } from "motion/react";
import { Link } from "react-router";

import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { Button } from "@/components/ui/button";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { DotPattern } from "@/components/ui/dot-pattern";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { cn } from "@/lib/cn";

const HERO_ACTION_CLASSES = "h-12 w-full rounded-full px-8 text-base";

const HERO_PLATFORMS = ["Switch", "Linux", "Android", "the web", "macOS"];

/** Full-bleed hero: the background spans the viewport, content stays centred. */
export function Hero() {
  const reduceMotion = useReducedMotionConfig();
  return (
    <section className="relative mx-[calc(50%-50vw)] -mt-10 flex min-h-[70vh] flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center md:min-h-[80vh]">
      <DotPattern
        width={20}
        height={20}
        cr={1.25}
        glow={!reduceMotion}
        className="[mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] text-primary/70"
      />
      <div className="relative rounded-full border bg-background/60 px-4 py-1 text-sm backdrop-blur">
        <AnimatedShinyText>
          Decentralized · Free · Open source
        </AnimatedShinyText>
      </div>
      <h1 className="relative max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
        Community port progress, tracked for{" "}
        <DiaTextReveal
          text={HERO_PLATFORMS}
          textColor="var(--link)"
          repeat
          repeatDelay={1.2}
        />
      </h1>
      <p className="relative max-w-xl text-lg text-muted-foreground">
        See which ports are playable, what's broken, and what changed, straight
        from the people building and playing them.
      </p>
      {/* Equal columns keep both calls to action the same size. The primary
          action sits on the right, and on top when the buttons stack. */}
      <div className="relative grid w-full gap-3 sm:w-auto sm:grid-cols-2">
        <Button
          variant="secondary"
          size="lg"
          className={HERO_ACTION_CLASSES}
          asChild
        >
          <Link to="/submit">Submit a report</Link>
        </Button>
        <RainbowButton
          size="lg"
          className={cn(HERO_ACTION_CLASSES, "order-first sm:order-none")}
          asChild
        >
          <Link to="/reports">
            Browse ports <ArrowRight aria-hidden="true" />
          </Link>
        </RainbowButton>
      </div>
    </section>
  );
}
