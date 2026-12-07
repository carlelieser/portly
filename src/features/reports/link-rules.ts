/**
 * Rules every source link must pass, on top of https://. Any public host is
 * allowed; these only keep out local addresses and direct file downloads.
 * Changed only by app releases; see docs/architecture.md §6.
 */

const PRIVATE_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".lan",
  ".home.arpa",
];

// URL normalizes IPv4 shorthands such as 0x7f.1 to dotted decimal.
const IPV4_PATTERN = /^\d{1,3}(\.\d{1,3}){3}$/;

/** True for hosts that can't be a public project page. */
export function isPrivateHost(hostname: string): boolean {
  if (hostname === "localhost") return true;
  if (hostname.startsWith("[")) return true; // IPv6 literal
  if (IPV4_PATTERN.test(hostname)) return true;
  if (!hostname.includes(".")) return true; // single-label intranet names
  return PRIVATE_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
}

/** Archives, disc images, and ROM or console package formats. */
export const BLOCKED_EXTENSIONS: ReadonlySet<string> = new Set([
  // Archives
  "zip",
  "7z",
  "rar",
  "tar",
  "gz",
  "tgz",
  "bz2",
  "xz",
  "zst",
  // Disc images
  "iso",
  "bin",
  "cue",
  "img",
  "chd",
  "rvz",
  "wbfs",
  "wia",
  "gcm",
  "cso",
  "gdi",
  "cdi",
  "nrg",
  "mdf",
  // Nintendo
  "nsp",
  "xci",
  "nca",
  "nro",
  "3ds",
  "cia",
  "cci",
  "cxi",
  "nds",
  "gba",
  "gbc",
  "gb",
  "nes",
  "sfc",
  "smc",
  "n64",
  "z64",
  "v64",
  "wad",
  "wud",
  "wux",
  "rpx",
  // Sony, Sega, Microsoft
  "pkg",
  "pbp",
  "vpk",
  "md",
  "gen",
  "smd",
  "sms",
  "gg",
  "xex",
]);

/** The file extension a link downloads, if it names one we block. */
export function blockedExtension(pathname: string): string | null {
  const file = pathname.split("/").pop() ?? "";
  const dot = file.lastIndexOf(".");
  if (dot <= 0) return null;
  const extension = file.slice(dot + 1).toLowerCase();
  return BLOCKED_EXTENSIONS.has(extension) ? extension : null;
}
