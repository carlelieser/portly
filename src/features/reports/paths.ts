export function portPath(portId: string): string {
  return `/port/${encodeURIComponent(portId)}`;
}
