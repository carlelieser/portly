import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

import {
  BeamEffects,
  BentoEffects,
  CardEffects,
  DataEffects,
  HeroEffects,
  ListEffects,
  Section,
  StatusBadges,
  TerminalEffects,
} from "./gallery-sections";

const SECTIONS = [
  { title: "status", Content: StatusBadges },
  { title: "hero", Content: HeroEffects },
  { title: "data", Content: DataEffects },
  { title: "lists", Content: ListEffects },
  { title: "cards", Content: CardEffects },
  { title: "bento", Content: BentoEffects },
  { title: "beam", Content: BeamEffects },
  { title: "terminal", Content: TerminalEffects },
];

export function MagicUiGallery() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 md:px-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Magic UI gallery</h1>
        <AnimatedThemeToggler aria-label="Toggle theme" />
      </header>
      {SECTIONS.map(({ title, Content }) => (
        <Section key={title} title={title}>
          <Content />
        </Section>
      ))}
    </main>
  );
}
