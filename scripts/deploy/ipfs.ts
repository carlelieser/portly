import type { KuboNode, PinningService } from "./config.ts";

async function failure(service: string, response: Response): Promise<Error> {
  const detail = (await response.text()).slice(0, 300);
  return new Error(`${service} ${response.status}: ${detail}`);
}

interface DagImportLine {
  Root?: { Cid: { "/": string }; PinErrorMsg: string };
}

/**
 * Imports the CAR into a Kubo node (the own one, or a hosted Kubo-compatible
 * RPC) and pins its root there.
 */
export async function importToKubo(
  node: KuboNode,
  car: Uint8Array<ArrayBuffer>,
  cid: string,
): Promise<void> {
  const form = new FormData();
  form.append("file", new Blob([car]), "site.car");
  const headers: HeadersInit = node.authorization
    ? { authorization: node.authorization }
    : {};
  const label = node.name ?? "Kubo";
  const response = await fetch(
    `${node.apiUrl}/api/v0/dag/import?pin-roots=true`,
    { method: "POST", body: form, headers },
  );
  if (!response.ok) throw await failure(label, response);
  // Kubo answers with one JSON object per line.
  const lines = (await response.text())
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as DagImportLine);
  const root = lines.find((line) => line.Root)?.Root;
  if (root?.Cid["/"] !== cid) {
    throw new Error(
      `${label} imported ${root?.Cid["/"] ?? "nothing"}, not ${cid}`,
    );
  }
  if (root.PinErrorMsg) throw new Error(`${label} pin: ${root.PinErrorMsg}`);
}

interface PinStatus {
  requestid: string;
  status: "queued" | "pinning" | "pinned" | "failed";
}

/**
 * Asks a Pinning Service API provider to pin the CID. Providers fetch the
 * content from the network, starting with `origins` when given.
 */
export async function pinRemotely(
  service: PinningService,
  cid: string,
  origins: string[],
): Promise<PinStatus> {
  const response = await fetch(`${service.endpoint}/pins`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${service.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      cid,
      name: `portly-${cid.slice(-8)}`,
      ...(origins.length > 0 ? { origins } : {}),
    }),
  });
  if (!response.ok) throw await failure(service.name, response);
  return (await response.json()) as PinStatus;
}
