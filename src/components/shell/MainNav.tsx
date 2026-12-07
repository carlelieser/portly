import { NavLink } from "react-router";

import { NAV_ITEMS } from "@/app/navigation";
import { Button } from "@/components/ui/button";

interface MainNavProps {
  className?: string;
  onNavigate?: () => void;
}

export function MainNav({ className, onNavigate }: MainNavProps) {
  return (
    <nav aria-label="Main" className={className}>
      {NAV_ITEMS.map((item) => (
        <Button
          key={item.to}
          variant="ghost"
          // The current page keeps the hover background; NavLink sets aria-current.
          className="justify-start text-muted-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
          asChild
        >
          <NavLink to={item.to} onClick={onNavigate}>
            {item.label}
          </NavLink>
        </Button>
      ))}
    </nav>
  );
}
