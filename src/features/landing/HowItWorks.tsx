import { History, PenLine, ShieldCheck, Users } from "lucide-react";

import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

import {
  HistoryExample,
  ReportExample,
  SourceExample,
  TrustExample,
} from "./HowItWorksVisuals";

export function HowItWorks() {
  return (
    <section className="space-y-8" aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="text-center text-3xl font-semibold">
        How it works
      </h2>
      {/* Tall enough that the hover lift clears each card's background. */}
      <BentoGrid className="auto-rows-[22rem]">
        <BentoCard
          name="Anyone can report progress"
          className="md:col-span-2"
          Icon={PenLine}
          description="Developers and players post a port's status, what changed, and a link to its source. No account needed."
          href="#/submit"
          cta="Submit a report"
          background={<ReportExample />}
        />
        <BentoCard
          name="See where it stands"
          className="md:col-span-1"
          Icon={History}
          description="The newest report sets each port's status, and its history shows how it got there."
          href="#/reports"
          cta="Browse ports"
          background={<HistoryExample />}
        />
        <BentoCard
          name="Links to source, not files"
          className="md:col-span-1"
          Icon={ShieldCheck}
          description="Reports link to a project's code, wherever it's hosted, so you can check it yourself. Links to game files are refused."
          href="#/about"
          cta="Read more"
          background={<SourceExample />}
        />
        <BentoCard
          name="You decide whose reports count"
          className="md:col-span-2"
          Icon={Users}
          description="Trust people you know, mute ones you don't, or follow lists others publish. Nobody decides for everyone."
          href="#/settings?tab=curation"
          cta="Set up filtering"
          background={<TrustExample />}
        />
      </BentoGrid>
    </section>
  );
}
