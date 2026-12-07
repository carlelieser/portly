import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";

import { usePreferences } from "./preferences-context";

/** Applies the "Reduce motion" setting on top of the system preference. */
export function MotionPreference({ children }: { children: ReactNode }) {
  const { reduceMotion } = usePreferences();
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      {children}
    </MotionConfig>
  );
}
