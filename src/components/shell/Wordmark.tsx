import { Link } from "react-router";

export function Wordmark() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-semibold tracking-tight"
      aria-label="Portly home"
    >
      <img
        src={`${import.meta.env.BASE_URL}icon-light.svg`}
        alt=""
        className="size-6 dark:hidden"
      />
      <img
        src={`${import.meta.env.BASE_URL}icon-dark.svg`}
        alt=""
        className="hidden size-6 dark:block"
      />
      <span>Portly</span>
    </Link>
  );
}
