import { useMemo } from "react";

import { usePreferences } from "@/features/preferences/preferences-context";

import { effectiveCuration, type Curation } from "./curation";

export function useCuration(): Curation {
  const preferences = usePreferences();
  return useMemo(() => effectiveCuration(preferences), [preferences]);
}
