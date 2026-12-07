import type { ReactNode } from "react";

import { KeyText } from "@/components/KeyText";
import { ProtocolLink } from "@/components/ProtocolLink";
import { servedCid, type BuildLocation } from "@/features/build/build-location";
import { useBuildLocation } from "@/features/build/use-build-location";
import { useMirrors } from "@/features/build/use-mirrors";

import { ProseSection } from "./Prose";

function BuildIdentifier({ location }: { location: BuildLocation }) {
  const cid = servedCid(location);
  if (cid) return <KeyText label="CID" value={cid} />;
  if (location.kind === "arweave")
    return <KeyText label="Arweave TX" value={location.txId} />;
  return (
    <p>
      This copy isn't served from <ProtocolLink name="IPFS" /> or{" "}
      <ProtocolLink name="Arweave" />, so it has no content address to show.
      Open Portly through a gateway below to see one.
    </p>
  );
}

const PIN_STEPS: { id: string; text: ReactNode; command?: string }[] = [
  {
    id: "install",
    text: (
      <>
        Install an <ProtocolLink name="IPFS" /> node, such as IPFS Desktop or
        Kubo.
      </>
    ),
  },
  { id: "pin", text: "Pin the build:", command: "ipfs pin add <CID>" },
  {
    id: "serve",
    text: "Serve it from your own gateway, or point a domain at it with DNSLink.",
  },
];

export function MirrorSection() {
  const location = useBuildLocation();
  const mirrors = useMirrors(location);
  return (
    <ProseSection id="mirror" title="Mirror it">
      <BuildIdentifier location={location} />
      <ul className="space-y-2" aria-label="Gateways">
        {mirrors.map((mirror) => (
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
        {PIN_STEPS.map(({ id, text, command }) => (
          <li key={id}>
            {text}{" "}
            {command ? (
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                {command}
              </code>
            ) : null}
          </li>
        ))}
      </ol>
    </ProseSection>
  );
}
