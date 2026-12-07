import { useEffect, useState } from "react";

import { useFeedStore } from "@/features/feed/feed-context";
import { errorMessage } from "@/lib/error-message";

import type { PublishedLists } from "./list-events";
import { fetchDirectory } from "./list-sync";

export type Directory =
  | { status: "loading" }
  | { status: "ready"; lists: PublishedLists[] }
  | { status: "error"; message: string };

/** Every published Portly list on the relays, looked up while `isActive`. */
export function useDirectory(isActive: boolean): Directory {
  const store = useFeedStore();
  const [directory, setDirectory] = useState<Directory>({ status: "loading" });
  useEffect(() => {
    if (!isActive) return;
    let isCurrent = true;
    setDirectory({ status: "loading" });
    fetchDirectory(store).then(
      (lists) => isCurrent && setDirectory({ status: "ready", lists }),
      (error: unknown) =>
        isCurrent &&
        setDirectory({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      isCurrent = false;
    };
  }, [store, isActive]);
  return directory;
}
