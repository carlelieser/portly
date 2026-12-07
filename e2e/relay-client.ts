import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  type NostrEvent,
} from "nostr-tools/pure";
import WebSocket from "ws";

import { E2E_POW_BITS, MOCK_RELAY_PORT } from "./relay-port";
import { mineEvent } from "../src/features/pow/pow";
import { buildReportEvent } from "../src/features/reports/report-event";
import type { ReportInput } from "../src/features/reports/schema";
import { VALID_REPORT } from "../src/features/reports/testing/report-fixtures";

export function signedReport(changes: Partial<ReportInput>): NostrEvent {
  const secretKey = generateSecretKey();
  const template = buildReportEvent({ ...VALID_REPORT, ...changes });
  const mined = mineEvent(
    { ...template, pubkey: getPublicKey(secretKey) },
    E2E_POW_BITS,
  );
  if (!mined) throw new Error("Mining stopped before finding a nonce");
  return finalizeEvent(mined, secretKey);
}

export function publish(event: NostrEvent): Promise<void> {
  const socket = new WebSocket(`ws://localhost:${MOCK_RELAY_PORT}`);
  return new Promise((resolve, reject) => {
    socket.on("open", () => socket.send(JSON.stringify(["EVENT", event])));
    socket.on("message", (data) => {
      const [type, id, isAccepted] = JSON.parse(String(data)) as [
        string,
        string,
        boolean,
      ];
      if (type !== "OK" || id !== event.id) return;
      socket.close();
      if (isAccepted) resolve();
      else reject(new Error(`Publish ${event.id}: relay rejected the event`));
    });
    socket.on("error", (error) =>
      reject(new Error(`Publish ${event.id}: ${error.message}`)),
    );
  });
}
