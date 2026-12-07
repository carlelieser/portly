# Development

## Setup

Requires Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

The dev server reads from the default public relays. To work against a local
relay instead, run `pnpm relay` (Docker) and start the app with
`VITE_RELAYS=ws://localhost:7777 pnpm dev`.

## Scripts

| Script              | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `pnpm dev`          | Start the Vite dev server                                 |
| `pnpm build`        | Typecheck and build the static site to `dist/`            |
| `pnpm test`         | Run unit and integration tests (Vitest)                   |
| `pnpm test:watch`   | Run Vitest in watch mode                                  |
| `pnpm test:e2e`     | Build against a mock relay and run E2E tests (Playwright) |
| `pnpm lint`         | Lint with oxlint                                          |
| `pnpm typecheck`    | Typecheck with `tsc -b`                                   |
| `pnpm format`       | Format every file with Prettier                           |
| `pnpm format:check` | Check formatting without writing                          |
| `pnpm relay`        | Run a local Nostr relay at `ws://localhost:7777` (Docker) |

Release scripts are covered in [releasing.md](releasing.md).

## Build settings

Set at build time, as environment variables:

| Variable                   | Effect                                                       |
| -------------------------- | ------------------------------------------------------------ |
| `VITE_RELAYS`              | Comma-separated relay URLs, replacing the default set        |
| `VITE_POW_BITS`            | Proof-of-work bits for every report (default 16)             |
| `VITE_POW_NEW_AUTHOR_BITS` | Proof-of-work bits for authors with few reports (default 20) |

E2E builds lower both proof-of-work values so tests run quickly.

## Project layout

| Path             | Contents                                                              |
| ---------------- | --------------------------------------------------------------------- |
| `src/app`        | Providers, routes, and the app shell                                  |
| `src/pages`      | One component per route                                               |
| `src/features`   | Feature modules (feed, reports, submit, curation, relays, build, …)   |
| `src/components` | Shared app components; `ui/` holds generated shadcn and Magic UI code |
| `src/dev`        | Component gallery at `#/dev/gallery`, loaded only when visited        |
| `scripts/deploy` | The release script                                                    |
| `e2e`            | Playwright specs, the mock relay, and the gateway test server         |

## UI components

Add components with the shadcn CLI: `pnpm dlx shadcn@latest add <component>`
for shadcn/ui and `pnpm dlx shadcn@latest add @magicui/<component>` for
Magic UI. Generated files land in `src/components/ui` and are edited only to
apply tokens. The inventory, and what each component is for, is in
[design.md](design.md#4-component-inventory).

## Testing

- **Unit:** schema validation, event build and parse round trips, derived-state rules, the source-link rules, release announcements.
- **Integration:** the feed store against a fake transport and cache; merge, dedup, and replaceable-event behavior.
- **E2E (Playwright):** runs against an in-memory NIP-01 relay (`e2e/mock-relay.mjs`) that Playwright starts, so no Docker is needed locally or in CI. Covers submitting a report and seeing it on the feed, landing page, and port page; muting an author; and each page's loading, empty, and error states.
- **Gateway check:** serves the built site under IPFS- and Arweave-style paths to verify relative assets, hash routing, and build detection.
- **Planned:** visual snapshots of every page at mobile and `lg`, light and dark.

CI runs lint, typecheck, formatting, unit tests, and E2E tests on every pull
request; `main` requires it to pass.
