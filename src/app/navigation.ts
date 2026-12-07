export interface NavItem {
  to: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/reports", label: "Reports" },
  { to: "/submit", label: "Submit" },
  { to: "/about", label: "About" },
];
