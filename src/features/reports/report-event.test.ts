import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  type EventTemplate,
  type NostrEvent,
} from "nostr-tools/pure";
import { describe, expect, it } from "vitest";

import { mineEvent } from "@/features/pow/pow";

import { buildReportEvent, parseReportEvent } from "./report-event";
import { VALID_REPORT } from "./testing/report-fixtures";

const SECRET_KEY = generateSecretKey();
const CREATED_AT = 1_765_000_000;

function sign(template: EventTemplate) {
  return finalizeEvent(template, SECRET_KEY);
}

// Events from relays are plain JSON, without nostr-tools' cached verification flag.
function fromRelay(event: NostrEvent): NostrEvent {
  return JSON.parse(JSON.stringify(event)) as NostrEvent;
}

function withTag(
  template: EventTemplate,
  name: string,
  value: string,
): EventTemplate {
  return {
    ...template,
    tags: template.tags.map((tag) => (tag[0] === name ? [name, value] : tag)),
  };
}

const template = buildReportEvent(VALID_REPORT, CREATED_AT);

describe("buildReportEvent", () => {
  it("builds an addressable kind 30078 event keyed by port", () => {
    expect(template.kind).toBe(30078);
    expect(template.created_at).toBe(CREATED_AT);
    expect(template.tags).toContainEqual([
      "d",
      "portly:v1:sonic-mania:switch:sonic-mania-decomp",
    ]);
    expect(template.tags).toContainEqual(["t", "portly"]);
    expect(template.tags).toContainEqual(["status", "playable"]);
  });

  it("describes the report for clients that don't know Portly", () => {
    expect(template.tags).toContainEqual([
      "alt",
      "Portly report: Sonic Mania on switch is Playable",
    ]);
  });

  it("omits empty optional fields from the content", () => {
    expect(JSON.parse(template.content)).not.toHaveProperty("notes");
  });
});

describe("parseReportEvent", () => {
  it("round-trips a signed report", () => {
    const event = sign(template);

    expect(parseReportEvent(event, 0)).toEqual({
      ok: true,
      report: {
        ...VALID_REPORT,
        id: event.id,
        pubkey: getPublicKey(SECRET_KEY),
        createdAt: CREATED_AT,
        portId: "portly:v1:sonic-mania:switch:sonic-mania-decomp",
      },
    });
  });

  it("round-trips a report for another platform", () => {
    const input = {
      ...VALID_REPORT,
      platform: "other" as const,
      platformName: "Sega Saturn",
    };
    const result = parseReportEvent(
      sign(buildReportEvent(input, CREATED_AT)),
      0,
    );

    expect(result.ok && result.report.platformName).toBe("Sega Saturn");
  });

  it.each([
    ["wrong-kind", () => sign({ ...template, kind: 1 })],
    ["not-portly", () => sign(withTag(template, "t", "other-app"))],
    ["unsupported-schema", () => sign(withTag(template, "schema", "2"))],
    ["bad-content", () => sign({ ...template, content: "not json" })],
    ["bad-content", () => sign({ ...template, content: "[1,2]" })],
    ["invalid-fields", () => sign(withTag(template, "status", "done"))],
    [
      "port-id-mismatch",
      () => sign(withTag(template, "d", "portly:v1:other-game:switch:x")),
    ],
    [
      "bad-signature",
      () => ({
        ...fromRelay(sign(template)),
        content: template.content.replace("Act 2", "Act 3"),
      }),
    ],
  ] as const)("rejects with %s", (reason, makeEvent) => {
    expect(parseReportEvent(makeEvent(), 0)).toMatchObject({
      ok: false,
      reason,
    });
  });

  it("accepts a self-hosted source link", () => {
    const content = JSON.stringify({
      ...JSON.parse(template.content),
      link: "https://git.example.org/owner/repo",
    });
    const result = parseReportEvent(sign({ ...template, content }), 0);

    expect(result.ok).toBe(true);
  });

  it("rejects links to game files even when signed", () => {
    const content = JSON.stringify({
      ...JSON.parse(template.content),
      link: "https://example.com/game.iso",
    });
    const result = parseReportEvent(sign({ ...template, content }), 0);

    expect(result).toMatchObject({
      ok: false,
      reason: "invalid-fields",
      detail: expect.stringContaining("link"),
    });
  });
});

describe("parseReportEvent proof-of-work", () => {
  const unsigned = { ...template, pubkey: getPublicKey(SECRET_KEY) };

  it("accepts reports that meet the required difficulty", () => {
    const mined = mineEvent(unsigned, 8)!;

    expect(parseReportEvent(sign(mined), 8)).toMatchObject({ ok: true });
  });

  it("rejects reports below the required difficulty", () => {
    const mined = mineEvent(unsigned, 4)!;

    expect(parseReportEvent(fromRelay(sign(mined)), 12)).toMatchObject({
      ok: false,
      reason: "insufficient-pow",
    });
  });

  it("rejects reports without a nonce tag when work is required", () => {
    expect(parseReportEvent(sign(template), 1)).toMatchObject({
      ok: false,
      reason: "insufficient-pow",
    });
  });
});
