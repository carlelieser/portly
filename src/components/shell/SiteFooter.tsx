import { Link } from "react-router";

import type { BuildLocation } from "@/features/build/build-location";

import { BuildId } from "./BuildId";
import {
  FOOTER_COLUMNS,
  isExternal,
  type FooterColumn,
  type FooterLink,
} from "./footer-links";
import { GatewayMenu } from "./GatewayMenu";
import { Wordmark } from "./Wordmark";

const LINK_CLASSES =
  "text-muted-foreground transition-colors hover:text-foreground";

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (isExternal(link)) {
    return (
      <a
        href={link.to}
        target="_blank"
        rel="noreferrer"
        className={LINK_CLASSES}
      >
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to} className={LINK_CLASSES}>
      {link.label}
    </Link>
  );
}

function FooterColumnNav({ column }: { column: FooterColumn }) {
  return (
    <nav aria-label={column.title} className="space-y-3">
      <h2 className="text-xs font-medium tracking-wide text-foreground uppercase">
        {column.title}
      </h2>
      <ul className="space-y-2">
        {column.links.map((link) => (
          <li key={link.label}>
            <FooterLinkItem link={link} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter({ location }: { location: BuildLocation }) {
  return (
    <footer className="border-t text-sm">
      <div className="mx-auto grid max-w-6xl grid-cols-3 gap-x-6 gap-y-10 px-4 py-12 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-6">
        <div className="col-span-3 space-y-3 md:col-span-1">
          <Wordmark />
          <p className="max-w-xs text-muted-foreground">
            A decentralized tracker for community game ports.
          </p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <FooterColumnNav key={column.title} column={column} />
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p>Open source under the MIT license.</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <BuildId location={location} />
            <GatewayMenu location={location} />
          </div>
        </div>
      </div>
    </footer>
  );
}
