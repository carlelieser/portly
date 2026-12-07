import { useMemo, type ReactNode } from "react";

import { BlurFade } from "@/components/ui/blur-fade";
import { useCuration } from "@/features/curation/use-curation";
import { useFeed } from "@/features/feed/feed-context";
import { FeaturedPort } from "@/features/landing/FeaturedPort";
import { FinalCta } from "@/features/landing/FinalCta";
import { Hero } from "@/features/landing/Hero";
import { HowItWorks } from "@/features/landing/HowItWorks";
import {
  featuredPort,
  landingStats,
  latestPorts,
} from "@/features/landing/landing-data";
import { LatestMarquee } from "@/features/landing/LatestMarquee";
import { Mirrors } from "@/features/landing/Mirrors";
import { StatsStrip } from "@/features/landing/StatsStrip";
import { usePageMeta } from "@/features/seo/use-page-meta";

function Reveal({ children }: { children: ReactNode }) {
  return (
    <BlurFade inView className="py-12 md:py-24">
      {children}
    </BlurFade>
  );
}

export function LandingPage() {
  usePageMeta({ title: "Community game port tracker" });
  const feed = useFeed();
  const isUnreachable =
    !feed.isLoading && feed.relays.every((relay) => !relay.isConnected);
  const hasData = feed.reports.length > 0;
  const stats = useMemo(() => landingStats(feed), [feed]);
  const { trusted } = useCuration();
  const ports = useMemo(() => latestPorts(feed, trusted), [feed, trusted]);
  const featured = useMemo(
    () => featuredPort(feed, { trusted }),
    [feed, trusted],
  );
  const isMarqueeHidden = isUnreachable && !hasData;

  return (
    <div>
      <Hero />
      <StatsStrip
        stats={feed.isLoading && !hasData ? null : stats}
        isUnreachable={isUnreachable}
      />
      {isMarqueeHidden ? null : (
        <Reveal>
          <LatestMarquee ports={ports} isLoading={feed.isLoading} />
        </Reveal>
      )}
      <Reveal>
        <HowItWorks />
      </Reveal>
      {featured ? (
        <Reveal>
          <FeaturedPort port={featured} />
        </Reveal>
      ) : null}
      <Reveal>
        <Mirrors />
      </Reveal>
      <Reveal>
        <FinalCta />
      </Reveal>
    </div>
  );
}
