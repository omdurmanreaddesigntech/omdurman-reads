# Implementation Plan: Gallery, Weekly Reading Challenge & Blog-Post Content Workflow

**Branch**: `001-gallery-and-reading-challenge` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)
**ADR**: [ADR-0001](../../docs/adr/0001-frontend-only-markdown-content-and-friday-checkin.md) | **Glossary**: [GLOSSARY.md](../../GLOSSARY.md)

---

## Summary

Deliver three tightly aligned frontend-only additions on top of the existing React 19 + Vite 8 + Tailwind v4 SPA:
1. **Zero-Dependency Markdown Content Engine** (`src/lib/markdownContent.js`, `galleryContent.js`, `challengeContent.js`) loading plain `.md` blog-post files from `src/content/` via Vite `import.meta.glob(..., { query: '?raw', import: 'default', eager: true })`, with `_template.md` guides and Vitest schema-contract validation.
2. **Reading Challenge & Friday Leaderboard (`/challenge`)** — lazy-loaded page featuring the active Season, Weekly Book (`كتاب الأسبوع`), Participant page progress (`page X / Y` + `قيد القراءة` / `أنهى الكتاب`), cumulative Season Leaderboard (ranks, points, streaks, badges), Past Rounds archive, and an `Africa/Khartoum` (`UTC+2`) Friday Window with live countdown + on-site Check-In message builder (copy + WhatsApp share/community handoff).
3. **Initiative Gallery (`/` preview strip + lazy `/gallery` page)** — dated Event Albums optionally linked to existing Offices, Office filter pills, lazy-loaded WebP/JPEG photography, accessible keyboard-navigable Lightbox modal, and honest empty states until real photos are added.

---

## Technical Context

- **Language/Version**: JavaScript (ES2023+ / JSX, no TypeScript), Node `>=20` (local `v24.21.0`, CI Node `20`)
- **Primary Dependencies**: Existing only (`react@^19.2.8`, `react-dom@^19.2.8`, `react-router-dom@^7.18.2`, `tailwindcss@^4.3.3`, `@tailwindcss/vite@^4.3.3`, `@fontsource/cairo@^5.3.0`) — **0 new runtime dependencies**
- **Storage**: Git-backed Markdown (`src/content/gallery/*.md`, `src/content/challenges/rounds/*.md`) + JSON (`src/content/challenges/season.json`, `src/data/challenge.json`, `src/data/gallery.json`) — zero backend, zero database
- **Testing**: Vitest 4 (`tests/unit/*.test.js` in Node env) + Playwright 1.62 (`tests/e2e/smoke.spec.js` against `vite preview` production build) + ESLint 10 (`npm run lint`)
- **Target Platform**: Static SPA deployed to Netlify (primary) and optionally Windows IIS (`deploy/web.config.example`)
- **Performance Goals**: Landing page `/` stays lean by lazy-loading `GalleryPage` and `ChallengePage`; all gallery images use `loading="lazy"` + `decoding="async"` + explicit aspect ratios (zero CLS)
- **Constraints**: L1 static security, strict CSP (`public/_headers` untouched except no-cache shell list), zero scroll listeners (`IntersectionObserver` only), Cairo font only, Navy + Paper-White theme parity, RTL CSS logical properties only, Sudan `UTC+2` schedule truth
- **Delegation Target**: OpenCode CLI (`opencode v2.0.18`) using model `opencode/deepseek-v4.1-flash-free` sequentially per vertical-slice ticket, with independent orchestrator review and gate verification (`npm run lint`, `npm test`, `npm run build`)

---

## Constitution Check

| Gate | Requirement | Plan Compliance |
|---|---|---|
| **I. Frontend-Only L1 Static** | Zero backend, zero DB, zero custom CMS | **PASS** — Build-time Markdown files + client-side Check-In builder (copy + WhatsApp) |
| **II. Content Separated & Zero Invented Facts** | No hardcoded Arabic copy; no fake photos/names/books | **PASS** — All copy in `src/data/*.json` & `src/content/*.md`; `_template.md` ignored; honest empty states shipped |
| **III. Design Lock, RTL & Motion** | `@theme` tokens only, Cairo, logical CSS, zero scroll listeners, no `transition-all` | **PASS** — Reuses `SectionHeading`, `Reveal`, `btn-primary`/`btn-secondary`, `@theme` tokens, extends `.stagger` cleanly |
| **IV. Security, CSP & Route Triple-Sync** | Zero `dangerouslySetInnerHTML`; triple-sync routes in `App.jsx`, `netlify.toml`, `public/_headers` | **PASS** — Markdown parses to safe structured objects rendered as React text nodes; `/gallery` & `/challenge` added to all 3 files |
| **V. Simplicity & Automated Gates** | Zero unnecessary deps; unit + E2E + lint + build pass | **PASS** — Zero new npm deps; comprehensive Vitest + Playwright smoke specs |

*No Constitution violations.*

---

## Project Structure

### Prefactoring (Done First to Keep Code Clean & DRY)
- **`src/hooks/usePageMeta.js`** *(CREATE)*: Single hook capturing initial `document.title` and `<meta name="description">` once at boot (also exporting `DEFAULT_DOCUMENT_TITLE`) and safely restoring on unmount. Eliminates 4x duplication across `OfficeDetail.jsx`, `LegalPage.jsx`, `NotFound.jsx`, `ErrorBoundary.jsx`, and future `GalleryPage.jsx` / `ChallengePage.jsx`.
- **`src/components/icons.jsx`** *(MODIFY)*: Add `chevron`, `calendar`, `trophy`, `flame`, `camera`, `copy`, `check`, `close` inline 24x24 SVGs so `OfficeDetail`, `LegalPage`, `GalleryPage`, and `ChallengePage` share one icon registry with zero icon library deps.
- **`src/index.css`** *(MODIFY)*: Extend `.stagger > li` delays cleanly up to `nth-child(9)` (fixing the existing 9-card Offices cascade bug and supporting Gallery grids cleanly).
- **`src/components/Navbar.jsx`** *(MODIFY)*: Allow `initiative.navigation` items to support optional `path` (e.g. `"/gallery"`, `"/challenge"`) alongside hash anchors (`/#id`), deriving active state accurately on both `/` (scroll-spy) and dedicated routes (`pathname === item.path`). Keep desktop nav link count concise (`<= 7` items at `lg` 1024px) per Owner's final FR-010 choices.

### Content & Domain Logic Layer
```text
public/
└── images/gallery/                        # Official WebP/JPEG album photos served same-origin at /images/gallery/<album-id>/ (honors CSP img-src 'self' and works cleanly with plain string paths in Markdown)

src/
├── content/
│   ├── README.md                          # Short Arabic+English volunteer guide: "How to add an Album or Friday Round in 2 minutes"
│   ├── gallery/
│   │   └── _template.md                   # Commented Album template (ignored by loader because prefix "_")
│   └── challenges/
│       ├── season.json                    # Active Season metadata + Arabic scoring/rules labels
│       └── rounds/
│           └── _template.md               # Commented Weekly Book + Leaderboard Markdown table template (ignored by loader)
├── data/
│   ├── challenge.json                     # UI chrome labels for /challenge (headings, tabs, status pills, validation errors, empty state)
│   ├── gallery.json                       # UI chrome labels for / gallery preview + /gallery page (headings, filter labels, lightbox aria-labels, empty state)
│   └── initiative.json                    # Updated navigation entries (subject to Owner FR-010 review)
├── config/
│   └── site.js                            # Optional `challengeWhatsappPhone: ''` placeholder alongside existing `whatsappCommunityUrl`
└── lib/
    ├── markdownContent.js                 # Zero-dep pure JS parser: flat frontmatter (`---`), paragraphs, bullet media list (`src | caption`), pipe table (accepts AR/EN status aliases and empty/`-` badge cells -> [])
    ├── galleryContent.js                  # Loads `../content/gallery/*.md`, excludes `_*.md`, sorts date desc, exposes `getGalleryAlbums()`
    ├── challengeContent.js                # Loads `season.json` + `../content/challenges/rounds/*.md`, excludes `_*.md`, aggregates Season Leaderboard + tie-breaking
    └── fridayWindow.js                    # Pure Sudan UTC+2 (`Africa/Khartoum`) Friday Window state + countdown + WhatsApp Check-In formatter (guards cleanly when activeRound is null)
```

### UI Components & Lazy Routes
```text
src/components/
├── GalleryPreview.jsx                     # Landing page compact preview strip (up to 3 Albums or honest empty state + CTA to /gallery)
├── GalleryPage.jsx                        # Lazy-loaded /gallery page: Office filter pills, Album cards, expandable/open Album photo grid
├── LightboxModal.jsx                      # Accessible photo viewer: keyboard ArrowLeft/Right/Escape, focus trap/restore, captions, zero layout shift
├── ChallengePage.jsx                      # Lazy-loaded /challenge page: Hero header, Friday Window status/countdown, Weekly Book card, Tabs (Current Round Progress | Season Leaderboard | Past Rounds)
├── FridayCheckInCard.jsx                  # Unlocks on Friday: Name + Reading/Finished toggle + Page input (1..totalPages) + optional note -> Live preview + Copy with inline feedback + WhatsApp Share/Community links
└── LeaderboardTable.jsx                   # Responsive RTL leaderboard (desktop clean table + mobile cards, rank medal badges, page progress bar, streak & badges)
```

### Routing, Security & Test Surface
- **`src/App.jsx`** *(MODIFY)*: Lazy-import `GalleryPage` (`/gallery`) and `ChallengePage` (`/challenge`); add `<Reveal><GalleryPreview /></Reveal>` on `LandingPage` (placement subject to Owner FR-010 review).
- **`netlify.toml`** *(MODIFY)*: Add `status = 200` SPA rewrites for `/gallery` and `/challenge` BEFORE the `/* -> 404` catch-all.
- **`public/_headers`** *(MODIFY)*: Append `/gallery, /challenge` to line 32 `Cache-Control: public, max-age=0, must-revalidate` (CSP line 24 stays 100% unchanged!).
- **`tests/unit/`** *(CREATE + MODIFY)*:
  - `tests/unit/markdownContent.test.js` — parser happy paths, Arabic text, tables, bullet lists, malformed inputs
  - `tests/unit/fridayWindow.test.js` — Sudan `UTC+2` exact boundary tests (`Thu 21:59:59Z`, `Thu 22:00:00Z`, `Fri 21:59:59Z`, `Fri 22:00:00Z`), countdown math, Check-In WhatsApp message builder & validation
  - `tests/unit/challengeContent.test.js` — Season aggregation, tie-breaking, progress percentages, real content contract checks
  - `tests/unit/galleryContent.test.js` — Album sorting, `_template.md` exclusion, `officeId` referential integrity against `offices.json`
- **`tests/e2e/smoke.spec.js`** *(MODIFY)*: Smoke tests for `/gallery` and `/challenge` rendering, theme toggle parity, empty/populated states, and Friday Check-In validation (via Playwright clock mocking `page.clock`).

---

## 6-State Completeness Matrix

| View / Component | 1. Idle | 2. Loading | 3. Empty / Zero-State | 4. Success | 5. Error / Validation | 6. RTL / Mobile (`390px`) / Theme |
|---|---|---|---|---|---|---|
| **GalleryPreview & `/gallery`** | Shows up to 3 / all Albums with Office filter | Lazy chunk `PageFallback` + `loading="lazy"` images | Honest Arabic coming-soon card + link to WhatsApp/activities | Smooth Office filtering & Lightbox zoom | Missing/broken optional caption safely omitted; bad route -> `NotFound` | Logical margins/padding, 1-col mobile / 3-col desktop, WCAG AA in Navy & Paper |
| **LightboxModal** | Closed (`null`) | Native image decode | N/A | Opens focused on close button; arrows cycle photos | Escape & backdrop click close cleanly, restoring trigger focus | Full-viewport safe padding, 44px touch buttons, RTL-correct prev/next chevrons |
| **`/challenge` & Leaderboard** | Weekly Book + Active Round + Season standings | Lazy chunk `PageFallback` | Honest Arabic pre-launch card explaining Friday challenge | Instant tab switching (Round / Season / Archive) | Invalid round data blocked at test/CI time | Responsive cards on mobile (`<md`), structured RTL table on desktop, zero horizontal overflow |
| **FridayCheckInCard** | Sat–Thu: Countdown timer + disabled state; Fri: Active form | Instant client compute | Optional reflection empty -> omitted cleanly from message | Copy button shows inline Arabic confirmation badge (`تم النسخ`) + WhatsApp link | Inline Arabic error messages for empty name or out-of-range page (`1..totalPages`); clipboard failure reveals selectable fallback text | Full-width 44px+ touch controls on mobile, logical icon/input spacing, Navy + Paper contrast |

---

## Complexity Tracking

*No violations to justify — zero new dependencies, zero backend infrastructure, clean reuse of existing patterns.*
