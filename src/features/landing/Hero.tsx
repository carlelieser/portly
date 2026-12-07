import { ArrowRight, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router";

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { ShimmerButton } from "@/components/ui/shimmer-button";

const HERO_PLATFORMS = ["Switch", "Linux", "Android", "the web", "macOS"];

export function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative -mx-4 flex min-h-[70vh] flex-col items-center justify-center gap-6 overflow-hidden px-4 text-center md:min-h-[80vh]">
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.12}
        className="[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]"
      />
      <div className="relative rounded-full border bg-background/60 px-4 py-1 text-sm backdrop-blur">
        <AnimatedShinyText className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Decentralized · Open · Permanent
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
        No servers to seize. No company in the middle.
      </p>
      <div className="relative flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <RainbowButton
          size="lg"
          className="h-12 w-full rounded-full text-base sm:w-auto"
          asChild
        >
          <Link to="/reports">
            Browse ports <ArrowRight aria-hidden="true" />
          </Link>
        </RainbowButton>
        <ShimmerButton
          className="w-full sm:w-auto"
          onClick={() => void navigate("/submit")}
        >
          Submit a report
        </ShimmerButton>
      </div>
    </section>
  );
}
