import { useEffect, useState } from "react";

import type { FeedStore } from "@/features/feed/feed-store";
import { useFeedStore } from "@/features/feed/feed-context";

import {
  mirrorsFor,
  servedCid,
  type BuildLocation,
  type Mirror,
} from "./build-location";
import { arweaveTxFor, RELEASE_PUBKEY, releaseFilter } from "./release-event";

const lookups = new Map<string, Promise<string | null>>();

/** Asks relays where the release key said this CID lives on Arweave. */
export function fetchArweaveTwin(
  store: FeedStore,
  pubkey: string,
  cid: string,
): Promise<string | null> {
  const key = `${pubkey}:${cid}`;
  let lookup = lookups.get(key);
  if (!lookup) {
    lookup = store
      .query(releaseFilter(pubkey, cid))
      .then((events) => arweaveTxFor(events, pubkey, cid));
    lookups.set(key, lookup);
  }
  return lookup;
}

/** The Arweave ID of the build at `cid`, once relays answer. */
export function useArweaveTwin(
  cid: string | null,
  pubkey: string | null = RELEASE_PUBKEY,
): string | null {
  const store = useFeedStore();
  const [found, setFound] = useState<{ cid: string; txId: string } | null>(
    null,
  );
  useEffect(() => {
    if (!cid || !pubkey) return;
    let isCurrent = true;
    void fetchArweaveTwin(store, pubkey, cid).then((txId) => {
      if (isCurrent && txId) setFound({ cid, txId });
    });
    return () => {
      isCurrent = false;
    };
  }, [store, pubkey, cid]);
  return found && found.cid === cid ? found.txId : null;
}

/** Gateways for this build, including its Arweave copy once known. */
export function useMirrors(location: BuildLocation): Mirror[] {
  return mirrorsFor(location, useArweaveTwin(servedCid(location)));
}
