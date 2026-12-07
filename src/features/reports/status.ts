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
  /** One line on what the status means, for pickers and tooltips. */
  hint: string;
  Icon: LucideIcon;
  /** Text, background, and border for badges and selected states. */
  className: string;
  textClassName: string;
}

// Full class names so Tailwind can detect them at build time.
export const STATUS_STYLES: Record<PortStatus, StatusStyle> = {
  planned: {
    hint: "Announced or being researched",
    textClassName: "text-status-planned",
    label: "Planned",
    Icon: CircleDashed,
    className:
      "text-status-planned bg-status-planned/15 border-status-planned/30",
  },
  "in-progress": {
    hint: "Being worked on, not finishable yet",
    textClassName: "text-status-progress",
    label: "In progress",
    Icon: Hammer,
    className:
      "text-status-progress bg-status-progress/15 border-status-progress/30",
  },
  playable: {
    hint: "Finishable start to end, with issues",
    textClassName: "text-status-playable",
    label: "Playable",
    Icon: Gamepad2,
    className:
      "text-status-playable bg-status-playable/15 border-status-playable/30",
  },
  complete: {
    hint: "Plays like the original or better",
    textClassName: "text-status-complete",
    label: "Complete",
    Icon: CircleCheck,
    className:
      "text-status-complete bg-status-complete/15 border-status-complete/30",
  },
  abandoned: {
    hint: "No longer being worked on",
    textClassName: "text-status-abandoned",
    label: "Abandoned",
    Icon: CircleSlash,
    className:
      "text-status-abandoned bg-status-abandoned/15 border-status-abandoned/30",
  },
};
