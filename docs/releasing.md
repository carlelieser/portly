# Releasing

Portly is a static site. A release publishes one build to IPFS and Arweave and
points the names at it. Releases run from a maintainer's machine; nothing in CI
holds deploy keys.

## Commands

| Script             | Purpose                                                      |
| ------------------ | ------------------------------------------------------------ |
| `pnpm release`     | Build, then run every deploy step that has settings          |
| `pnpm release:dry` | Build and print the CID and records, publishing nothing      |
| `pnpm release:key` | Create the release key that announces Arweave uploads (once) |

## Setup

Copy [`.env.deploy.example`](../.env.deploy.example) to `.env.deploy`
(git-ignored) and fill in the targets you use. Every target is optional: steps
without settings are skipped and reported as such. Keep wallet and key files
outside the repo, e.g. in `~/.config/portly/`.

| Setting                                    | Target                                                                                    |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `KUBO_API_URL`, `KUBO_API_AUTH`            | Your own IPFS node (Kubo RPC, e.g. IPFS Desktop at `http://127.0.0.1:5001`)               |
| `KUBO_REMOTES`                             | Hosted Kubo-compatible RPCs that take the CAR upload, e.g. Filebase (works on free plans) |
| `PINNING_SERVICES`, `IPFS_ORIGINS`         | Pinning Service API providers that pin by CID (Pinata and Filebase need a paid plan)      |
| `ARWEAVE_JWK_PATH`                         | Arweave wallet with Turbo credits                                                         |
| `RELEASE_NOSTR_KEY_PATH`, `RELEASE_RELAYS` | Release key and the relays that get the announcement (default: the app's relays)          |
| `DNSLINK_DOMAIN`, `CLOUDFLARE_*`           | DNSLink record on a Cloudflare zone                                                       |
| `ENS_NAME`                                 | ENS name whose contenthash is printed (default `portlyapp.eth`)                           |

## What a release does

`pnpm release` builds the site, packs `dist/` into a CAR file, and runs:

1. **Own IPFS node:** imports the CAR into Kubo and pins it. This runs first so pinning services can fetch from it.
2. **Remote copies:** uploads the CAR to each RPC in `KUBO_REMOTES` and asks each service in `PINNING_SERVICES` to pin the CID, in parallel.
3. **Arweave:** uploads the site through Turbo and returns the manifest transaction ID (about $0.05 per release).
4. **Announce:** signs a Nostr event linking the CID to the Arweave transaction with the release key, so copies served from IPFS can list their Arweave twin.
5. **DNSLink:** sets `_dnslink.<domain>` on Cloudflare, or prints the record to set by hand.

The summary lists the CID, the Arweave transaction, each step's outcome, every
gateway URL, and the ENS contenthash. The command exits non-zero if any step
failed. Run `pnpm release:dry` first to see the CID without publishing.

## After a release

**ENS.** The script never holds an Ethereum key. Open the ENS app's records tab
for the name (the summary prints the link) and set the content hash to
`ipfs://<cid>`, then sign the transaction from your wallet. `eth.limo` picks up
the change within a few minutes.

## The release key

The release key is a Nostr key used only to sign release announcements. Its
public key is built into the app (`RELEASE_PUBKEY` in
`src/features/build/release-event.ts`), and the app ignores announcements
signed by anyone else.

- Create it once with `pnpm release:key [path]` (default
  `~/.config/portly/release-nostr.key`). It is written with mode `0600` and is
  never overwritten.
- Back it up like the Arweave wallet. If it is lost, create a new one and ship
  its public key in an app release; older builds keep trusting the old key.
- Builds released before announcements existed have no Arweave link on IPFS.
