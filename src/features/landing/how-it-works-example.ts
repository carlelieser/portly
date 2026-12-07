import type { Report } from "@/features/reports/report-event";
import type { PortStatus } from "@/features/reports/status";

// A made-up port, so the section never passes off sample data as real.
const PUBKEY =
  "7e7a1f4c2b9d0e3a5c6f8b1d2e4a7c9f0b3d5e6a8c1f2b4d7e9a0c3f5b6d8e1a";
const HOUR = 3600;

export function exampleReport(now: number): Report {
  return {
    id: "example",
    pubkey: PUBKEY,
    createdAt: now - 2 * HOUR,
    portId: "portly:v1:starfall-racers:switch:starfall-decomp",
    game: "Starfall Racers",
    platform: "switch",
    project: "starfall-decomp",
    projectType: "decompilation",
    status: "playable",
    title: "Full campaign playable; audio crackle in two tracks",
    link: "https://github.com/example/starfall-decomp",
    requiresOriginalFiles: true,
  };
}

export interface HistoryEntry {
  status: PortStatus;
  title: string;
  when: string;
}

export const EXAMPLE_HISTORY: HistoryEntry[] = [
  { status: "playable", title: "Full campaign playable", when: "2 h ago" },
  {
    status: "in-progress",
    title: "Menus and first track run",
    when: "3 weeks ago",
  },
  { status: "planned", title: "Decompilation started", when: "4 months ago" },
];

// Three rows fit above the card text at every width.
// The refused link sits in the middle, clear of the fade at the bottom.
export const EXAMPLE_LINKS = [
  { url: "git.starfall.dev/team/decomp", isAllowed: true },
  { url: "files.example/starfall.zip", isAllowed: false },
  { url: "github.com/example/starfall-decomp", isAllowed: true },
];

export interface ExampleAuthor {
  pubkey: string;
  standing: "trusted" | "muted" | "following";
}

export const EXAMPLE_AUTHORS: ExampleAuthor[] = [
  { pubkey: PUBKEY, standing: "trusted" },
  {
    pubkey: "c4e1a9b07d3f5e2c8a6b1d9f0e4c7a2b5d8f1e3c6a9b2d4f7e0c1a3b5d8e6f9a",
    standing: "muted",
  },
  {
    pubkey: "19d3f6a2c8e0b5d7f1a4c9e2b6d0f3a8c5e1b7d9f2a6c0e4b8d1f5a3c7e9b2d4",
    standing: "following",
  },
];
