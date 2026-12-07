import { Archive, Filter, PenLine, RadioTower } from "lucide-react";

import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { Switch } from "@/components/ui/switch";

import { RelayDiagram } from "./RelayDiagram";

const SAMPLE_EVENT = `{
  "kind": 30078,
  "tags": [
    ["d", "portly:v1:sonic-mania:switch:mania-decomp"],
    ["status", "playable"],
    ["nonce", "73215", "16"]
  ],
  "content": "{\\"title\\":\\"Act 2 audio fixed\\"}",
  "pubkey": "3bf0c63f…",
  "sig": "908a15e4…"
}`;

function SampleEvent() {
  return (
    <pre className="absolute top-4 right-4 left-4 h-32 overflow-hidden rounded-lg border bg-muted/50 [mask-image:linear-gradient(to_bottom,white_60%,transparent)] p-4 font-mono text-xs leading-relaxed text-muted-foreground">
      {SAMPLE_EVENT}
    </pre>
  );
}

const FILTER_ROWS = [
  { label: "Trusted: speedrun-community", isOn: true },
  { label: "Muted: known spammers", isOn: true },
  { label: "Trusted: my friends", isOn: false },
];

function FilterMock() {
  return (
    <ul className="absolute top-4 right-6 left-6 space-y-2" aria-hidden="true">
      {FILTER_ROWS.map((row) => (
        <li
          key={row.label}
          className="flex items-center justify-between rounded-lg border bg-background px-3 py-1.5 text-sm"
        >
          {row.label}
          <Switch checked={row.isOn} tabIndex={-1} />
        </li>
      ))}
    </ul>
  );
}

const SNAPSHOTS = ["Dec 7", "Dec 6", "Dec 5"];

function ArchiveMock() {
  return (
    <ul
      className="absolute top-4 right-6 left-6 space-y-2 [mask-image:linear-gradient(to_bottom,white_50%,transparent)] font-mono text-xs text-muted-foreground"
      aria-hidden="true"
    >
      {SNAPSHOTS.map((day) => (
        <li
          key={day}
          className="flex justify-between rounded-lg border bg-background px-3 py-2"
        >
          <span>{day} snapshot</span>
          <span>ar://…</span>
        </li>
      ))}
    </ul>
  );
}

export function HowItWorks() {
  return (
    <section className="space-y-8" aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="text-center text-3xl font-semibold">
        How it works
      </h2>
      {/* Tall enough that the hover lift clears each card's background. */}
      <BentoGrid className="auto-rows-[22rem]">
        <BentoCard
          name="Signed reports"
          className="md:col-span-2"
          Icon={PenLine}
          description="Every report is signed by its author's key, so nobody can forge or quietly edit it."
          href="#/about"
          cta="Learn more"
          background={<SampleEvent />}
        />
        <BentoCard
          name="Many relays"
          className="md:col-span-1"
          Icon={RadioTower}
          description="Reports go to several independent relays at once. Losing one loses nothing."
          href="#/about"
          cta="Learn more"
          background={
            <RelayDiagram
              isCompact
              className="absolute top-4 right-0 left-0 h-28"
            />
          }
        />
        <BentoCard
          name="Permanent archive"
          className="md:col-span-1"
          Icon={Archive}
          description="A daily copy of every report is written to Arweave, where it stays."
          href="#/about"
          cta="Learn more"
          background={<ArchiveMock />}
        />
        <BentoCard
          name="You choose the filter"
          className="md:col-span-2"
          Icon={Filter}
          description="Subscribe to curation lists you trust, or none at all. No one decides for everyone."
          href="#/settings?tab=curation"
          cta="Set up filtering"
          background={<FilterMock />}
        />
      </BentoGrid>
    </section>
  );
}
