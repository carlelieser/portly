import { Check } from "lucide-react";

import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/terminal";
import { mirrorsFor, servedCid } from "@/features/build/build-location";
import { useBuildLocation } from "@/features/build/use-build-location";

const POINTS = [
  "The app is a static bundle on IPFS and Arweave, addressed by its content hash.",
  "Reports live on independent Nostr relays, not on a Portly server.",
  "Anyone can pin a copy and serve it from their own gateway or domain.",
];

function useMirrorAddresses(): string[] {
  const location = useBuildLocation();
  const cid = servedCid(location);
  const urls = mirrorsFor(location).map((mirror) => mirror.url);
  return cid ? [`ipfs://${cid}`, ...urls] : urls;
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
