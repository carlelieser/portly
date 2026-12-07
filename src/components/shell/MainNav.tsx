import { NavLink } from "react-router";

import { NAV_ITEMS } from "@/app/navigation";
import { cn } from "@/lib/cn";

interface MainNavProps {
  className?: string;
  onNavigate?: () => void;
}

export function MainNav({ className, onNavigate }: MainNavProps) {
  return (
    <nav aria-label="Main" className={className}>
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "rounded-md px-3 py-2 text-sm transition-colors hover:text-foreground",
              isActive
                ? "text-foreground underline decoration-link decoration-2 underline-offset-8"
                : "text-muted-foreground",
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
