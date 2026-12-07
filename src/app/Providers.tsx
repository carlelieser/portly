import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { FeedStore } from "@/features/feed/feed-store";
import { FeedProvider } from "@/features/feed/FeedProvider";
import type { IdentityService } from "@/features/identity/identity-service";
import { IdentityProvider } from "@/features/identity/IdentityProvider";
import { CursorPreference } from "@/features/preferences/CursorPreference";
import { MotionPreference } from "@/features/preferences/MotionPreference";
import type { PreferencesStore } from "@/features/preferences/preferences-store";
import { PreferencesProvider } from "@/features/preferences/PreferencesProvider";

interface ProvidersProps {
  children: ReactNode;
  feedStore?: FeedStore;
  identityService?: IdentityService;
  preferencesStore?: PreferencesStore;
}

export function Providers({
  children,
  feedStore,
  identityService,
  preferencesStore,
}: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <PreferencesProvider store={preferencesStore}>
        <MotionPreference>
          <CursorPreference />
          <TooltipProvider>
            <FeedProvider store={feedStore}>
              <IdentityProvider service={identityService}>
                {children}
              </IdentityProvider>
            </FeedProvider>
          </TooltipProvider>
        </MotionPreference>
      </PreferencesProvider>
    </ThemeProvider>
  );
}
