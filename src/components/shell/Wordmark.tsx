import { Link } from "react-router";

export function Wordmark() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-semibold tracking-tight"
      aria-label="Portly home"
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="6"
          className="fill-primary"
        />
        <path
          d="M8 17V7h4.5a3.5 3.5 0 0 1 0 7H8"
          fill="none"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-primary-foreground"
        />
      </svg>
      <span>Portly</span>
    </Link>
  );
}
