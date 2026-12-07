import { Link } from "react-router";

import { RainbowButton } from "@/components/ui/rainbow-button";

export function FinalCta() {
  return (
    <section className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/30 px-6 py-16 text-center">
      <h2 className="text-3xl font-semibold">Know how a port is going?</h2>
      <RainbowButton
        size="lg"
        className="h-12 rounded-full px-8 text-base"
        asChild
      >
        <Link to="/submit">Submit a report</Link>
      </RainbowButton>
    </section>
  );
}
