# Design system

Every page is built from shadcn/ui components and a small set of Magic UI
components on top of the tokens below. Pages never define their own colors,
spacing, or type sizes. Page-by-page layouts are in [pages.md](pages.md).

## 1. Principles

1. **Data first.** The app pages are tools for reading and submitting reports. Content and status come before decoration.
2. **Effects have a job.** Magic UI is used heavily on the landing page and only for specific moments in the app (live updates, publishing progress, success). Never on dense lists.
3. **Status is never color alone.** Every status has a color, an icon, and a label.
4. **No external requests except relays.** Fonts, icons, and images are bundled. The site must render fully from any gateway with only relay connections at runtime.
5. **Text-only game identity.** No logos, box art, or game screenshots anywhere, including placeholders.
6. **Accessible by default.** WCAG 2.2 AA contrast, full keyboard use, visible focus, `prefers-reduced-motion` respected.

## 2. Tokens

Defined as CSS variables in `src/index.css` using the shadcn theme structure
(`--background`, `--foreground`, `--primary`, etc.), so every shadcn and Magic UI
component picks them up.

### Color

- **Base:** shadcn `zinc` neutral palette.
- **Theme:** dark by default, light available; follows the system setting until the user picks one.
- **Primary (brand accent):** lime. Used for primary buttons, focus rings, and links.
  - Dark theme: `--primary: oklch(0.9 0.2 128)` with `--primary-foreground: oklch(0.13 0 0)` (near-black text on lime).
  - Light theme: buttons keep the bright lime with dark text; text links and focus rings use `oklch(0.53 0.15 131)` so they meet AA contrast on white.
  - Never put white text on lime.
  - Lime sits next to emerald (`Complete`). The accent is kept at hue ~128 and emerald at ~162, and status badges always carry their icon and label, so the two never rely on color to be told apart.
- **Destructive:** shadcn default red.

### Status

One source of truth: `src/features/reports/status.ts` maps each status to its
label, icon, and token. `StatusBadge` is the only component that renders status.

| Status        | Label       | Icon (lucide)  | Token                | Hue     |
| ------------- | ----------- | -------------- | -------------------- | ------- |
| `planned`     | Planned     | `CircleDashed` | `--status-planned`   | slate   |
| `in-progress` | In progress | `Hammer`       | `--status-progress`  | amber   |
| `playable`    | Playable    | `Gamepad2`     | `--status-playable`  | sky     |
| `complete`    | Complete    | `CircleCheck`  | `--status-complete`  | emerald |
| `abandoned`   | Abandoned   | `CircleSlash`  | `--status-abandoned` | rose    |

Badges use a 15% tinted background, a full-strength icon and text, and a 30% border.

### Typography

| Role                      | Font       | Size / line height                              | Weight |
| ------------------------- | ---------- | ----------------------------------------------- | ------ |
| Display (landing hero)    | Geist Sans | `text-5xl` → `text-7xl` at `lg`, tight tracking | 700    |
| H1 (page title)           | Geist Sans | `text-3xl`                                      | 600    |
| H2 (section)              | Geist Sans | `text-xl`                                       | 600    |
| H3 (card title)           | Geist Sans | `text-base`                                     | 600    |
| Body                      | Geist Sans | `text-sm` (app), `text-base` (landing, about)   | 400    |
| Meta (timestamps, counts) | Geist Sans | `text-xs`, `text-muted-foreground`              | 400    |
| Code (keys, CIDs, tags)   | Geist Mono | `text-xs`                                       | 400    |

### Spacing, radius, elevation

- **Spacing:** Tailwind 4px scale. Page sections `py-16` (landing `py-24`), card padding `p-4`/`p-6`, grid gaps `gap-4`/`gap-6`.
- **Radius:** `--radius: 0.75rem`. Cards `rounded-xl`, inputs and buttons `rounded-md`, badges `rounded-full`.
- **Elevation:** borders, not shadows. Cards use `border` + `bg-card`. Shadows only on popovers, dialogs, and sheets.

### Breakpoints

Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Design mobile first;
every page is specified for mobile and `lg`.

## 3. App shell

Shared by every page via `src/app/AppShell.tsx`.

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Header (sticky, h-14, bg-background/80 + backdrop-blur, border-b)        │
│ [◆ Portly]   Reports   Submit   About        ● 5/6 relays  [☾]  [⚙]     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│ <main> container: mx-auto max-w-6xl px-4 md:px-6                        │
│ (landing sections may go full-bleed; their content stays in max-w-6xl)  │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ Footer (border-t, py-10, text-sm)                                        │
│ CID bafy…x3k [copy]   Arweave tx …9Qa [copy]   Gateways ▾   Mirror it   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Header

- **Left:** wordmark `Portly` in Geist Sans 600 with a simple geometric mark (inline SVG, no external file).
- **Nav:** `Reports`, `Submit`, `About` as ghost `Button` links in `text-muted-foreground`. The current page gets no visual highlight; `aria-current` still marks it for screen readers.
- **Right:**
  - **Relay status:** a dot (green ≥ 3 connected, amber 1–2, red 0) and `N/M relays`; opens a `Popover` listing each relay's state and latency.
  - **Theme toggle:** Magic UI `animated-theme-toggler`.
  - **Settings:** icon `Button` (`variant="ghost"`, `size="icon"`) linking to `#/settings`.
- **Mobile (< `md`):** nav collapses into a `Sheet` opened by a menu icon; relay status shows the dot only.

### Footer

- Current build's IPFS CID and Arweave TX ID in Geist Mono, each with a copy button and `Tooltip`.
- `Gateways` `DropdownMenu` listing alternative URLs for the same build.
- `Mirror it` link to the mirroring section on `#/about`.

### Global UI

- **Toasts:** shadcn `sonner`, bottom-right (bottom-center on mobile).
- **Offline/degraded banner:** an `Alert` under the header when 0 relays are connected. Loading from the archive is planned (M9).
- **Page transitions:** none; content sections use `blur-fade` on first render only.

## 4. Component inventory

Add components with the shadcn CLI only. Generated files (shadcn and
Magic UI) live in `src/components/ui`, are excluded from linting, and are edited
only to apply tokens. The `cn` class helper is `src/lib/cn.ts`. A dev gallery of
every Magic UI component and status badge lives in `src/dev`, served at
`#/dev/gallery` and loaded only when visited.

### shadcn/ui

| Component                            | Used for                                       |
| ------------------------------------ | ---------------------------------------------- |
| `button`                             | All actions                                    |
| `card`                               | Report cards, panels, settings sections        |
| `badge`                              | Platform, project type, base for `StatusBadge` |
| `input`, `textarea`, `label`, `form` | Submit and settings forms                      |
| `select`                             | Status, platform, project type                 |
| `command` + `popover`                | Game combobox, relay status, author card       |
| `toggle-group`                       | Feed filters in the mobile filter sheet        |
| `tabs`                               | Port page and settings sections                |
| `dialog`, `alert-dialog`             | Key export/import, destructive confirmations   |
| `sheet`                              | Mobile nav and mobile feed filters             |
| `dropdown-menu`                      | Feed filters, gateways, report actions         |
| `tooltip`                            | Truncated values, exact timestamps             |
| `skeleton`                           | Loading states                                 |
| `alert`                              | Warnings, offline banner, unfiltered notice    |
| `separator`                          | Layout                                         |
| `switch`                             | Settings toggles                               |
| `avatar`                             | Author identicons                              |
| `accordion`                          | About FAQ                                      |
| `breadcrumb`                         | Port page                                      |
| `sonner`                             | Toasts                                         |

### Magic UI

| Component                        | Where                                      | Purpose                                    |
| -------------------------------- | ------------------------------------------ | ------------------------------------------ |
| `animated-grid-pattern`          | Landing hero background                    | Ambient motion behind the headline         |
| `animated-shiny-text`            | Landing hero eyebrow pill                  | "Community-run · Free · Open source"       |
| `dia-text-reveal`                | Landing hero headline                      | Cycles through target platforms            |
| `rainbow-button`                 | Landing primary CTA                        | "Browse ports"                             |
| `number-ticker`                  | Landing stats                              | Live counts                                |
| `marquee`                        | Landing latest reports                     | Scrolling strip of real report cards       |
| `bento-grid`                     | Landing "How it works"                     | Four cards, each with an example and a CTA |
| `animated-beam`                  | About "Under the hood"                     | Browser → relays → everyone else diagram   |
| `border-beam`                    | Landing featured port card, submit preview | Highlights one card                        |
| `terminal`                       | Landing mirrors section                    | `ipfs pin add` and the mirror URLs         |
| `blur-fade`                      | Section entrances (landing, about)         | First-render reveal                        |
| `animated-list`                  | Reports feed "Live" strip                  | New reports slide in                       |
| `animated-circular-progress-bar` | Submit page                                | Proof-of-work progress                     |
| `confetti`                       | Submit success                             | One burst per successful publish           |
| `animated-theme-toggler`         | Header                                     | Theme switch                               |
| `dot-pattern`                    | Empty states                               | Subtle background behind empty-state copy  |
| `meteors`                        | Reports page banner                        | Full-bleed header behind the page title    |
| `smooth-cursor`                  | Whole app (Settings → Appearance)          | Gliding pointer; on by default             |

Anything not listed needs a reason in the PR that adds it.

## 5. Shared app components

Built once in `src/components/`, composed from the inventory above.

| Component     | Anatomy                                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `StatusBadge` | Icon + label, tinted per §2; sizes `sm` and `lg`                                                                                             |
| `ReportCard`  | Game (H3) · platform badge · status badge · project name · headline (2-line clamp) · relative time · author avatar + short key · link host   |
| `PortHeader`  | Breadcrumb · game (H1) · project · platform + type badges · large status badge · agreement                                                   |
| `AuthorChip`  | Identicon `Avatar` + name or short key; on hover the identicon becomes a copy button. Opens `AuthorCard` (full key, trust, mute, their list) |
| `KeyText`     | Mono truncated key/CID/ID with copy button and tooltip                                                                                       |
| `EmptyState`  | `dot-pattern` background, icon, title, one-line hint, optional action                                                                        |
| `ErrorState`  | `Alert` (destructive) naming what failed and a retry action                                                                                  |
| `RelayStatus` | Header indicator and popover (§3)                                                                                                            |
| `FilterBar`   | Search input + a filter button with an active-filter count: `DropdownMenu` with submenus on desktop, `Sheet` of `ToggleGroup`s on mobile     |

Identicons are generated locally from the public key (deterministic SVG); no
external avatar services.

## 6. Motion

- Durations: 150 ms (hover/press), 250 ms (enter), Magic UI defaults otherwise.
- With `prefers-reduced-motion: reduce`: background patterns, marquee, beams,
  text reveals, meteors, and confetti are disabled or rendered static; number
  tickers show the final value. The smooth cursor turns off. Settings →
  Appearance → Reduce motion forces this regardless of the device setting.
- Animated backgrounds pause when off-screen.
- No motion on report lists beyond the live strip.

## 7. Content and voice

- Plain, direct, and factual. No hype in app pages; the landing page may be bolder.
- Status labels and button labels use sentence case.
- Times: relative ("3 h ago") with the exact timestamp in a `Tooltip`.
- Keys: `npub1abcd…wxyz` (first 4, last 4 after the prefix).
- Counts use thousands separators ("12,345 reports") and are singular only for exactly one.
- Empty, loading, and error copy is specified per page in [pages.md](pages.md).
