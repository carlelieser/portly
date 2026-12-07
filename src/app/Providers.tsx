import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { FeedStore } from "@/features/feed/feed-store";
import { FeedProvider } from "@/features/feed/FeedProvider";
import type { IdentityService } from "@/features/identity/identity-service";
import { IdentityProvider } from "@/features/identity/IdentityProvider";

interface ProvidersProps {
  children: ReactNode;
  feedStore?: FeedStore;
  identityService?: IdentityService;
}

export function Providers({
  children,
  feedStore,
  identityService,
}: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          <FeedProvider store={feedStore}>
            <IdentityProvider service={identityService}>
              {children}
            </IdentityProvider>
          </FeedProvider>
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
