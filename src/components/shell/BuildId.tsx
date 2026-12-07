import { KeyText } from "@/components/KeyText";
import { servedCid, type BuildLocation } from "@/features/build/build-location";

/** The content address this copy of Portly is served under. */
export function BuildId({ location }: { location: BuildLocation }) {
  if (location.kind === "arweave") {
    return <KeyText label="Arweave tx" value={location.txId} />;
  }
  if (location.kind === "unknown") {
    return <span className="text-muted-foreground">Local build</span>;
  }
  const cid = servedCid(location);
  return (
    <>
      {location.kind === "ipfs" ? null : (
        <span className="text-muted-foreground">
          Served from {location.name}
        </span>
      )}
      {cid ? <KeyText label="CID" value={cid} /> : null}
    </>
  );
}
