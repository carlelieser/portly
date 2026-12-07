import { useEffect } from "react";
import { useLocation } from "react-router";

import {
  HowItWorksSection,
  Moderation,
  WhatItIs,
  WhatItIsnt,
} from "@/features/about/AboutSections";
import { Faq } from "@/features/about/Faq";
import { MirrorSection } from "@/features/about/MirrorSection";

function useScrollToAnchor() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
}

export function AboutPage() {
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
      <WhatItIsnt />
      <HowItWorksSection />
      <Moderation />
      <MirrorSection />
      <Faq />
    </article>
  );
}
