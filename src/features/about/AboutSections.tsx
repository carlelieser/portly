import { Link } from "react-router";

import { ProtocolLink } from "@/components/ProtocolLink";
import { RelayDiagram } from "@/features/landing/RelayDiagram";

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
      <p>
        Reports link to a project's source code or page, wherever it's hosted,
        for projects that run on your own copy of the game. Links to game files
        are refused.
      </p>
    </ProseSection>
  );
}

export function HowItWorksSection() {
  return (
    <ProseSection title="How it works">
      <p>
        <strong>Anyone can report progress.</strong> Developers and players post
        a port's status, what changed, and a link to its source. There's no
        account: your browser creates a key the first time you submit, and every
        report you send is signed with it, so nobody can forge it or edit it
        after the fact.
      </p>
      <p>
        <strong>The newest report sets the status.</strong> Each port shows its
        current status and the history of reports that led there, so you can see
        what changed and when.
      </p>
      <p>
        <strong>You decide whose reports count.</strong> Trusted authors'
        reports set a port's status for you, and muted authors disappear.
        Moderation, below, explains how.
      </p>
      <h3 className="pt-2 text-lg font-semibold">Under the hood</h3>
      <RelayDiagram className="my-6 h-60 rounded-xl border" />
      <p>
        Reports are <ProtocolLink name="Nostr" /> events. Your browser sends
        each one to several independent relays and reads from all of them, so
        any relay can disappear without losing data. There's no Portly server,
        and the app itself is a static page anyone can host.
      </p>
    </ProseSection>
  );
}

export function Moderation() {
  return (
    <ProseSection title="Moderation">
      <p>
        Every visitor's app checks reports against the same rules: the schema,
        the link rules, a proof-of-work stamp, and a per-author rate limit.
        Reports that fail are ignored.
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
