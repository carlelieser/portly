import { Settings } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import type { RelayConnection } from "@/features/feed/feed-store";

import { GitHubLink } from "./GitHubLink";
import { MainNav } from "./MainNav";
import { MobileNav } from "./MobileNav";
import { RelayStatus } from "./RelayStatus";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

export function SiteHeader({ relays }: { relays: RelayConnection[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 md:px-6">
        <MobileNav />
        <Wordmark />
        <MainNav className="ml-6 hidden items-center gap-1 md:flex" />
        <div className="ml-auto flex items-center gap-1">
          <RelayStatus relays={relays} />
          <ThemeToggle />
          <GitHubLink />
          <Button variant="ghost" size="icon" asChild>
            <Link to="/settings" aria-label="Settings">
              <Settings />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
