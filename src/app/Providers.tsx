import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { FeedStore } from "@/features/feed/feed-store";
import { FeedProvider } from "@/features/feed/FeedProvider";

interface ProvidersProps {
  children: ReactNode;
  feedStore?: FeedStore;
}

export function Providers({ children, feedStore }: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          <FeedProvider store={feedStore}>{children}</FeedProvider>
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
