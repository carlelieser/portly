import { toast } from "sonner";

import { useFeedStore } from "@/features/feed/feed-context";
import { useIdentityService } from "@/features/identity/identity-context";
import type { Preferences } from "@/features/preferences/preferences";
import { usePreferencesStore } from "@/features/preferences/preferences-context";
import { shortNpub } from "@/features/reports/npub";
import { errorMessage } from "@/lib/error-message";

import { setStanding, type AuthorStanding } from "./curation";
import { publishLists } from "./list-sync";

const CONFIRMATIONS: Record<AuthorStanding, string> = {
  trusted: "Trusted: their reports now set a port's status",
  muted: "Muted: their reports are hidden",
  neutral: "Removed from your lists",
};

export interface CurationActions {
  setAuthorStanding: (pubkey: string, standing: AuthorStanding) => void;
  setPublishLists: (isOn: boolean) => void;
}

export function useCurationActions(): CurationActions {
  const preferences = usePreferencesStore();
  const store = useFeedStore();
  const identity = useIdentityService();

  const share = async (current: Preferences) => {
    if (!current.publishLists) return;
    try {
      await publishLists(current, { store, signer: identity.signer() });
    } catch (error) {
      toast.error(`Couldn't share your lists: ${errorMessage(error)}`);
    }
  };

  const setAuthorStanding = (pubkey: string, standing: AuthorStanding) => {
    const before = preferences.getSnapshot();
    preferences.update((current) => setStanding(current, { pubkey, standing }));
    void share(preferences.getSnapshot());
    const undo = () => {
      preferences.update((current) => ({
        ...current,
        trusted: before.trusted,
        muted: before.muted,
      }));
      void share(preferences.getSnapshot());
    };
    toast(CONFIRMATIONS[standing], {
      description: shortNpub(pubkey),
      action: { label: "Undo", onClick: undo },
    });
  };

  const setPublishLists = (isOn: boolean) => {
    preferences.update((current) => ({ ...current, publishLists: isOn }));
    void share(preferences.getSnapshot());
  };

  return { setAuthorStanding, setPublishLists };
}
