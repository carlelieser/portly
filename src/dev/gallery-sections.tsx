import { useRef, useState, type ReactNode } from "react";
import { Boxes, Globe, Radio, Shield } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { AnimatedList } from "@/components/ui/animated-list";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { AvatarCircles } from "@/components/ui/avatar-circles";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { ConfettiButton } from "@/components/ui/confetti";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Marquee } from "@/components/ui/marquee";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal";
import { WordRotate } from "@/components/ui/word-rotate";
import { Button } from "@/components/ui/button";
import { PORT_STATUSES } from "@/features/reports/status";
import { StatusBadge } from "@/features/reports/StatusBadge";

const SAMPLE_GAMES = [
  "Sonic Mania",
  "Super Metroid",
  "Ocarina",
  "Perfect Dark",
  "Jak II",
];
const SAMPLE_PLATFORMS = ["Switch", "Linux", "Android", "Web"];

function identicon(seed: string): string {
  const hue =
    [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="hsl(${hue} 70% 55%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const SAMPLE_AUTHORS = ["a1", "b2", "c3", "d4"].map((seed) => ({
  imageUrl: identicon(seed),
  profileUrl: "#",
}));

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3" data-testid={`gallery-${title}`}>
      <h2 className="font-mono text-sm text-muted-foreground">{title}</h2>
      <div className="relative overflow-hidden rounded-xl border p-6">
        {children}
      </div>
    </section>
  );
}

export function HeroEffects() {
  return (
    <div className="relative flex h-56 flex-col items-center justify-center gap-4">
      <AnimatedGridPattern className="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]" />
      <AnimatedShinyText>✦ Decentralized · Open · Permanent</AnimatedShinyText>
      <div className="flex items-baseline gap-2 text-3xl font-bold">
        Tracked for <WordRotate words={SAMPLE_PLATFORMS} />
      </div>
      <ShimmerButton>Browse ports</ShimmerButton>
    </div>
  );
}

export function DataEffects() {
  const [progress, setProgress] = useState(40);
  return (
    <div className="flex flex-wrap items-center gap-10">
      <span className="text-4xl font-semibold">
        <NumberTicker value={1284} />
      </span>
      <AvatarCircles numPeople={3} avatarUrls={SAMPLE_AUTHORS} />
      <AnimatedCircularProgressBar
        value={progress}
        gaugePrimaryColor="var(--primary)"
        gaugeSecondaryColor="var(--muted)"
      />
      <Button
        variant="outline"
        onClick={() => setProgress((value) => (value + 20) % 120)}
      >
        Advance
      </Button>
      <ConfettiButton>Confetti</ConfettiButton>
    </div>
  );
}

export function ListEffects() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Marquee pauseOnHover className="[--duration:20s]">
        {SAMPLE_GAMES.map((game) => (
          <div key={game} className="rounded-lg border px-4 py-2 text-sm">
            {game}
          </div>
        ))}
      </Marquee>
      <AnimatedList delay={1200}>
        {SAMPLE_GAMES.slice(0, 3).map((game) => (
          <div key={game} className="w-64 rounded-lg border px-4 py-2 text-sm">
            New report: {game}
          </div>
        ))}
      </AnimatedList>
    </div>
  );
}

export function CardEffects() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <BlurFade>
        <div className="relative rounded-xl border p-6">
          Featured port with border beam
          <BorderBeam size={80} />
        </div>
      </BlurFade>
      <div className="relative flex h-32 items-center justify-center rounded-xl border">
        <DotPattern className="[mask-image:radial-gradient(160px_circle_at_center,white,transparent)]" />
        <span className="relative text-sm text-muted-foreground">
          Empty state
        </span>
      </div>
    </div>
  );
}

const BENTO_CELLS = [
  {
    name: "Signed reports",
    Icon: Shield,
    className: "col-span-3 lg:col-span-2",
  },
  { name: "Many relays", Icon: Radio, className: "col-span-3 lg:col-span-1" },
  {
    name: "Permanent archive",
    Icon: Boxes,
    className: "col-span-3 lg:col-span-1",
  },
  {
    name: "You choose the filter",
    Icon: Globe,
    className: "col-span-3 lg:col-span-2",
  },
];

export function BentoEffects() {
  return (
    <BentoGrid className="lg:grid-rows-2">
      {BENTO_CELLS.map((cell) => (
        <BentoCard
          key={cell.name}
          {...cell}
          description="Placeholder copy"
          href="#"
          cta="Learn more"
          background={<div />}
        />
      ))}
    </BentoGrid>
  );
}

export function BeamEffects() {
  const containerRef = useRef<HTMLDivElement>(null);
  const browserRef = useRef<HTMLDivElement>(null);
  const relayRef = useRef<HTMLDivElement>(null);
  const node = "z-10 rounded-full border bg-background px-3 py-2 text-xs";
  return (
    <div
      ref={containerRef}
      className="relative flex h-24 items-center justify-between px-6"
    >
      <div ref={browserRef} className={node}>
        Browser
      </div>
      <div ref={relayRef} className={node}>
        Relay
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={browserRef}
        toRef={relayRef}
      />
    </div>
  );
}

export function TerminalEffects() {
  return (
    <Terminal>
      <TypingAnimation>&gt; ipfs://bafy…x3k</TypingAnimation>
      <AnimatedSpan>✔ https://bafy…x3k.ipfs.dweb.link</AnimatedSpan>
      <AnimatedSpan>✔ https://portlyapp.eth.limo</AnimatedSpan>
    </Terminal>
  );
}

export function StatusBadges() {
  return (
    <div className="space-y-3">
      {(["sm", "lg"] as const).map((size) => (
        <div key={size} className="flex flex-wrap gap-2">
          {PORT_STATUSES.map((status) => (
            <StatusBadge key={status} status={status} size={size} />
          ))}
        </div>
      ))}
    </div>
  );
}
