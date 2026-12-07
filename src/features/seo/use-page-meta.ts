import { useEffect } from "react";

import { applyPageMeta, type PageMeta } from "./page-meta";

/** Sets the document title and description while the page is shown. */
export function usePageMeta({ title, description }: PageMeta): void {
  useEffect(() => {
    applyPageMeta({ title, description });
  }, [title, description]);
}
