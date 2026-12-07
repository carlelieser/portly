import {
  AppWindow,
  Ellipsis,
  Gamepad,
  Gamepad2,
  Globe,
  type LucideIcon,
} from "lucide-react";
import {
  siAndroid,
  siApple,
  siLinux,
  siPlaystation,
  siSega,
  type SimpleIcon,
} from "simple-icons";

import { cn } from "@/lib/cn";

import type { Platform } from "./schema";

// Product wordmarks (macOS, iOS, PS Vita, PSP) are unreadable at icon size,
// so those platforms use their maker's mark.
// Simple Icons doesn't carry Microsoft or Nintendo marks (removed at the
// owners' request), so those platforms use neutral Lucide icons.
const ICONS: Record<Platform, SimpleIcon | LucideIcon> = {
  "pc-windows": AppWindow,
  "pc-linux": siLinux,
  macos: siApple,
  android: siAndroid,
  ios: siApple,
  web: Globe,
  switch: Gamepad2,
  "wii-u": Gamepad2,
  wii: Gamepad,
  "3ds": Gamepad,
  "ps-vita": siPlaystation,
  psp: siPlaystation,
  dreamcast: siSega,
  other: Ellipsis,
};

function isSimpleIcon(icon: SimpleIcon | LucideIcon): icon is SimpleIcon {
  return "path" in icon;
}

interface PlatformIconProps {
  platform: Platform;
  className?: string;
}

export function PlatformIcon({ platform, className }: PlatformIconProps) {
  const icon = ICONS[platform];
  if (!isSimpleIcon(icon)) {
    const Icon = icon;
    return <Icon className={cn("size-4", className)} aria-hidden="true" />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("size-4", className)}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}
