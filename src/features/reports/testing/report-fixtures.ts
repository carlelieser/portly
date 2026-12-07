import type { ReportInput } from "../schema";

export const VALID_REPORT: ReportInput = {
  game: "Sonic Mania",
  platform: "switch",
  project: "sonic-mania-decomp",
  projectType: "decompilation",
  status: "playable",
  title: "Act 2 audio fixed",
  link: "https://github.com/example/sonic-mania-decomp",
  requiresOriginalFiles: true,
  issues: "Occasional stutter in Studiopolis",
  version: "v1.4.2",
};
