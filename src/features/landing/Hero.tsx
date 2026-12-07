import { ArrowRight } from "lucide-react";
import { useReducedMotionConfig } from "motion/react";
import { Link } from "react-router";

import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { Button } from "@/components/ui/button";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { Dither } from "@/components/ui/dither";
import { RainbowButton } from "@/components/ui/rainbow-button";

const HERO_ACTION_CLASSES = "h-12 w-full rounded-full px-8 text-base";

const HERO_PLATFORMS = ["Switch", "Linux", "Android", "the web", "macOS"];

export function Hero() {
  // Dither follows only the system setting; this also honors the app's.
  const reduceMotion = useReducedMotionConfig();
  return (
    <section className="relative -mx-4 flex min-h-[70vh] flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center md:min-h-[80vh]">
      <Dither
        pattern="waves"
        colors="var(--primary)"
        intensity={0.75}
        speed={reduceMotion ? 0 : 1}
        interactive
        aria-hidden="true"
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] opacity-70"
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
      {/* Equal columns keep both calls to action the same size. */}
      <div className="relative grid w-full gap-3 sm:w-auto sm:grid-cols-2">
        <RainbowButton size="lg" className={HERO_ACTION_CLASSES} asChild>
          <Link to="/reports">
            Browse ports <ArrowRight aria-hidden="true" />
          </Link>
        </RainbowButton>
        <Button
          variant="secondary"
          size="lg"
          className={HERO_ACTION_CLASSES}
          asChild
        >
          <Link to="/submit">Submit a report</Link>
        </Button>
      </div>
    </section>
  );
}
