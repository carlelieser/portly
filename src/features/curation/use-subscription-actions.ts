import { toast } from "sonner";

import type { Subscription } from "@/features/preferences/preferences";
import { usePreferencesStore } from "@/features/preferences/preferences-context";

import { removeSubscription, saveSubscription } from "./curation";

export interface SubscriptionActions {
  subscribe: (subscription: Subscription) => void;
  unsubscribe: (pubkey: string) => void;
}

export function useSubscriptionActions(): SubscriptionActions {
  const preferences = usePreferencesStore();
  return {
    subscribe: (subscription) => {
      preferences.update((current) =>
        saveSubscription(current, { subscription, isNew: true }),
      );
      toast.success("Subscribed to list");
    },
    unsubscribe: (pubkey) => {
      preferences.update((current) => removeSubscription(current, pubkey));
      toast("Unsubscribed");
    },
  };
}
