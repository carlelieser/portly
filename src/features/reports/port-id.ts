import { APP_TAG, PLATFORMS, type Platform } from "./schema";
import { slugify } from "./slug";

const PORT_ID_VERSION = "v1";

export interface PortIdentity {
  game: string;
  platform: Platform;
  platformName?: string;
  project: string;
}

function platformSlug({ platform, platformName }: PortIdentity): string {
  return platform === "other"
    ? `other-${slugify(platformName ?? "")}`
    : platform;
}

export function portIdFor(identity: PortIdentity): string {
  return [
    APP_TAG,
    PORT_ID_VERSION,
    slugify(identity.game),
    platformSlug(identity),
    slugify(identity.project),
  ].join(":");
}

/** Best-effort identity from an ID; names come back as slugs. */
export function portIdentityFromId(portId: string): PortIdentity | null {
  const [app, version, game, platformSlug, project] = portId.split(":");
  const isPortly = app === APP_TAG && version === PORT_ID_VERSION;
  if (!isPortly || !game || !platformSlug || !project) return null;
  if (platformSlug.startsWith("other-")) {
    const platformName = platformSlug.slice("other-".length);
    return { game, platform: "other", platformName, project };
  }
  const platform = PLATFORMS.find((option) => option === platformSlug);
  return platform ? { game, platform, project } : null;
}
