import { siGithub } from "simple-icons";

import { Button } from "@/components/ui/button";

export const REPO_URL = "https://github.com/carlelieser/portly";

export function GitHubLink() {
  return (
    <Button variant="ghost" size="icon" asChild>
      <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Portly on GitHub"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={siGithub.path} />
        </svg>
      </a>
    </Button>
  );
}
