import { cn } from "@/lib/cn";

import { STATUS_STYLES, type PortStatus } from "./status";

const SIZE_CLASSES = {
  sm: "gap-1 px-2 py-0.5 text-xs [&_svg]:size-3",
  lg: "gap-1.5 px-3 py-1 text-sm [&_svg]:size-4",
} as const;

interface StatusBadgeProps {
  status: PortStatus;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function StatusBadge({
  status,
  size = "sm",
  className,
}: StatusBadgeProps) {
  const { label, Icon, className: statusClassName } = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium whitespace-nowrap",
        SIZE_CLASSES[size],
        statusClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" />
      {label}
    </span>
  );
}
