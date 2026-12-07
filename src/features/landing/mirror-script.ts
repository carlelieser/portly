export interface ScriptLine {
  kind: "comment" | "command" | "output";
  text: string;
}

/**
 * What the landing terminal shows. Every command is one a visitor can run:
 * pinning the CID with IPFS keeps this exact build online.
 */
export function mirrorScript(
  cid: string | null,
  mirrorUrls: string[],
): ScriptLine[] {
  const pin: ScriptLine[] = cid
    ? [
        { kind: "comment", text: "# Keep this build online" },
        { kind: "command", text: `$ ipfs pin add ${cid}` },
        { kind: "output", text: `pinned ${cid} recursively` },
      ]
    : [];
  const open: ScriptLine[] = mirrorUrls.length
    ? [
        {
          kind: "comment",
          text: cid ? "# Or open a mirror" : "# Open a mirror",
        },
        ...mirrorUrls.map((url) => ({ kind: "output" as const, text: url })),
      ]
    : [];
  return [...pin, ...open];
}
