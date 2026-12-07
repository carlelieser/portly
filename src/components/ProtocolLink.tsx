import { cn } from "@/lib/cn";
import { PROTOCOL_URLS, type Protocol } from "@/lib/protocols";

interface ProtocolLinkProps {
  name: Protocol;
  className?: string;
}

export function ProtocolLink({ name, className }: ProtocolLinkProps) {
  return (
    <a
      href={PROTOCOL_URLS[name]}
      target="_blank"
      rel="noreferrer"
      className={cn("text-link hover:underline", className)}
    >
      {name}
    </a>
  );
}
