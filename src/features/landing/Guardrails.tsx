import { FileX, KeyRound, Link2, type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Guardrail {
  title: string;
  body: string;
  Icon: LucideIcon;
}

const GUARDRAILS: Guardrail[] = [
  {
    title: "Progress, not files",
    body: "Reports carry a status, a headline, and notes. There's nowhere to attach a ROM, an asset, or a build.",
    Icon: FileX,
  },
  {
    title: "Your own game files required",
    body: "Only projects that need the player's own legally obtained copy can be listed.",
    Icon: KeyRound,
  },
  {
    title: "Links to source only",
    body: "Links must point to GitHub, GitLab, Codeberg, or SourceHut. Anything else is rejected.",
    Icon: Link2,
  },
];

export function Guardrails() {
  return (
    <section className="space-y-8" aria-labelledby="guardrails">
      <h2 id="guardrails" className="text-center text-3xl font-semibold">
        Built-in guardrails
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {GUARDRAILS.map(({ title, body, Icon }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="size-6 text-primary" aria-hidden="true" />
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {body}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
