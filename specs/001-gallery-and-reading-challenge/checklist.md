# Quality & Acceptance Checklist: Gallery, Weekly Reading Challenge & Blog-Post Content Workflow

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## A. Content & Domain Integrity
- [ ] `GLOSSARY.md` terms are used consistently across UI labels, file names, and tests (no invented synonyms).
- [ ] Zero invented client facts: no fake photos, no fake reader names, no fake books published as real initiative content.
- [ ] `_template.md` files in `src/content/gallery/` and `src/content/challenges/rounds/` are ignored by the runtime loaders and documented clearly in `src/content/README.md`.
- [ ] Adding a valid `.md` file to `src/content/gallery/` or `src/content/challenges/rounds/` renders automatically on rebuild without editing any React component.
- [ ] Every Album `officeId` (when specified) matches a valid `id` in `src/data/offices.json` (enforced by unit test).

## B. Reading Challenge & Friday Window (`/challenge`)
- [ ] `/challenge` is lazy-loaded as its own Vite chunk (not bundled in the landing page entry chunk).
- [ ] Active Weekly Book card shows title, author, total pages, and round summary.
- [ ] Per-Participant progress renders `currentPage / totalPages`, visual progress bar (`0–100%`), and semantic `قيد القراءة` / `أنهى الكتاب` status.
- [ ] Season Leaderboard displays Rank, Display Name, Total Points, Books Finished, Friday Streak, and Badges with deterministic tie-breaking.
- [ ] Friday Window computes strictly in `Africa/Khartoum` (`UTC+2`): closed Sat–Thu with live ticking countdown; open Fri `00:00–23:59` with remaining-time indicator.
- [ ] Friday Check-In form validates display name and page bounds (`1..totalPages`), auto-fills `totalPages` when "أنهيت الكتاب" is toggled, previews formatted Arabic text, copies to clipboard with inline status confirmation (never `window.alert`), and provides working WhatsApp share/community links.
- [ ] Pre-launch empty state renders cleanly when zero published rounds exist.

## C. Gallery Preview & Archive (`/` & `/gallery`)
- [ ] `/gallery` is lazy-loaded as its own Vite chunk.
- [ ] Landing page preview strip displays at most 3 recent Albums (or honest empty state) and links to `/gallery`.
- [ ] `/gallery` supports Office filter pills (when albums exist) and lazy-loads all images (`loading="lazy"`, `decoding="async"`).
- [ ] Photo Lightbox supports keyboard `ArrowLeft`/`ArrowRight`, `Escape` close, backdrop click close, visible focus rings, 44px touch targets, and restores focus to the opener button on close.

## D. Security, Routing & Design Lock
- [ ] Route triple-sync verified: `/gallery` and `/challenge` exist in `src/App.jsx`, `netlify.toml` (`status = 200` before `/*` 404), and `public/_headers` (no-cache list).
- [ ] CSP in `public/_headers` stays strictly intact (same `script-src` SHA-256 hash, `require-trusted-types-for 'script'`, `img-src 'self'`, `connect-src 'self'`, `form-action 'none'`).
- [ ] Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `console.*` calls in `src/`.
- [ ] Zero raw hex colors in new components; zero `transition-all`; zero `window` scroll listeners; CSS logical properties only.
- [ ] Full WCAG AA readability in both Navy (default) and Paper-White (`data-theme="light"`) themes.
- [ ] Zero horizontal overflow at `390px` mobile and `1280px` desktop; `prefers-reduced-motion` respected.

## E. Automated Gates (Orchestrator Verified)
- [ ] `npm run lint` exits `0` with 0 errors/warnings.
- [ ] `npm test` exits `0` with all existing + new unit/contract tests passing.
- [ ] `npm run build` exits `0` and `dist/assets/` confirms separate lazy chunks for `GalleryPage` and `ChallengePage`.
- [ ] `npm run test:e2e` passes (or manual browser checklist executed if Playwright browsers are skipped locally).
