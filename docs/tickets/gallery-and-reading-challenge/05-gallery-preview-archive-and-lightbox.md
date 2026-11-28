# 05: Initiative Gallery preview strip, `/gallery` Event Albums archive, and Lightbox

**What to build:** Showcase official initiative photography without slowing down the landing page. Add a compact Gallery preview strip on `/` (up to 3 recent Albums linking to `/gallery`, or an honest Arabic upcoming state when no albums exist yet) and a dedicated lazy-loaded `/gallery` archive organized by dated Event Albums, filterable by organizing Office, with lazy-loaded photos and an accessible keyboard-navigable Lightbox viewer.

**Blocked by:** 01: Prefactor shared chrome and routing, 02: Zero-dependency Markdown content engine and volunteer blog-post templates.

**Status:** verified

- [x] Landing page `/` shows a compact Gallery preview strip (max 3 recent Albums or an honest upcoming state) linking to `/gallery`, without pulling `/gallery` code into the landing page's initial bundle.
- [x] `/gallery` renders Event Albums sorted newest-first from Markdown files, supports filtering by Office when Albums exist, and lazy-loads all images (`loading="lazy"`, `decoding="async"`).
- [x] Opening any Photo launches a Lightbox modal supporting Next/Previous navigation (RTL-intuitive arrows + keyboard `ArrowLeft`/`ArrowRight`), captions, `Escape` and backdrop close, 44px touch targets, and focus restoration to the opener.
- [x] Zero placeholder or unlicensed stock photos are shipped; empty archive renders an honest Arabic coming-soon card.
- [x] `/gallery` is triple-synced in app routing, Netlify 200 redirects (before the 404 catch-all), and no-cache headers while preserving strict CSP (`img-src 'self'`).
- [x] Unit/contract tests verify Album sorting, `_template.md` exclusion, and `officeId` referential integrity against `offices.json`; lint, tests, and build pass.
