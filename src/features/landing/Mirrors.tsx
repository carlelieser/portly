import { Check } from "lucide-react";
import type { ReactNode } from "react";

import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal";
import { ProtocolLink } from "@/components/ProtocolLink";
import { servedCid } from "@/features/build/build-location";
import { useBuildLocation } from "@/features/build/use-build-location";
import { useMirrors } from "@/features/build/use-mirrors";

import { mirrorScript, type ScriptLine } from "./mirror-script";

const POINTS: { id: string; content: ReactNode }[] = [
  {
    id: "bundle",
    content: (
      <>
        The app is a static bundle on <ProtocolLink name="IPFS" /> and{" "}
        <ProtocolLink name="Arweave" />, addressed by its content hash.
      </>
    ),
  },
  {
    id: "relays",
    content: (
      <>
        Reports live on independent <ProtocolLink name="Nostr" /> relays, not on
        a Portly server.
      </>
    ),
  },
  {
    id: "pin",
    content:
      "Anyone can pin a copy and serve it from their own gateway or domain.",
  },
];

function useMirrorScript(): ScriptLine[] {
  const location = useBuildLocation();
  const urls = useMirrors(location).map((mirror) => mirror.url);
  return mirrorScript(servedCid(location), urls);
}

function TerminalLine({ line }: { line: ScriptLine }) {
  if (line.kind === "command") {
    return <TypingAnimation duration={25}>{line.text}</TypingAnimation>;
  }
  return (
    <AnimatedSpan className="text-muted-foreground">{line.text}</AnimatedSpan>
  );
}

export function Mirrors() {
  const script = useMirrorScript();
  return (
    <section
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2"
      aria-labelledby="mirrors"
    >
      <div className="space-y-5">
        <h2 id="mirrors" className="text-3xl font-semibold">
          Can't be taken offline
        </h2>
        <ul className="space-y-3">
          {POINTS.map((point) => (
            <li key={point.id} className="flex gap-3 text-muted-foreground">
              <Check
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{point.content}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* The CID and Arweave copy arrive after load; a new script replays. */}
      <Terminal
        key={script.map((line) => line.text).join("\n")}
        className="max-w-full"
      >
        {script.map((line) => (
          <TerminalLine key={line.text} line={line} />
        ))}
      </Terminal>
    </section>
  );
}
