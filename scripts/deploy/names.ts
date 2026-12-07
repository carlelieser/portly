import { encode } from "@ensdomains/content-hash";

import type { CloudflareDns } from "./config.ts";

/** The ENS contenthash value for an IPFS CID, as a 0x-prefixed hex string. */
export function ensContenthash(cid: string): string {
  return `0x${encode("ipfs", cid)}`;
}

export function ensRecordsUrl(ensName: string): string {
  return `https://app.ens.domains/${ensName}?tab=records`;
}

export interface TxtRecord {
  name: string;
  content: string;
}

export function dnslinkRecord(domain: string, cid: string): TxtRecord {
  return { name: `_dnslink.${domain}`, content: `dnslink=/ipfs/${cid}` };
}

interface CloudflareResult<T> {
  success: boolean;
  errors: { message: string }[];
  result: T;
}

async function cloudflare<T>(
  { token }: CloudflareDns,
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
  });
  const body = (await response.json()) as CloudflareResult<T>;
  if (!response.ok || !body.success) {
    const reason = body.errors.map((error) => error.message).join("; ");
    throw new Error(`Cloudflare ${response.status}: ${reason}`);
  }
  return body.result;
}

/** Creates the DNSLink TXT record, or updates it if it already exists. */
export async function setDnslink(
  dns: CloudflareDns,
  record: TxtRecord,
): Promise<void> {
  const base = `https://api.cloudflare.com/client/v4/zones/${dns.zoneId}/dns_records`;
  const query = new URLSearchParams({ type: "TXT", name: record.name });
  const existing = await cloudflare<{ id: string }[]>(dns, `${base}?${query}`);
  const body = JSON.stringify({ type: "TXT", ttl: 60, ...record });
  const [current] = existing;
  await cloudflare(dns, current ? `${base}/${current.id}` : base, {
    method: current ? "PUT" : "POST",
    body,
  });
}
