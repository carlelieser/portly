import {
  finalizeEvent,
  generateSecretKey,
  type NostrEvent,
} from "nostr-tools/pure";
import WebSocket from "ws";

import { MOCK_RELAY_PORT } from "./relay-port";
import { buildReportEvent } from "../src/features/reports/report-event";
import type { ReportInput } from "../src/features/reports/schema";
import { VALID_REPORT } from "../src/features/reports/testing/report-fixtures";

export function signedReport(changes: Partial<ReportInput>): NostrEvent {
  return finalizeEvent(
    buildReportEvent({ ...VALID_REPORT, ...changes }),
    generateSecretKey(),
  );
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
