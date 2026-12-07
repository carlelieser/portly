import { useEffect, useState } from "react";

import { useFeedStore } from "@/features/feed/feed-context";
import type { Subscription } from "@/features/preferences/preferences";
import { errorMessage } from "@/lib/error-message";

import { fetchSubscription } from "./list-sync";

export type AuthorList =
  | { status: "loading" }
  | { status: "none" }
  | { status: "found"; subscription: Subscription }
  | { status: "error"; message: string };

/** Someone's published Portly lists, looked up while `isActive`. */
export function useAuthorList(pubkey: string, isActive: boolean): AuthorList {
  const store = useFeedStore();
  const [list, setList] = useState<AuthorList>({ status: "loading" });
  useEffect(() => {
    if (!isActive) return;
    let isCurrent = true;
    setList({ status: "loading" });
    fetchSubscription(store, pubkey).then(
      (subscription) =>
        isCurrent &&
        setList(
          subscription ? { status: "found", subscription } : { status: "none" },
        ),
      (error: unknown) =>
        isCurrent && setList({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      isCurrent = false;
    };
  }, [store, pubkey, isActive]);
  return list;
}
