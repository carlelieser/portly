export interface NavItem {
  to: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/reports", label: "Reports" },
  { to: "/submit", label: "Submit" },
  { to: "/about", label: "About" },
];

export interface PlaceholderPageSpec {
  path: string;
  title: string;
  description: string;
  milestone: string;
}

export const PLACEHOLDER_PAGES: PlaceholderPageSpec[] = [
  {
    path: "reports",
    title: "Reports",
    description: "Browse and filter every port's current status.",
    milestone: "M3",
  },
  {
    path: "port/:id",
    title: "Port",
    description: "Everything known about one port and how it got there.",
    milestone: "M5",
  },
  {
    path: "submit",
    title: "Submit a report",
    description: "Create or update a progress report for a port.",
    milestone: "M4",
  },
  {
    path: "settings",
    title: "Settings",
    description: "Identity, relays, curation, and appearance.",
    milestone: "M7",
  },
  {
    path: "about",
    title: "About",
    description: "What Portly is, what it isn't, and how to mirror it.",
    milestone: "M6",
  },
];

export const LANDING_PAGE: PlaceholderPageSpec = {
  path: "/",
  title: "Community port progress, tracked in the open",
  description: "No servers to seize. No company in the middle.",
  milestone: "M6",
};
