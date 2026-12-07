export const SITE_NAME = "Portly";

export const DEFAULT_DESCRIPTION =
  "A decentralized tracker for community game ports. See which ports are playable, what's broken, and what changed, straight from the people building and playing them.";

export interface PageMeta {
  /** The page's own name, such as "Reports". Omit on the home page. */
  title?: string;
  description?: string;
}

/** "Portly | Reports", or the bare site name on the home page. */
export function documentTitle(title?: string): string {
  return title ? `${SITE_NAME} | ${title}` : SITE_NAME;
}

type MetaKey = { name: string } | { property: string };

function metaTag(key: MetaKey): HTMLMetaElement {
  const [attribute, value] =
    "name" in key ? ["name", key.name] : ["property", key.property];
  const existing = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${value}"]`,
  );
  if (existing) return existing;
  const created = document.createElement("meta");
  created.setAttribute(attribute, value);
  document.head.append(created);
  return created;
}

/** Writes the page's title and description, plus their social-card copies. */
export function applyPageMeta({ title, description }: PageMeta): void {
  const fullTitle = documentTitle(title);
  const text = description ?? DEFAULT_DESCRIPTION;
  document.title = fullTitle;
  metaTag({ name: "description" }).content = text;
  metaTag({ property: "og:title" }).content = fullTitle;
  metaTag({ property: "og:description" }).content = text;
  metaTag({ name: "twitter:title" }).content = fullTitle;
  metaTag({ name: "twitter:description" }).content = text;
}
