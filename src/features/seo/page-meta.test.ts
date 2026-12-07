import { beforeEach, describe, expect, it } from "vitest";

import { applyPageMeta, DEFAULT_DESCRIPTION, documentTitle } from "./page-meta";

function meta(selector: string): string | null {
  return (
    document.head.querySelector<HTMLMetaElement>(`meta[${selector}]`)
      ?.content ?? null
  );
}

describe("documentTitle", () => {
  it("prefixes the page name with the site name", () => {
    expect(documentTitle("Reports")).toBe("Portly | Reports");
  });

  it("is the bare site name without a page name", () => {
    expect(documentTitle()).toBe("Portly");
  });
});

describe("applyPageMeta", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
  });

  it("sets the title and every description tag", () => {
    applyPageMeta({ title: "About", description: "What Portly is." });
    expect(document.title).toBe("Portly | About");
    expect(meta('name="description"')).toBe("What Portly is.");
    expect(meta('property="og:title"')).toBe("Portly | About");
    expect(meta('property="og:description"')).toBe("What Portly is.");
    expect(meta('name="twitter:title"')).toBe("Portly | About");
    expect(meta('name="twitter:description"')).toBe("What Portly is.");
  });

  it("falls back to the site description", () => {
    applyPageMeta({ title: "Settings" });
    expect(meta('name="description"')).toBe(DEFAULT_DESCRIPTION);
  });

  it("updates existing tags instead of adding duplicates", () => {
    applyPageMeta({ title: "One", description: "First" });
    applyPageMeta({ title: "Two", description: "Second" });
    expect(
      document.head.querySelectorAll('meta[name="description"]'),
    ).toHaveLength(1);
    expect(meta('name="description"')).toBe("Second");
  });
});
