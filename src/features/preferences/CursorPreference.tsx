import { useReducedMotion } from "motion/react";

import { SmoothCursor } from "@/components/ui/smooth-cursor";

import { usePreferences } from "./preferences-context";

/** Shows the smooth cursor when it's switched on and motion is allowed. */
export function CursorPreference() {
  const { smoothCursor, reduceMotion } = usePreferences();
  const isSystemReduced = useReducedMotion() ?? false;
  if (!smoothCursor || reduceMotion || isSystemReduced) return null;
  return <SmoothCursor />;
}
