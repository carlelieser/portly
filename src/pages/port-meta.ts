import type { PortDetails } from "@/features/port/port-details";
import type { PageMeta } from "@/features/seo/page-meta";

/** Names the port once its reports load. */
export function portMeta(details: PortDetails | null): PageMeta {
  if (!details) return { title: "Port" };
  const { project, game } = details.current;
  return {
    title: `${project} (${game})`,
    description: `Status and report history for ${project}, a community port of ${game}.`,
  };
}
