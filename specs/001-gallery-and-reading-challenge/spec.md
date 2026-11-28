# Feature Specification: Gallery, Weekly Reading Challenge & Blog-Post Content Workflow

**Feature Branch**: `001-gallery-and-reading-challenge`
**Created**: 2026-11-28
**Status**: Draft — Ready for Owner Review (includes explicit review markers before OpenCode handoff)
**Input**: Frontend-only initiative updates: (1) Gallery preview strip on `/` + dedicated `/gallery` Event Albums archive, (2) dedicated `/challenge` Reading Challenge & Friday Leaderboard centered on one Weekly Book with per-participant page progress/completion, Friday Check-In window (Sudan `UTC+2`), Season standings, streaks & badges, and (3) blog-post-style Markdown content workflow without a CMS.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Weekly Book & Season Leaderboard Discovery (Priority: P1)

A community visitor opens the dedicated Reading Challenge page (`/challenge`) on any day of the week to see the current **Weekly Book** (`كتاب الأسبوع`), where every **Participant** stands (current page out of total pages or completed status), and the cumulative **Season Leaderboard** (`لوحة المتصدرين`) with ranks, points, Friday streaks, and badges.

**Why this priority**: The Reading Challenge is the Owner's highest-priority engagement feature and drives weekly repeat visits to the site.

**Independent Test**: Navigate directly to `/challenge` (and via Navbar), verify the active Weekly Book card, Participant progress bars (`page X / Y` and `أنهى الكتاب`), Season vs. Current Round view switcher, Past Rounds archive, and empty/upcoming state when no rounds are published yet.

**Acceptance Scenarios**:

1. **Given** an active Season and at least one published Round exist, **When** a visitor opens `/challenge`, **Then** they see the active Weekly Book (title, author, total pages, round summary), the current Round's Participant progress list (page reached, percentage progress bar, and `قيد القراءة` / `أنهى الكتاب` status), and the cumulative Season Leaderboard (rank, display name, points, books finished, streak, and badges).
2. **Given** multiple Rounds have been published in the Season, **When** a visitor switches between the Season Leaderboard, Current Round progress, and Past Rounds archive, **Then** each view updates immediately without full page reload and preserves accurate ranking and tie-breaking.
3. **Given** no Round files are published yet (pre-launch), **When** a visitor opens `/challenge`, **Then** an honest Arabic upcoming/empty state is displayed explaining how the Weekly Book challenge works and when the Friday Window opens — never fabricated readers or fake books.

---

### User Story 2 — Friday Check-In Window & WhatsApp Participation Handoff (Priority: P1)

Every Friday (`00:00`–`23:59` Sudan time, `Africa/Khartoum` UTC+2), the Reading Challenge page unlocks the **Friday Window** (`نافذة الجمعة`) so Participants can log their **Check-In** (display name, current page or book finished toggle, optional brief takeaway) and generate a ready-formatted Arabic message to copy or share via WhatsApp so the team can verify and publish updated standings. Saturday through Thursday, visitors see the live countdown to the next Friday Window while keeping the Leaderboard fully readable.

**Why this priority**: This delivers the core weekly gamification loop while staying 100% frontend-only and preventing unverified leaderboard spam.

**Independent Test**: Evaluate the Friday Window across boundary timestamps (`Thu 23:59:59`, `Fri 00:00:00`, `Fri 23:59:59`, `Sat 00:00:00` Sudan time); on Friday, fill the Check-In form, verify page bounds validation (`1..totalPages` or finished = `totalPages`), copy formatted text with accessible toast/inline confirmation, and verify the WhatsApp share/community action opens safely.

**Acceptance Scenarios**:

1. **Given** the current Sudan time is Saturday through Thursday, **When** a visitor views `/challenge`, **Then** the Leaderboard remains visible and the participation area displays a closed status badge plus a live countdown (days, hours, minutes, seconds) to Friday `00:00` Sudan time.
2. **Given** the current Sudan time is Friday (`00:00`–`23:59`), **When** a visitor views `/challenge`, **Then** the Friday Window displays an active open banner (with time remaining until midnight Sudan time) and reveals the Check-In form pre-filled with the active Weekly Book's title and total page count.
3. **Given** the Friday Check-In form is open, **When** a Participant enters their display name and either a valid page number (`1` to `totalPages`) or selects "أنهيت الكتاب", **Then** the site validates input inline, displays a preview of the formatted Arabic Check-In message, lets them copy it in one tap (with accessible status feedback, never `window.alert`), and provides a safe external link to share/paste it in WhatsApp.
4. **Given** invalid input (empty name, page `< 1`, or page `> totalPages`), **When** the Participant tries to generate or copy their Check-In, **Then** clear Arabic field-level validation messages appear and submission is blocked until corrected.

---

### User Story 3 — Initiative Gallery Preview & Dedicated `/gallery` Archive (Priority: P2)

A visitor browsing the landing page (`/`) sees a compact **Gallery** preview strip showcasing recent official **Albums** (or a clean upcoming state when no albums exist yet) with a link to `/gallery`. On `/gallery`, visitors browse dated Event Albums (optionally filtered by organizing **Office**), open any Album to view its **Photos** with captions in an accessible keyboard-navigable lightbox modal.

**Why this priority**: Keeps the website fresh and visually alive with real initiative activity without slowing down landing-page load times on Sudan mobile networks.

**Independent Test**: Visit `/` to verify the compact preview strip (max 3 Album cards or honest empty state), navigate to `/gallery`, filter by Office when albums exist, open a photo in the lightbox, navigate with keyboard arrows, and close with `Escape` returning focus to the trigger.

**Acceptance Scenarios**:

1. **Given** published Gallery Albums exist, **When** a visitor scrolls to the Gallery preview section on `/`, **Then** up to 3 most-recent Albums appear with lazy-loaded cover photos, titles, dates, and a link to `/gallery`.
2. **Given** a visitor opens `/gallery`, **When** Albums are available, **Then** they can filter Albums by Office (e.g., all offices, Activities, Libraries) and open an Album's photos in a full-screen lightbox supporting Next/Previous navigation, RTL arrow intuition, captions, and `Escape` / outside-click close with focus restoration.
3. **Given** zero official Albums are published yet, **When** a visitor views the Gallery preview on `/` or visits `/gallery`, **Then** an honest Arabic coming-soon empty state is displayed with a link back to initiative activities/WhatsApp — zero placeholder or stock photos.

---

### User Story 4 — Blog-Post-Style Markdown Content Publishing Without a CMS (Priority: P2)

An initiative volunteer (Design & Tech or Media Office) publishes a new Gallery Album or a new Friday Reading Challenge Round by creating or editing a single plain-text Markdown file in the repository (in VS Code or GitHub Web UI) following an included template, without building or hosting a CMS or database. Automated contract tests catch malformed files before deployment.

**Why this priority**: Directly satisfies the Owner's requirement to keep the website continuously updated with minimal maintenance effort.

**Independent Test**: Add a valid Markdown Album file and Round file following the documented `_template.md` guides, run `npm test` and `npm run build`, and confirm the new Album and Round appear automatically on `/gallery` and `/challenge` with zero component edits; confirm an intentionally malformed test fixture is caught by validation tests.

**Acceptance Scenarios**:

1. **Given** a volunteer copies `_template.md` to a dated `.md` file in the Gallery or Challenge content directory and fills frontmatter + table/list items, **When** the site builds, **Then** the new Album or Round automatically appears sorted newest-first without editing any React component.
2. **Given** a file name starts with `_` (e.g., `_template.md`), **When** the site loads content, **Then** template files are automatically ignored and never rendered publicly.
3. **Given** a volunteer makes a schema mistake (missing required title, negative/zero `totalPages`, `currentPage > totalPages`, duplicate `id`, or unknown `officeId`), **When** `npm test` runs locally or in CI, **Then** the data-contract test suite fails with a clear message identifying the offending file and field.

---

### Edge Cases

- **Diaspora Timezones**: A Participant in London (`UTC+0`) or Riyadh (`UTC+3`) visits `/challenge` at `23:30` Thursday London time (`01:30` Friday Sudan time) → Window MUST show **Open** based on `Africa/Khartoum` (`UTC+2`), never the browser's local timezone.
- **Midnight Transition While Page Is Open**: A visitor leaves `/challenge` open across `23:59:59 -> 00:00:00` Sudan time → countdown ticks every second and transitions automatically between Closed and Open states without requiring a manual refresh.
- **Page Clamping & Completion**: If a Participant marks `أنهيت الكتاب`, `currentPage` automatically locks to `book.totalPages` (`100%`). If a Markdown round has `status: finished`, progress displays `100%` cleanly.
- **Ties on Season Leaderboard**: When two Participants have equal total points, ties break deterministically by: (1) books finished (descending), (2) highest Friday Streak (descending), (3) Arabic alphabetical display name.
- **Clipboard API Unavailable**: If `navigator.clipboard` fails or is unavailable on an older mobile browser, the Check-In preview textarea remains selectable with a clear fallback hint so the Participant can still copy manually.
- **Deep Links & Unknown Slugs**: Direct visits to `/gallery` and `/challenge` MUST return HTTP `200` on Netlify (and render cleanly on reload), while unknown sub-paths fall through to `NotFound` cleanly.
- **Dual Theme & Mobile Viewport (`390px`)**: All new cards, tables/progress rows, lightbox modals, countdown badges, and Check-In forms MUST have WCAG AA contrast in both Navy and Paper-White themes, zero horizontal overflow on `390px` mobile, and full `prefers-reduced-motion` support.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST remain 100% frontend-only with zero backend API, zero runtime database, and zero custom runtime CMS.
- **FR-002**: System MUST provide a dedicated lazy-loaded `/challenge` route displaying the active Season, current Weekly Book (`title`, `author`, `totalPages`), per-Participant progress (`currentPage`, percentage bar, `reading` vs `finished` status), cumulative Season Leaderboard (rank, display name, points, books finished, streak, badges), and Past Rounds archive.
- **FR-003**: System MUST compute the Friday Window (`00:00`–`23:59` Fridays) exclusively in Sudan Standard Time (`Africa/Khartoum`, `UTC+2`), showing a live countdown Saturday–Thursday and unlocking the Check-In panel on Fridays.
- **FR-004**: On Fridays, the Check-In panel MUST let Participants enter a display name, choose `reading` (with validated page number `1..totalPages`) or `finished`, add an optional short reflection, preview the formatted Arabic message, copy it to clipboard with inline/toast confirmation (never `window.alert`), and open WhatsApp cleanly.
- **FR-005**: System MUST provide a compact Gallery preview section on `/` (max 3 recent Albums or an honest empty state) and a dedicated lazy-loaded `/gallery` page supporting Office filtering and an accessible keyboard-navigable Photo lightbox.
- **FR-006**: System MUST load Gallery Albums and Reading Challenge Rounds from build-time Markdown files (`src/content/gallery/*.md` and `src/content/challenges/rounds/*.md`) following a documented blog-post format (`_template.md` ignored automatically), rendered exclusively as safe React text nodes (zero raw HTML injection).
- **FR-007**: System MUST keep all new routes triple-synced across React Router, Netlify redirects (`status = 200` before `/*` 404), and Netlify cache headers while preserving the strict CSP (`script-src` SHA-256 hash, `require-trusted-types-for 'script'`, `img-src 'self'`, `form-action 'none'`).
- **FR-008**: System MUST enforce automated data-contract tests validating every published Album and Round file plus deterministic unit tests for the Markdown parser, Sudan Friday Window calculator, and Leaderboard aggregator.
- **FR-009**: `[NEEDS CLARIFICATION: Extra Reading Challenge ideas]` — Owner noted additional gamification/challenge ideas (e.g., exact point formula, custom badges/levels, optional on-device local page bookmark in `localStorage`, book suggestion link, or weekly book quotes). Draft uses clean, extensible defaults (`finished` = 100 pts, `reading` = proportional page % pts, badges array from round file) until Owner adds custom rules during review.
- **FR-010**: `[NEEDS CLARIFICATION: Existing Navbar links & landing section edits/removals]` — Owner indicated intent to modify or remove some existing links/sections. Draft preserves 100% of existing items and adds `المعرض` (`/gallery`) and `تحدي القراءة` (`/challenge`) cleanly until Owner specifies exact edits/removals during review.
- **FR-011**: `[NEEDS CLARIFICATION: Launch content & WhatsApp check-in destination]` — Confirm (a) whether to include Week 1's real Weekly Book at launch or launch with the upcoming empty state + `_template.md`, and (b) whether Check-In sharing should target the existing WhatsApp Community link (`siteConfig.whatsappCommunityUrl`) + WhatsApp Share picker, or also configure a dedicated coordinator phone number (`siteConfig.challengeWhatsappPhone`) for direct `wa.me` prefill.

### Key Entities *(Domain Model — see `GLOSSARY.md`)*

- **Album**: `id`, `title`, `date` (ISO `YYYY-MM-DD`), `location`, `officeId` (optional reference to an Office in `offices.json`), `cover` (same-origin image path), `summary` (plain text paragraphs), `photos[]` (`{ src, caption }`).
- **Season**: `id`, `title`, `description`, `startDate`, `endDate`, `status` (`active` | `archived`), `scoringRules` (Arabic rules summary).
- **Round**: `id`, `seasonId`, `roundNumber`, `fridayDate` (ISO `YYYY-MM-DD`), `book` (`{ title, author, totalPages }`), `summary` (plain text), `entries[]` (`{ name, currentPage, status: 'reading' | 'finished', points, streak, badges[] }`).
- **SeasonStanding** *(derived from all published Rounds in a Season)*: `rank`, `name`, `totalPoints`, `booksFinished`, `roundsParticipated`, `currentStreak`, `badges[]`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Adding a new Gallery Album or Friday Round requires creating/editing **1 Markdown file** (plus compressed WebP photos for albums) with **0 React component edits** and publishes cleanly on the next build.
- **SC-002**: `npm run lint`, `npm test` (including new parser, Friday Window, Leaderboard, and content-contract tests), `npm run build`, and `npm run test:e2e` all pass with `0` errors and `0` console warnings.
- **SC-003**: Landing page (`/`) initial JS bundle does **not** include `GalleryPage` or `ChallengePage` code (verified via Vite lazy chunks in `dist/assets/`), keeping first-paint fast on Sudan mobile connections.
- **SC-004**: Both `/gallery` and `/challenge` achieve WCAG AA contrast in Navy and Paper-White themes, `0px` horizontal overflow at `390px` viewport width, and `100%` keyboard operability (including lightbox Escape + focus return).
- **SC-005**: Security posture remains L1 static with zero new `dangerouslySetInnerHTML`/`innerHTML` sinks and zero CSP regressions in `public/_headers`.

## Assumptions

- Target audience is Arabic-first (RTL); all new UI copy lives in structured Arabic data/config files rather than hardcoded JSX strings.
- Official initiative photography will be optimized to WebP/JPEG (`<= 250 KB` per photo, `<= 1200px` wide) under `public/images/gallery/` (same-origin, honoring `img-src 'self'`).
- Existing 10 Offices (`offices.json`), 4 Legal pages (`legal.json`), and WhatsApp Community link (`site.js`) remain intact unless amended under FR-010.
