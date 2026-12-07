import { useEffect } from "react";
import { useLocation } from "react-router";

import {
  HowItWorksSection,
  Moderation,
  WhatItIs,
} from "@/features/about/AboutSections";
import { Faq } from "@/features/about/Faq";
import { MirrorSection } from "@/features/about/MirrorSection";
import { usePageMeta } from "@/features/seo/use-page-meta";

function useScrollToAnchor() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
}

export function AboutPage() {
  usePageMeta({
    title: "About",
    description:
      "How Portly works: signed reports on Nostr relays, a static app on IPFS and Arweave, and moderation you control.",
  });
  useScrollToAnchor();
  return (
    <article className="mx-auto max-w-3xl space-y-14 py-8">
      <header className="space-y-3">
        <h1 className="text-4xl font-semibold">About Portly</h1>
        <p className="text-lg text-muted-foreground">
          An open record of community port progress that no one can take down.
        </p>
      </header>
      <WhatItIs />
      <HowItWorksSection />
      <Moderation />
      <MirrorSection />
      <Faq />
    </article>
  );
}
