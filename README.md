# Portly

A decentralized tracker for community-driven game ports. Reports are signed
Nostr events read from many relays; the site is a static build hosted on IPFS
and Arweave. Portly tracks progress only and never hosts or links game files.

- [PLAN.md](PLAN.md): architecture, data model, moderation, deployment, milestones
- [DESIGN.md](DESIGN.md): design system, app shell, component inventory
- [PAGES.md](PAGES.md): page-by-page layouts and states

## Development

Requires Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

| Script             | Purpose                                                   |
| ------------------ | --------------------------------------------------------- |
| `pnpm dev`         | Start the Vite dev server                                 |
| `pnpm build`       | Typecheck and build the static site to `dist/`            |
| `pnpm test`        | Run unit tests (Vitest)                                   |
| `pnpm test:e2e`    | Build against a mock relay and run E2E tests (Playwright) |
| `pnpm lint`        | Lint with oxlint                                          |
| `pnpm format`      | Format with Prettier                                      |
| `pnpm typecheck`   | Typecheck with `tsc -b`                                   |
| `pnpm relay`       | Run a local Nostr relay at `ws://localhost:7777` (Docker) |
| `pnpm release`     | Build and deploy to IPFS, Arweave, and DNSLink            |
| `pnpm release:dry` | Build and print the CID and records, publishing nothing   |
| `pnpm release:key` | Create the release key that announces Arweave uploads     |

To read from a specific relay during development, set `VITE_RELAYS`, e.g.
`VITE_RELAYS=ws://localhost:7777 pnpm dev` with `pnpm relay` running.

## Releasing

`pnpm release` builds the site, packs `dist/` into a CAR file, and runs each
deploy step whose settings are present. Copy
[`.env.deploy.example`](.env.deploy.example) to `.env.deploy` (git-ignored)
and fill in the targets you use:

1. **Own IPFS node:** imports the CAR into Kubo and pins it.
2. **Remote copies:** uploads the CAR to each hosted Kubo-compatible RPC in
   `KUBO_REMOTES` (such as Filebase, on its free plan), and asks each Pinning
   Service API provider in `PINNING_SERVICES` to pin the CID (Pinata and
   Filebase need a paid plan for that).
3. **Arweave:** uploads the site through Turbo and returns the manifest
   transaction ID.
4. **Announce:** signs a Nostr event with the release key
   (`RELEASE_NOSTR_KEY_PATH`) linking the CID to the Arweave transaction, so
   copies on IPFS can list their Arweave twin. Create the key once with
   `pnpm release:key`; its public key is built into the app.
5. **DNSLink:** sets `_dnslink.<domain>` on Cloudflare, or prints the record to
   set by hand.
6. **ENS:** prints the contenthash for `portlyapp.eth` and a link to set it from
   your wallet. The script never holds an Ethereum key.

The summary lists the CID, the Arweave transaction, every step's outcome, and
the gateway URLs. The command exits non-zero if any step failed. Run
`pnpm release:dry` first to see the CID without publishing anything.

## License

[MIT](LICENSE)
