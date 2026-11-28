# 03: Reading Challenge page, Weekly Book progress, and Season Leaderboard

**What to build:** Deliver a dedicated, lazy-loaded `/challenge` page for the Reading Challenge (`تحدي القراءة`). Visitors can inspect the active Season, see the current Weekly Book (`كتاب الأسبوع` with title, author, and total pages), check every Participant's page progress (`currentPage / totalPages` with visual progress bar and `قيد القراءة` / `أنهى الكتاب` status), switch between Current Round Progress, cumulative Season Leaderboard (ranks, points, books finished, streaks, and badges with deterministic tie-breaking), and Past Rounds archive. When no rounds are published yet, an honest Arabic pre-launch state explains the challenge without inventing fake readers or books.

**Blocked by:** 01: Prefactor shared chrome and routing, 02: Zero-dependency Markdown content engine and volunteer blog-post templates.

**Status:** verified

- [x] Visiting `/challenge` directly or via navigation loads a dedicated lazy chunk (not bundled into the landing page entry chunk) and sets an Arabic page title and meta description.
- [x] Active Weekly Book card, Current Round Participant progress list, cumulative Season Leaderboard, and Past Rounds archive all render cleanly from Markdown round files and Season metadata.
- [x] Ties on the Season Leaderboard break deterministically (total points → books finished → streak → Arabic display name).
- [x] When zero rounds are published, an honest Arabic pre-launch state is displayed with zero invented names or books.
- [x] Layout works across Navy and Paper-White themes with WCAG AA contrast, RTL logical styling, and zero horizontal overflow on 390px mobile (card layout on mobile, clean table on desktop).
- [x] `/challenge` is triple-synced in app routing, Netlify 200 redirects (before the 404 catch-all), and no-cache headers while keeping the strict CSP untouched.
- [x] Unit/contract tests validate challenge loading, aggregation, tie-breaking, and published round integrity; lint, tests, and build pass.
