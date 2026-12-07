# Portly — Project Plan

Portly is a decentralized tracker for community-driven game ports. Anyone can
read and submit progress reports. No single host, registrar, or operator can
remove the site or its data.

## 1. Goals and non-goals

**Goals**

- Anyone can view and submit port progress reports without an account or server.
- The frontend and data survive the loss of any single host, relay, gateway, or domain.
- Each port's current status and full history are visible.
- Spam and vandalism are filtered by each client, not deleted by a central admin.

**Non-goals**

- Hosting or linking game files, ROMs, extracted assets, or binaries.
- Official logos, box art, or asset screenshots.
- A backend server, database, or user accounts.
- Comments, chat, or social features (revisit after v1).

## 2. Architecture

```
            ┌──────────────────────────── Static frontend ────────────────────────────┐
 Visitor ──▶│  IPFS (3+ pins) · Arweave · own gateway · ENS / DNSLink / ArNS / .onion  │
            └───────────────┬─────────────────────────────────────────────────────────┘
                            │ read / write signed events (WebSocket)
              ┌─────────────┼──────────────┬──────────────┐
          Relay A        Relay B        Relay C      Own relay (optional)
              └─────────────┴──────┬───────┴──────────────┘
                                   │ daily export
                             Arweave archive
```

- **Frontend:** a static SPA that never changes between data updates. It is redeployed only for code changes.
- **Data:** signed Nostr events published to several independent relays. The browser queries all of them, merges and deduplicates the results, and computes the current state locally.
- **Archive:** a scheduled job copies all valid reports to Arweave so data survives relay loss and can be re-seeded.

## 3. Stack

| Concern     | Choice                                     | Reason                                                                           |
| ----------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| Build       | Vite + TypeScript                          | Static output, fast, typed schema                                                |
| UI          | React 19                                   | Required by shadcn/ui and Magic UI                                               |
| Styling     | Tailwind CSS v4 (`@tailwindcss/vite`)      | Used by shadcn/ui; design tokens as CSS variables                                |
| Components  | shadcn/ui                                  | Accessible primitives (Radix) copied into `src/components/ui`, owned by the repo |
| Effects     | Magic UI (`@magicui/*` via the shadcn CLI) | Animated components for the landing page and key moments                         |
| Icons       | `lucide-react`                             | Default shadcn icon set                                                          |
| Fonts       | Geist Sans + Geist Mono via `@fontsource`  | Bundled locally; no runtime CDN requests                                         |
| Routing     | React Router (hash router)                 | Works under any IPFS/Arweave gateway path                                        |
| Forms       | `react-hook-form` + `zod` (shadcn `field`) | One schema drives validation and error messages                                  |
| Nostr       | `nostr-tools`                              | Signing, verification, relay pool, NIP helpers                                   |
| Validation  | `zod`                                      | One schema shared by the form, parser, and tests                                 |
| Local cache | IndexedDB (`idb`)                          | Offline reads, faster loads, fewer relay queries                                 |
| Tests       | Vitest + Playwright                        | Unit tests for schema/state, E2E against a local relay                           |
| Local relay | `nostr-rs-relay` in Docker (`pnpm relay`)  | Deterministic dev and E2E data                                                   |
| Format/lint | Prettier + oxlint                          | One formatter for every file; oxlint ships with the Vite template                |

## 4. Data model

### Report event

Addressable (replaceable) Nostr event: one live report per author per port. Newer
reports from the same author replace older ones on relays; history is kept by
the archive and by clients that cached earlier versions.

```json
{
  "kind": 30078,
  "tags": [
    ["d", "portly:v1:sonic-mania:switch:sonic-mania-decomp"],
    ["t", "portly"],
    ["schema", "1"],
    ["game", "Sonic Mania"],
    ["platform", "switch"],
    ["project", "sonic-mania-decomp"],
    ["type", "decompilation"],
    ["status", "playable"],
    ["alt", "Portly report: Sonic Mania on switch is Playable"]
  ],
  "content": "{\"title\":\"…\",\"link\":\"https://github.com/…\",\"requiresOriginalFiles\":true,\"issues\":\"…\",\"version\":\"…\",\"notes\":\"…\"}"
}
```

- **Tags** hold the identity and filter fields; `content` holds the free-form fields. A `platform-name` tag is added when `platform` is `other`.
- **Relay queries** use only single-letter tags (`#t`, `#d`), since relays index only those. Filtering by game, platform, or status happens in the client.
- **`alt`** (NIP-31) describes the report for Nostr clients that don't know Portly.
- **Port ID (`d` tag):** `portly:v1:<game>:<platform>:<project>`, each part slugged (lowercased, Latin accents removed, other scripts kept, punctuation collapsed to `-`). An `other` platform becomes `other-<name>`. Parsers recompute it from the fields and reject events whose `d` tag doesn't match.
- **Parsing** (`parseReportEvent`) returns a typed failure (`wrong-kind`, `not-portly`, `unsupported-schema`, `bad-signature`, `insufficient-pow`, `bad-content`, `invalid-fields`, `port-id-mismatch`) rather than throwing. Curation is checked later, in M7.

### Fields

| Field                   | Type    | Rules                                                                                                                                                                                         |
| ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `game`                  | string  | Plain-text title, 1–120 chars, must contain a letter or number                                                                                                                                |
| `platform`              | enum    | Target platform: `pc-windows`, `pc-linux`, `macos`, `android`, `ios`, `web`, `switch`, `wii-u`, `wii`, `3ds`, `ps-vita`, `psp`, `dreamcast`, `other`. New platforms are added in app releases |
| `platformName`          | string? | Required when `platform` is `other`, 1–40 chars; shown as-is and slugged into the `d` tag                                                                                                     |
| `project`               | string  | Project name, 1–80 chars                                                                                                                                                                      |
| `status`                | enum    | `planned`, `in-progress`, `playable`, `complete`, `abandoned`                                                                                                                                 |
| `title`                 | string  | Report headline, 1–140 chars                                                                                                                                                                  |
| `link`                  | URL     | `https` only; host must be on the allowlist (§6)                                                                                                                                              |
| `projectType`           | enum    | `decompilation`, `reimplementation`, `recompilation`, `source-port`, `engine`                                                                                                                 |
| `requiresOriginalFiles` | `true`  | Must be `true`; reports without it are rejected                                                                                                                                               |
| `issues`                | string  | Known issues, ≤ 2000 chars                                                                                                                                                                    |
| `version`               | string? | Build, tag, or commit                                                                                                                                                                         |
| `notes`                 | string? | ≤ 2000 chars                                                                                                                                                                                  |

The schema is versioned with the `schema` tag. Clients ignore versions they don't understand.

### Derived state

For each `d` tag (one port):

- **Current status:** the newest report from an author the user trusts (§6); if none, the newest valid report overall. With no trusted authors (the default), this is simply the newest valid report.
- **Agreement:** the share of distinct authors whose latest report matches the current status, shown as a confidence hint.
- **History:** all known reports in time order, shown as a timeline. Relays keep only each author's latest report, so history is what this client has seen, including its cache.

## 5. Identity and keys

- On first submit, the app generates a keypair in the browser and stores it in IndexedDB.
- The user can export a backup (the `nsec` secret key) and import it on another device.
- NIP-07 browser signers (e.g. Alby, nos2x) are supported and preferred when present. The signed event must keep the mined id, or the proof-of-work is lost and signing fails.
- Display names come from an optional kind 0 profile; otherwise the shortened public key is shown.
- The UI warns that losing the key means losing the ability to update one's own reports.

## 6. Moderation and trust

All filtering happens in the client. Nothing is deleted centrally.

1. **Validation:** events that fail the schema, the link-host allowlist, or signature verification are dropped.
2. **Link-host allowlist:** built into the app as part of the schema, not a curation list: `github.com`, `gitlab.com`, `codeberg.org`, `sr.ht`, `git.sr.ht`. Changed only by app releases.
3. **Proof-of-work (NIP-13):** computed in a Web Worker.
   - **16 bits** (about 1–3 s on a laptop) for every report.
   - **20 bits** (about 15–40 s) while the author has fewer than 3 earlier reports known to the client, to make throwaway spam keys expensive.
   - Readers enforce the 16-bit floor on every report. The 20-bit rule is applied when writing, since a reader can't know how many reports an author had when they published.
   - The difficulty is committed in the `nonce` tag, and only the committed target counts, so a lucky hash can't pass for more work than was asked for.
   - Builds can lower both values (`VITE_POW_BITS`, `VITE_POW_NEW_AUTHOR_BITS`); E2E tests do.
4. **Curation (NIP-51), user-owned:**
   - A **trusted** list: authors whose reports set the current status.
   - A **muted** list: authors whose reports are hidden.
   - Both start **empty**. Users build their own from the author menu, and can optionally **subscribe** to lists published by other people (any npub).
   - Published as NIP-51 follow sets (kind 30000) with `d` tags `portly:trusted` and `portly:muted`, so they never overwrite a user's general Nostr mute list (kind 10000). Your own lists override subscribed ones; muting wins over trusting.
5. **No default list.** Portly ships with no curation publisher, so no person or key decides what everyone sees. Protections that apply to all users are the schema, the link-host allowlist, proof-of-work, and rate limits. The reports page shows a dismissible notice that reports are unfiltered, linking to Settings → Curation.
6. **Rate limits:** the client ignores more than 5 reports per author in any rolling hour. Decided by timestamps, so every client drops the same reports whatever order they arrive in.

## 7. Relays

- Default set of 6 public relays from different operators (`src/features/relays/relay-config.ts`); user-editable in settings (M7). A build can override the list with `VITE_RELAYS` (comma-separated), which development and E2E tests use.
- Writes go to every configured relay; a submit succeeds when at least 2 relays accept it.
- Reads subscribe to every relay with `{ kinds: [30078], "#t": ["portly"] }`, merge by event ID, and keep the newest event per author and `d` tag (ties keep the lowest ID, per NIP-01). Loading ends when every relay sends EOSE or after 6 s.
- Valid events are cached in IndexedDB and shown before relays respond, and when none are reachable.
- Later milestone: run an own relay (`strfry`) that accepts only valid Portly events.

## 8. Archive

- A scheduled GitHub Action runs daily: fetch all Portly events from the relays, validate them, and bundle new ones to Arweave via Turbo (tagged `App-Name: Portly`, `Schema: 1`).
- Uploads under 100 KB are free, so the job writes small batches.
- The app can load from the archive when relays are unreachable, using Arweave GraphQL.
- A re-seed script republishes archived events to new relays.

## 9. Hosting and deployment

- `npm run build` produces `dist/`, with relative asset paths and hash-based routing so it works under any gateway path.
- A deploy script:
  1. Pins `dist/` to 3 IPFS services (e.g. Pinata, Filebase, 4EVERLAND) and the own node.
  2. Uploads `dist/` to Arweave and updates the ArNS name.
  3. Updates the ENS contenthash and the `_dnslink` TXT record.
  4. Prints the CID, Arweave TX ID, and every gateway URL.
- The site footer lists the current CID, Arweave TX ID, and alternative gateways.
- Later milestones: own IPFS gateway on a VPS and a `.onion` mirror.

## 10. Legal guardrails

- Track progress, never files. Enforced by the schema and the link-host allowlist.
- Game names in plain text only; no logos, box art, or asset screenshots.
- `requiresOriginalFiles` is mandatory.
- An about page states what Portly is, what it isn't, and how list publishers respond to valid complaints.
- Get legal advice (fair-use lawyer or EFF) before public launch.

## 11. Pages and design

The design system (tokens, app shell, component inventory, motion rules) is in
[DESIGN.md](DESIGN.md). Every page's layout, sections, components, and states
are in [PAGES.md](PAGES.md).

| Route        | Page     | Contents                                                                         |
| ------------ | -------- | -------------------------------------------------------------------------------- |
| `#/`         | Landing  | Pitch, live stats, latest-report marquee, how it works, mirrors, guardrails      |
| `#/reports`  | Reports  | Feed of latest reports; filter by status, platform, project type; search by game |
| `#/port/:id` | Port     | Current status, agreement, link, issues, history timeline                        |
| `#/submit`   | Submit   | Form with live preview; PoW progress; per-relay publish results                  |
| `#/settings` | Settings | Identity, relays, curation lists, appearance                                     |
| `#/about`    | About    | Purpose, guardrails, FAQ, how to mirror, gateway list                            |

**Setup:** `npx shadcn@latest init -t vite`, then `npx shadcn@latest add <component>`
for shadcn components and `npx shadcn@latest add @magicui/<component>` for Magic UI.
Magic UI documents Next.js only; its components are plain React, so M0 verifies
each one used here builds and runs under Vite.

## 12. Milestones

| #   | Milestone     | Done when                                                                                                                                                 |
| --- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0  | Scaffold      | Vite + React + TS app, Tailwind v4, shadcn/ui init, Magic UI components verified under Vite, lint/format/test setup, local relay in Docker, CI runs tests |
| M1  | Design system | Theme tokens, fonts, status styles, app shell (header, nav, footer), routes with placeholder pages, light/dark themes                                     |
| M2  | Schema        | Zod schema, event builder and parser, unit tests for valid and invalid reports                                                                            |
| M3  | Read          | Reports feed from multiple relays with merge and dedup; IndexedDB cache; loading, empty, and error states                                                 |
| M4  | Write         | Key generation and NIP-07, PoW in a Web Worker, submit page with preview and per-relay results                                                            |
| M5  | Port pages    | Derived current status, agreement, history timeline                                                                                                       |
| M6  | Landing       | Landing page with live stats, report marquee, how-it-works, mirrors, guardrails                                                                           |
| M7  | Moderation    | Curation lists, mute/trust, rate limits, settings page                                                                                                    |
| M8  | Deploy        | Deploy script for IPFS, Arweave, ENS, DNSLink; gateway-safe routing verified                                                                              |
| M9  | Archive       | Daily Arweave export, archive fallback reads, re-seed script                                                                                              |
| M10 | Hardening     | Own relay, own gateway, `.onion` mirror, multisig for the ENS name                                                                                        |

## 13. Testing

- **Unit:** schema validation, event build and parse round trips, derived-state rules, link allowlist.
- **Integration:** feed store against a fake transport and cache; merge, dedup, and replaceable-event behavior.
- **E2E (Playwright):** runs against an in-memory NIP-01 relay (`e2e/mock-relay.mjs`) that Playwright starts, so no Docker is needed locally or in CI. Covers: submit a report, see it on the reports feed, landing marquee, and port page; mute an author and see their reports disappear; each page's loading, empty, and error states render.
- **Visual:** Playwright screenshots of every page at mobile and `lg`, light and dark, with reduced motion on.
- **Gateway check:** load the built site under a subpath to verify relative paths and hash routing.

## 14. Decisions

| #   | Decision              | Outcome                                                                                                                                                                                                                                                                                                                                                                                        |
| --- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Event kind            | `30078` (NIP-78) now; propose a dedicated kind as a NIP once the schema is stable, then migrate                                                                                                                                                                                                                                                                                                |
| 2   | Current-status rule   | Newest report from a trusted author, falling back to newest valid report; agreement shown as a hint                                                                                                                                                                                                                                                                                            |
| 3   | Proof-of-work         | 16 bits; 20 bits for authors with fewer than 3 known reports                                                                                                                                                                                                                                                                                                                                   |
| 4   | Default curation list | None. Lists are user-owned; subscribing to others' lists is opt-in                                                                                                                                                                                                                                                                                                                             |
| 5   | Platforms             | Fixed list plus `other` with a free-text name; new platforms ship in releases                                                                                                                                                                                                                                                                                                                  |
| 6   | Names                 | Development and early testing on raw CID and gateway URLs. Before public launch: **`portly.eth`** (served at `portly.eth.limo`) as the canonical address, which registrars can't seize, and **an own domain with DNSLink** as the easy-to-share URL (domain to be chosen). ArNS deferred; the Arweave copy stays reachable by TX ID. Check `portly.eth` availability before launch work starts |
| 7   | Archive costs         | Batches stay under the 100 KB free tier                                                                                                                                                                                                                                                                                                                                                        |
| 8   | Brand                 | Lime accent (DESIGN.md §2); text wordmark with a simple geometric mark                                                                                                                                                                                                                                                                                                                         |
| 9   | Repo hosting          | GitHub, with GitHub Actions for CI and the archive job. Revisit decentralized hosting (Radicle, Nostr git, Codeberg mirrors) later                                                                                                                                                                                                                                                             |
| 10  | License               | MIT                                                                                                                                                                                                                                                                                                                                                                                            |
