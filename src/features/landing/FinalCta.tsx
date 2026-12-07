import { Link } from "react-router";

import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/30 px-6 py-16 text-center">
      <h2 className="text-3xl font-semibold">Know how a port is going?</h2>
      <Button size="lg" asChild>
        <Link to="/submit">Submit a report</Link>
      </Button>
    </section>
  );
}
