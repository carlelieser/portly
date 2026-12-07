import {
  CircleCheck,
  CircleDashed,
  CircleSlash,
  Gamepad2,
  Hammer,
  type LucideIcon,
} from "lucide-react";

export const PORT_STATUSES = [
  "planned",
  "in-progress",
  "playable",
  "complete",
  "abandoned",
] as const;

export type PortStatus = (typeof PORT_STATUSES)[number];

export interface StatusStyle {
  label: string;
  Icon: LucideIcon;
  className: string;
}

// Full class names so Tailwind can detect them at build time.
export const STATUS_STYLES: Record<PortStatus, StatusStyle> = {
  planned: {
    label: "Planned",
    Icon: CircleDashed,
    className:
      "text-status-planned bg-status-planned/15 border-status-planned/30",
  },
  "in-progress": {
    label: "In progress",
    Icon: Hammer,
    className:
      "text-status-progress bg-status-progress/15 border-status-progress/30",
  },
  playable: {
    label: "Playable",
    Icon: Gamepad2,
    className:
      "text-status-playable bg-status-playable/15 border-status-playable/30",
  },
  complete: {
    label: "Complete",
    Icon: CircleCheck,
    className:
      "text-status-complete bg-status-complete/15 border-status-complete/30",
  },
  abandoned: {
    label: "Abandoned",
    Icon: CircleSlash,
    className:
      "text-status-abandoned bg-status-abandoned/15 border-status-abandoned/30",
  },
};
