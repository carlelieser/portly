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

| Script           | Purpose                                                   |
| ---------------- | --------------------------------------------------------- |
| `pnpm dev`       | Start the Vite dev server                                 |
| `pnpm build`     | Typecheck and build the static site to `dist/`            |
| `pnpm test`      | Run unit tests (Vitest)                                   |
| `pnpm test:e2e`  | Build against a mock relay and run E2E tests (Playwright) |
| `pnpm lint`      | Lint with oxlint                                          |
| `pnpm format`    | Format with Prettier                                      |
| `pnpm typecheck` | Typecheck with `tsc -b`                                   |
| `pnpm relay`     | Run a local Nostr relay at `ws://localhost:7777` (Docker) |

To read from a specific relay during development, set `VITE_RELAYS`, e.g.
`VITE_RELAYS=ws://localhost:7777 pnpm dev` with `pnpm relay` running.

## License

[MIT](LICENSE)
