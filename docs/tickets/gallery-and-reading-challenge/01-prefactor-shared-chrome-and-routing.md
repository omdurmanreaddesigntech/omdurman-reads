# 01: Prefactor shared page metadata, icons, stagger timing, and route-aware navigation

**What to build:** Prepare the existing site shell for standalone pages without changing any visible behavior on existing routes. Visitors navigating across the landing page, all ten Office pages, all four Legal pages, and the NotFound/Error pages see accurate page titles restored cleanly on navigation, all nine branch Office cards animate in smooth sequence, and the Navbar cleanly highlights either landing-page anchor sections or standalone page routes in both Navy and Paper-White themes.

**Blocked by:** None (can start immediately).

**Status:** verified

- [x] Page titles and meta descriptions reset cleanly to the initial document baseline across every existing route, including recovery from an error boundary.
- [x] Shared chevron and upcoming UI icons live in one central inline SVG registry with zero new dependencies and no duplicated inline chevron helpers.
- [x] All nine branch Office cards cascade smoothly in sequence instead of cards 7–9 firing ahead of earlier cards.
- [x] The Navbar supports standalone page links alongside landing-page anchor links, marking the active route accurately on desktop and mobile while keeping existing links, ThemeToggle, and mobile menu accessibility (Escape, outside tap, focus return) intact.
- [x] Existing lint, unit tests, and production build pass with zero regressions.
