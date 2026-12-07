import { useMemo } from "react";

import { KeyText } from "@/components/KeyText";
import {
  detectBuildLocation,
  mirrorsFor,
  type BuildLocation,
} from "@/features/build/build-location";

import { ProseSection } from "./Prose";

function BuildIdentifier({ location }: { location: BuildLocation }) {
  if (location.kind === "ipfs")
    return <KeyText label="CID" value={location.cid} />;
  if (location.kind === "arweave")
    return <KeyText label="Arweave TX" value={location.txId} />;
  return (
    <p>
      This copy isn't served from IPFS or Arweave, so it has no content address
      to show. Open Portly through a gateway below to see one.
    </p>
  );
}

const PIN_STEPS = [
  "Install an IPFS node, such as IPFS Desktop or Kubo.",
  "Pin the build: ipfs pin add <CID>",
  "Serve it from your own gateway, or point a domain at it with DNSLink.",
];

export function MirrorSection() {
  const location = useMemo(() => detectBuildLocation(window.location.href), []);
  return (
    <ProseSection id="mirror" title="Mirror it">
      <BuildIdentifier location={location} />
      <ul className="space-y-2" aria-label="Gateways">
        {mirrorsFor(location).map((mirror) => (
          <li key={mirror.url}>
            <a
              href={mirror.url}
              rel="noopener noreferrer"
              className="font-mono text-sm text-link hover:underline"
            >
              {mirror.url}
            </a>
          </li>
        ))}
      </ul>
      <ol className="list-decimal space-y-1 pl-5">
        {PIN_STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </ProseSection>
  );
}
