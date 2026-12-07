import { useEffect } from "react";

import { useFeedStore } from "@/features/feed/feed-context";
import { usePreferencesStore } from "@/features/preferences/preferences-context";

import { saveSubscription } from "./curation";
import { fetchSubscription } from "./list-sync";

/** Fetches the latest version of each subscribed list once relays are set. */
export function useRefreshSubscriptions(): void {
  const preferences = usePreferencesStore();
  const store = useFeedStore();
  useEffect(() => {
    let isCurrent = true;
    for (const { pubkey } of preferences.getSnapshot().subscriptions) {
      void fetchSubscription(store, pubkey).then((subscription) => {
        if (!isCurrent || !subscription) return;
        preferences.update((current) =>
          saveSubscription(current, { subscription, isNew: false }),
        );
      });
    }
    return () => {
      isCurrent = false;
    };
  }, [preferences, store]);
}
