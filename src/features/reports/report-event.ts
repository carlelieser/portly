import type { EventTemplate, NostrEvent } from "nostr-tools/pure";
import { verifyEvent } from "nostr-tools/pure";

import { POW_POLICY } from "@/features/pow/pow-policy";
import { proofOfWork } from "@/features/pow/pow";

import { portIdFor } from "./port-id";
import {
  APP_TAG,
  REPORT_KIND,
  SCHEMA_VERSION,
  reportInputSchema,
  type ReportInput,
} from "./schema";
import { STATUS_STYLES } from "./status";

export interface Report extends ReportInput {
  id: string;
  pubkey: string;
  createdAt: number;
  portId: string;
}

export type ParseFailureReason =
  | "wrong-kind"
  | "bad-signature"
  | "not-portly"
  | "unsupported-schema"
  | "insufficient-pow"
  | "bad-content"
  | "invalid-fields"
  | "port-id-mismatch";

export type ParseResult =
  | { ok: true; report: Report }
  | { ok: false; reason: ParseFailureReason; detail: string };

const CONTENT_FIELDS = [
  "title",
  "link",
  "requiresOriginalFiles",
  "issues",
  "version",
  "notes",
] as const;

function optionalTag(name: string, value: string | undefined): string[][] {
  return value ? [[name, value]] : [];
}

export function buildReportEvent(
  input: ReportInput,
  createdAt = Math.floor(Date.now() / 1000),
): EventTemplate {
  const content = Object.fromEntries(
    CONTENT_FIELDS.map((field) => [field, input[field]]),
  );
  const platformLabel = input.platformName ?? input.platform;
  return {
    kind: REPORT_KIND,
    created_at: createdAt,
    content: JSON.stringify(content),
    tags: [
      ["d", portIdFor(input)],
      ["t", APP_TAG],
      ["schema", SCHEMA_VERSION],
      ["game", input.game],
      ["platform", input.platform],
      ...optionalTag("platform-name", input.platformName),
      ["project", input.project],
      ["type", input.projectType],
      ["status", input.status],
      [
        "alt",
        `Portly report: ${input.game} on ${platformLabel} is ${STATUS_STYLES[input.status].label}`,
      ],
    ],
  };
}

function tagValue(event: NostrEvent, name: string): string | undefined {
  return event.tags.find((tag) => tag[0] === name)?.[1];
}

function fail(reason: ParseFailureReason, detail: string): ParseResult {
  return { ok: false, reason, detail };
}

function readContent(event: NostrEvent): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(event.content);
    const isObject =
      typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
    return isObject ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function fieldsFrom(
  event: NostrEvent,
  content: Record<string, unknown>,
): Record<string, unknown> {
  return {
    ...content,
    game: tagValue(event, "game"),
    platform: tagValue(event, "platform"),
    platformName: tagValue(event, "platform-name"),
    project: tagValue(event, "project"),
    projectType: tagValue(event, "type"),
    status: tagValue(event, "status"),
  };
}

function checkEnvelope(event: NostrEvent): ParseResult | null {
  if (event.kind !== REPORT_KIND)
    return fail(
      "wrong-kind",
      `Expected kind ${REPORT_KIND}, got ${event.kind}`,
    );
  const isPortly = event.tags.some(
    (tag) => tag[0] === "t" && tag[1] === APP_TAG,
  );
  if (!isPortly) return fail("not-portly", "Missing the portly topic tag");
  const schema = tagValue(event, "schema");
  if (schema !== SCHEMA_VERSION)
    return fail("unsupported-schema", `Schema version ${schema ?? "missing"}`);
  if (!verifyEvent(event))
    return fail(
      "bad-signature",
      `Signature check failed for event ${event.id}`,
    );
  return null;
}

export function parseReportEvent(
  event: NostrEvent,
  minPowBits = POW_POLICY.bits,
): ParseResult {
  const envelopeFailure = checkEnvelope(event);
  if (envelopeFailure) return envelopeFailure;
  const pow = proofOfWork(event);
  if (pow < minPowBits)
    return fail(
      "insufficient-pow",
      `Proof-of-work ${pow} bits, need ${minPowBits}`,
    );
  const content = readContent(event);
  if (!content)
    return fail(
      "bad-content",
      `Content of event ${event.id} is not a JSON object`,
    );
  const parsed = reportInputSchema.safeParse(fieldsFrom(event, content));
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    return fail("invalid-fields", detail);
  }
  const portId = portIdFor(parsed.data);
  const claimedId = tagValue(event, "d");
  if (claimedId !== portId)
    return fail(
      "port-id-mismatch",
      `d tag ${claimedId ?? "missing"} != ${portId}`,
    );
  return {
    ok: true,
    report: {
      ...parsed.data,
      id: event.id,
      pubkey: event.pubkey,
      createdAt: event.created_at,
      portId,
    },
  };
}
