import { Check } from "lucide-react";
import { useMemo } from "react";

import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal";
import {
  detectBuildLocation,
  mirrorsFor,
} from "@/features/build/build-location";

const POINTS = [
  "The app is a static bundle on IPFS and Arweave, addressed by its content hash.",
  "Reports live on independent Nostr relays, not on a Portly server.",
  "Anyone can pin a copy and serve it from their own gateway or domain.",
];

function useMirrorAddresses(): string[] {
  return useMemo(() => {
    const location = detectBuildLocation(window.location.href);
    const urls = mirrorsFor(location).map((mirror) => mirror.url);
    const ipfs = location.kind === "ipfs" ? [`ipfs://${location.cid}`] : [];
    return [...ipfs, ...urls];
  }, []);
}

export function Mirrors() {
  const addresses = useMirrorAddresses();
  return (
    <section
      className="grid items-center gap-10 lg:grid-cols-2"
      aria-labelledby="mirrors"
    >
      <div className="space-y-5">
        <h2 id="mirrors" className="text-3xl font-semibold">
          Can't be taken offline
        </h2>
        <ul className="space-y-3">
          {POINTS.map((point) => (
            <li key={point} className="flex gap-3 text-muted-foreground">
              <Check
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <Terminal className="max-w-full">
        <TypingAnimation>$ open portly</TypingAnimation>
        {addresses.map((address) => (
          <AnimatedSpan key={address} className="text-muted-foreground">
            → {address}
          </AnimatedSpan>
        ))}
      </Terminal>
    </section>
  );
}
