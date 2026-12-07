import { PROTOCOL_URLS } from "@/lib/protocols";

import { REPO_URL } from "./GitHubLink";

export interface FooterLink {
  label: string;
  /** An in-app route, or an absolute URL that opens in a new tab. */
  to: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Reports", to: "/reports" },
      { label: "Submit", to: "/submit" },
      { label: "About", to: "/about" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", to: REPO_URL },
      { label: "Mirror it", to: "/about#mirror" },
      { label: "Settings", to: "/settings" },
    ],
  },
  {
    title: "Built on",
    links: [
      { label: "IPFS", to: PROTOCOL_URLS.IPFS },
      { label: "Arweave", to: PROTOCOL_URLS.Arweave },
      { label: "Nostr", to: PROTOCOL_URLS.Nostr },
    ],
  },
];

export function isExternal(link: FooterLink): boolean {
  return /^https?:\/\//.test(link.to);
}
