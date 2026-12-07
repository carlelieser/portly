import { Outlet, ScrollRestoration } from "react-router";

import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Toaster } from "@/components/ui/sonner";
import { detectBuildLocation } from "@/features/build/build-location";
import { useRefreshSubscriptions } from "@/features/curation/use-refresh-subscriptions";
import { useFeed } from "@/features/feed/feed-context";

export function AppShell() {
  const location = detectBuildLocation(window.location.href);
  const { relays } = useFeed();
  useRefreshSubscriptions();
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader relays={relays} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-6">
        <Outlet />
      </main>
      <SiteFooter location={location} />
      <Toaster position="bottom-right" />
      <ScrollRestoration getKey={(entry) => entry.pathname} />
    </div>
  );
}
