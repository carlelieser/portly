import { Link } from "react-router";

import { RelayDiagram } from "@/features/landing/RelayDiagram";
import { LINK_HOSTS } from "@/features/reports/schema";

import { ProseSection } from "./Prose";

export function WhatItIs() {
  return (
    <ProseSection title="What Portly is">
      <p>
        Portly tracks how community game ports are going: decompilations,
        reimplementations, recompilations, and source ports. Anyone can report a
        port's status, what changed, and what still breaks, and anyone can read
        it.
      </p>
    </ProseSection>
  );
}

export function WhatItIsnt() {
  return (
    <ProseSection title="What Portly isn't">
      <p>
        Portly holds <strong>no files</strong>: no ROMs, no game assets, no
        builds. A report can link only to source code on {LINK_HOSTS.join(", ")}
        , and only for projects that need the player's own legally obtained game
        files.
      </p>
    </ProseSection>
  );
}

export function HowItWorksSection() {
  return (
    <ProseSection title="How it works">
      <RelayDiagram className="my-6 h-60 rounded-xl border" />
      <p>
        <strong>Signed reports.</strong> Each report is a Nostr event signed by
        its author's key. Nobody else can forge it or edit it after the fact.
      </p>
      <p>
        <strong>Many relays.</strong> Your browser sends each report to several
        independent relays and reads from all of them. Any one can disappear
        without losing data.
      </p>
      <p>
        <strong>A permanent archive.</strong> A daily snapshot of every report
        is written to Arweave, so history outlives any relay.
      </p>
    </ProseSection>
  );
}

export function Moderation() {
  return (
    <ProseSection title="Moderation">
      <p>
        Every visitor's app checks reports against the same rules: the schema,
        the source-host list, a proof-of-work stamp, and a per-author rate
        limit. Reports that fail are ignored.
      </p>
      <p>
        Beyond that, <strong>you choose the filter</strong>. Trust authors whose
        reports should set a port's status, mute ones you don't want to see, or
        subscribe to lists that other people publish. Portly ships with no
        default list, so no one decides what everyone sees. Manage yours in{" "}
        <Link to="/settings?tab=curation" className="text-link hover:underline">
          Settings
        </Link>
        .
      </p>
      <p>
        List publishers handle complaints about the authors they curate. If a
        valid complaint reaches one, they mute the author, and everyone who
        subscribes to that list stops seeing the reports.
      </p>
    </ProseSection>
  );
}
