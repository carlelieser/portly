# Page specs

Layout, sections, components, and states for every route. Tokens, the app
shell, and the component inventory are in [design.md](design.md). Wireframes
show the `lg` layout; mobile notes follow each one.

Every data-backed page defines four states: **loading** (skeletons that match
the final layout), **empty**, **error**, and **degraded** (some relays down,
data shown with a notice).

---

## 1. Landing — `#/`

Purpose: explain Portly in one screen, prove it's live with real data, and send
visitors to the reports or the submit form. The only page with heavy Magic UI use.

```
┌──────────────────────────── Hero (full-bleed, min-h-[80vh]) ────────────────────────────┐
│  animated-grid-pattern background, radial fade mask                                      │
│                   ( ✦ Community-run · Free · Open source )  ← animated-shiny-text pill    │
│                 Community port progress,                                                 │
│                 tracked for [Switch ▸ Linux ▸ Android]      ← dia-text-reveal             │
│   See which ports are playable, what's broken, and what changed… ← text-muted, max-w-xl  │
│               [ Browse ports ✦ ]   [ Submit a report ]                                    │
│                 rainbow-button       button secondary                                    │
├───────────────────────────── Stats strip (3 columns) ───────────────────────────────────┤
│      1,284 ports tracked          9,032 reports          6 relays online                 │
│      number-ticker                number-ticker          number-ticker + green dot       │
├───────────────────────────── Latest reports ────────────────────────────────────────────┤
│  H2 "Happening now"                                              View all →              │
│  ◀ marquee of ReportCard (pause on hover, two rows on lg, opposite directions) ▶          │
├───────────────────────────── How it works (bento-grid, 3 cols) ─────────────────────────┤
│ ┌──── Anyone can report progress (col-span-2) ─┐ ┌──── See where it stands ──┐           │
│ │ example ReportCard → "Submit a report"        │ │ status history → "Browse" │           │
│ └───────────────────────────────────────────────┘ └───────────────────────────┘           │
│ ┌── Source, not files ─────┐ ┌──── You decide whose reports count (col-span-2) ┐          │
│ │ allowed vs refused links │ │ trusted / muted / followed authors → "Set up…"  │          │
│ └──────────────────────────┘ └─────────────────────────────────────────────────┘          │
├───────────────────────────── Featured port ─────────────────────────────────────────────┤
│  ReportCard (lg size) with border-beam: most-updated port this week   → port page        │
├───────────────────────────── Mirrors ───────────────────────────────────────────────────┤
│  Left: H2 "Can't be taken offline" + 3 bullet points                                     │
│  Right: terminal → `$ ipfs pin add <cid>` and the mirror URLs (IPFS, Arweave, ENS)      │
├───────────────────────────── Final CTA ─────────────────────────────────────────────────┤
│  H2 "Know how a port is going?"   [ Submit a report ]                                    │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Data:** stats and marquee come from the same relay query as the feed (latest 50 reports); stats count distinct `d` tags, valid events, and connected relays.
- **How it works** speaks to players and port developers, not to protocol details: each card shows one made-up example port (marked as an illustration and hidden from assistive tech) and links to where to act. Relays and signatures are explained on the About page.
- **Sections:** each below the hero enters with `blur-fade`; sections use `py-24`.
- **Mobile:** hero `min-h-[70vh]`, CTAs stack full-width; stats become a 1×3 vertical list; marquee one row; bento collapses to one column; terminal goes below the copy.
- **Loading:** stats show `—`; marquee shows 6 skeleton cards; hero renders immediately (no data).
- **Empty (no reports yet):** marquee section replaced by an `EmptyState` "No reports yet — be the first" with a submit button; featured port hidden.
- **Error / 0 relays:** stats show `—` with "relays unreachable"; the marquee hides; the rest of the page still renders.

---

## 2. Reports — `#/reports`

Purpose: browse and filter every port's current status.

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ Banner (full-bleed, meteors): H1 "Reports"                                       │
│   1,284 ports tracked · 9,032 reports                      [ + Submit a report ]  │
├───────────────────────────────────────────────────────────────────────────────────┤
│ FilterBar (centered, max-w-xl):  [🔍 Search games…]  [⚙ Filters ②]                │
├───────────────────────────────────────────────────────────────────────────────────┤
│ ⓘ Unfiltered: you're seeing every valid report. [Set up filtering] [×]          │
├───────────────────────────────────────────────────────────────────────────────────┤
│ ● Live  animated-list: newest 3 incoming reports (collapsible, max 3 visible)     │
├───────────────────────────────────────────────────────────────────────────────────┤
│ Grid: 3 cols lg / 2 cols md / 1 col mobile, gap-4                                  │
│ ┌ ReportCard ┐ ┌ ReportCard ┐ ┌ ReportCard ┐                                         │
│ ┌ ReportCard ┐ ┌ ReportCard ┐ ┌ ReportCard ┐                                         │
│                     [ Load more ]                                                  │
└───────────────────────────────────────────────────────────────────────────────────┘
```

- **One card per port** (`d` tag), showing its derived current status. Clicking a card opens the port page.
- **Filters:** one button opens status, platform, type, and sort. On desktop it is a `DropdownMenu` with a submenu per group; on mobile a `Sheet` of `ToggleGroup`s. A badge counts active filters, and "Reset" clears them.
- **Filter state** lives in the URL query (`#/reports?status=playable&platform=switch&q=mania`) so views are shareable.
- **Unfiltered notice:** an `Alert` shown while the user trusts, mutes, and subscribes to nothing; links to Settings → Curation; dismissal persists.
- **Sort:** Newest update, Most reports, Game A–Z.
- **Pagination:** 24 cards, then "Load more" (no infinite scroll).
- **Live strip:** new events arriving while the page is open; clicking one scrolls to or opens that port. Hidden when empty.
- **Loading:** 9 skeleton cards in the grid; filter bar enabled.
- **Empty (filters match nothing):** `EmptyState` "No ports match these filters" + "Clear filters".
- **Empty (no data at all):** `EmptyState` "No reports yet" + "Submit the first report".
- **Error:** `ErrorState` "Couldn't reach any relay" + Retry. "Load from archive" follows with M9.

---

## 3. Port — `#/port/:id`

Purpose: everything known about one port, its current status, and how it got there.
`:id` is the URL-encoded `d` tag.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Reports / Sonic Mania / switch                                       │
│ H1 Sonic Mania                                                                   │
│ sonic-mania-decomp · [switch] [decompilation]                                     │
│ [ ✓ Playable  lg ]   4 of 5 authors agree  ◉◉◉◉ avatar-circles                    │
├────────────────────────────────────────────┬─────────────────────────────────────┤
│ Tabs: [Overview] [History] [Reports (5)]   │ Details (Card, sticky top-20)        │
│                                            │ Source   github.com/… [Open ↗]       │
│ Overview:                                  │ Type     Decompilation              │
│  H2 Latest report — "Act 2 audio fixed"     │ Needs original files  ✓             │
│  AuthorChip · 3 h ago · v1.4.2             │ First seen   Mar 2, 2026             │
│  Known issues (prose)                      │ Last update  3 h ago                 │
│  Notes (prose)                             │ Port ID  portly:v1:… [copy]          │
│                                            │ [ Update this port ] (→ submit)      │
└────────────────────────────────────────────┴─────────────────────────────────────┘
```

- **Grid:** `lg:grid-cols-[1fr_320px]`; on mobile the Details card moves above the tabs.
- **History tab:** vertical timeline, newest first. Each entry: date, `StatusBadge` (sm), headline, `AuthorChip`. Status changes get a connector label ("In progress → Playable").
- **Reports tab:** each author's latest report as a compact card, trusted authors first; each has a `DropdownMenu` (copy event ID, mute author, trust author).
- **Source button** opens the link in a new tab with `rel="noopener noreferrer"`; the host is shown before the click.
- **Update this port** opens `#/submit` prefilled with this port's game, platform, project, and type.
- **Loading:** header and details skeletons; tabs disabled.
- **Empty (unknown id):** `EmptyState` "No reports for this port" + "Submit one" (prefilled) + "Back to reports".
- **Error:** `ErrorState` with Retry; cached data shown if available, with a "Showing cached data" `Alert`.

---

## 4. Submit — `#/submit`

Purpose: create or update a report quickly with no doubt about what gets published.

```
┌──────────────────────────────────────────┬───────────────────────────────────────┐
│ H1 "Submit a report"                     │ Preview (sticky top-20)                │
│                                          │ ReportCard exactly as it will appear   │
│                                          │ with border-beam                       │
│                                          │                                        │
│ Section: Port                            │ Port ID                                │
│  Game          [ combobox ▾ ]            │ portly:v1:sonic-mania:switch:…         │
│  Platform      [ select ▾ ]              │                                        │
│  Project       [ input ]                 │ ⓘ You're updating your report for      │
│  Project type  [ select ▾ ]              │   this port (shown when it exists)     │
│ Section: Status                          │                                        │
│  Status        [ select ▾ ]              │                                        │
│  Headline      [ input ]                 │                                        │
│  Source link   [ input ] ✓ github.com    │                                        │
│  Version       [ input ] (optional)      │                                        │
│ Section: Details                         │                                        │
│  Known issues  [ textarea ]  0/2000      │                                        │
│  Notes         [ textarea ]  0/2000      │                                        │
│  ☑ This project requires the player's    │                                        │
│    own legally obtained game files       │                                        │
│ Signing as  AuthorChip  [change]         │                                        │
│                          [ Publish ]     │                                        │
└──────────────────────────────────────────┴───────────────────────────────────────┘
```

- **Grid:** `lg:grid-cols-[1fr_380px]`; on mobile the preview becomes a "Preview" button opening a `Sheet`.
- **Game combobox** suggests existing games (from cache) to prevent duplicates; free text allowed.
- **Source link** validates on blur against the source-link rules; shows the host with a check, or an inline error saying what is wrong.
- **Validation:** `zod` schema via shadcn `form`; errors under each field; Publish disabled until valid.
- **Identity:** with no key, "Signing as" shows "New identity will be created" and a link to Settings → Identity; NIP-07 is used when detected.
- **Publish flow** (replaces the form area, form values kept):
  1. **Proof-of-work:** `animated-circular-progress-bar` with "Securing your report…" and a Cancel button.
  2. **Publishing:** list of relays, each with spinner → ✓ accepted / ✕ rejected (reason in tooltip).
  3. **Success** (≥ 2 relays accepted): `confetti` burst, "Report published", buttons "View port" and "Submit another".
  4. **Failure** (< 2 accepted): `ErrorState` "Only N relays accepted the report" + Retry (keeps the signed event; no new PoW).
- **Leaving with unsaved input** asks for confirmation (`AlertDialog`).

---

## 5. Settings — `#/settings`

Purpose: control identity, data sources, and filtering. Tabs persist in the URL
(`#/settings?tab=relays`). Layout: H1, then `Tabs` with vertical tab list on `lg`
(`grid-cols-[200px_1fr]`) and horizontal on mobile. Each section is a `Card`.

| Tab            | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Identity**   | Current key (`KeyText`), source (local or NIP-07), profile name field; buttons: Export backup (`Dialog` showing `nsec` behind a reveal toggle + copy + warning), Import key (`Dialog`), Create new identity (`AlertDialog`: old key is lost unless backed up)                                                                                                                                                                                                                               |
| **Relays**     | Table-like list: URL, status dot, latency, read/write `Switch`es, remove; "Add relay" input validating `wss://`; "Reset to defaults"                                                                                                                                                                                                                                                                                                                                                        |
| **Curation**   | Your trusted and muted authors as lists of `AuthorChip` with remove (both start empty); "Subscribed lists": other people's published lists (`KeyText` + remove) with "Subscribe to a list" (`Dialog` to paste an npub, previewing its size before confirming) and "Browse lists" (`Dialog` of every list published to the relays, newest first); "Publish my lists" `Switch` to share your own lists for others to subscribe to; the source-link rules shown read-only (built into the app) |
| **Appearance** | Theme (`Select`: System, Light, Dark); "Reduce motion" `Switch` (overrides system); "Smooth cursor" `Switch` (on by default)                                                                                                                                                                                                                                                                                                                                                                |

- Changes save immediately to localStorage (read synchronously, so filters and relays apply on first render) and show a `sonner` toast.
- Not yet built: relay latency (SimplePool exposes no per-relay timing) and the profile name field (display names aren't fetched anywhere yet).
- Destructive actions (remove all relays, new identity) use `AlertDialog`.

---

## 6. About — `#/about`

Single column, `max-w-3xl`, `text-base` prose, sections enter with `blur-fade`.

1. **What Portly is** — a tracker for community port progress; one paragraph, ending with the fact that reports link to source code only.
2. **How it works** — the same points as the landing cards, then "Under the hood": the relay diagram (your browser → relays → everyone else) and a short note on Nostr and relays.
3. **Moderation** — curation lists, how to switch lists, how list publishers handle valid complaints.
4. **Mirror it** (`id="mirror"`) — current CID or Arweave TX (`KeyText`), the gateway list (including the Arweave copy once its release announcement is found), and steps to pin it yourself.
5. **FAQ** — `Accordion`: "Can Portly be taken down?", "Who decides what's shown?", "Why do I need a key?", "What if I lose my key?", "Can I delete a report?".

---

## 7. Not found — any unknown route

Centered `EmptyState` with `dot-pattern`: "Page not found" and buttons "Go home"
and "Browse reports".
