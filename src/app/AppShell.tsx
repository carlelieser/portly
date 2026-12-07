import { Outlet } from "react-router";

import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { Toaster } from "@/components/ui/sonner";
import { detectBuildLocation } from "@/features/build/build-location";
import type { RelayCounts } from "@/features/relays/relay-health";

// Relay connections arrive in M3; until then the shell reports none configured.
const NO_RELAYS: RelayCounts = { connected: 0, total: 0 };

export function AppShell() {
  const location = detectBuildLocation(window.location.href);
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader relays={NO_RELAYS} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-6">
        <Outlet />
      </main>
      <SiteFooter location={location} />
      <Toaster position="bottom-right" />
    </div>
  );
}
