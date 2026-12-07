import { useEffect, useState } from "react";

import {
  cidFromIpfsPath,
  detectBuildLocation,
  type BuildLocation,
} from "./build-location";

const lookups = new Map<string, Promise<string | null>>();

/**
 * Asks the host which CID it serves. IPFS gateways, including eth.limo and
 * DNSLink gateways, answer with an `X-Ipfs-Path` header; other hosts don't.
 */
export function fetchServedCid(href: string): Promise<string | null> {
  const page = href.split("#")[0]!;
  let lookup = lookups.get(page);
  if (!lookup) {
    lookup = fetch(page, { method: "HEAD", cache: "no-store" })
      .then((response) => cidFromIpfsPath(response.headers.get("x-ipfs-path")))
      // Hosts that aren't gateways may refuse HEAD; no CID is the answer then.
      .catch(() => null);
    lookups.set(page, lookup);
  }
  return lookup;
}

/** Where this copy is served from, with the CID filled in once known. */
export function useBuildLocation(): BuildLocation {
  const [location, setLocation] = useState(() =>
    detectBuildLocation(window.location.href),
  );
  const needsCid =
    (location.kind === "ens" || location.kind === "domain") && !location.cid;
  useEffect(() => {
    if (!needsCid) return;
    let isCurrent = true;
    void fetchServedCid(window.location.href).then((cid) => {
      if (isCurrent && cid) {
        setLocation((current) => ({ ...current, cid }) as BuildLocation);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [needsCid]);
  return location;
}
