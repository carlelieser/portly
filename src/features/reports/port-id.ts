import { APP_TAG, type Platform } from "./schema";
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
