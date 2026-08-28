# AGENTS.md - أمدرمان تقرأ

Arabic-first (RTL) public landing site for a community reading initiative in Omdurman. Vite + React 19 + Tailwind v4 (JS, no TypeScript). React Router v7: `/` landing (anchored sections), `/offices/:officeId` per-office pages, legal pages (paths from `legal.json`), `*` not-found. Deploys to Netlify (redirects in `netlify.toml`, real 404 status for unknown paths).

## Commands
- `npm run dev` - local dev (port 5173)
- `npm run build` - production build to `dist/`
- `npm run lint` - eslint flat config
- `npm run preview` - serve built site

## Testing (HTTP only)
- NEVER open `dist/*.html` via `file://` (double-click). Root-relative links (`/`, `/#id`) then resolve to the drive root and the browser shows a local directory listing (e.g. `Index of C:\`). It is a self-only local artifact, not a server exposure - but it breaks the SPA. Test only over HTTP: `npm run dev` (port 5173) or `npm run preview`.

## Architecture rules
- Content lives ONLY in `src/data/*.json` (initiative, goals, offices, officeDetails). Never hardcode text/leadership in components. Office grid data (`offices.json`: intro, closing, items with name/description/leaders, `detailLabels`) is separate from the per-office detail-page copy (`officeDetails.json`: `items[].details`) - the split keeps the official copy out of the landing bundle (OfficeDetail is lazy-loaded).
- Replaceable links/identity/contact ONLY in `src/config/site.js` (WhatsApp, social, contact, logo). Keep placeholders - never invent URLs/numbers/emails/phones.
- Routing: real paths (`/offices/:id`), not query strings. In-site section links are Router `<Link to="/#id">` (work from any route; `ScrollManager` in `App.jsx` scrolls). Navbar scroll-spy runs only on `/`. OfficeDetail + LegalPage are lazy-loaded (`React.lazy` in `App.jsx`) so the landing bundle excludes their code; `Suspense` fallback is `PageFallback`.
- 404: unknown paths return a real HTTP 404 (Netlify catch-all `/* -> /index.html` with `status = 404`) and render `NotFound.jsx` (sets title/meta). Known routes (`/offices/*`, legal paths) are enumerated in `netlify.toml` BEFORE the catch-all - KEEP legal paths in sync with `legal.json` or deep links return 404. `/offices/:unknown` returns 200 and shows OfficeDetail's own not-found state (standard SPA behavior). `public/404.html` is a static JS-free fallback for rewrites Netlify cannot apply.
- Design tokens ONLY in `src/index.css`: defaults in `@theme`, the themed (paper-white) override in the unlayered `html[data-theme="light"]` block. Never hardcode color values in components. One card radius, one card shadow (per-theme shadow is allowed). Type: Cairo (self-hosted via `@fontsource/cairo`, weights 400/500/700; preload in `src/fonts.js`). Cairo replaced IBM Plex Sans Arabic on 2026-08-15 because Plex's Arabic shaping in Chrome silently drops/corrupts ي after connectors (e.g. `الباقي` -> `الباق`).
- Theme toggle: navy default; the choice persists in `localStorage['omdurman-reads-theme']` (single source, matched by the CSP-hashed boot script in `index.html`). Keep `public/_headers` and the boot script in sync - editing one breaks the other.
- RTL: use logical properties (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`), never left/right.
- Every component: doc header (purpose / why / used-by / data) + comments explain intent, not syntax.
- SVG icons only (no icon lib, no emoji). No Lorem ipsum. No em-dashes.

## Content status
- Verified: tech & design office leaders (آسيا عبد الباقي رئيس المكتب، معاذ الدليل نائب رئيس المكتب). مظفر متوكل is NOT current head. Finance office: فاطمة سيف (المدير). Office names per the official org chart (2026-08-28): مكتب الإدارة (was المكتب التنفيذي), مكتب شؤون العضوية (was مكتب العضوية), مكتب التقنية والتصميم (was مكتب التصميم والتقنية, itself renamed from المكتب التقني والتصميم on 2026-08-13), مكتب الإعلام والعلاقات العامة (was المكتب الإعلامي). Others unchanged: المكتب المالي، المكتب الاجتماعي (alias الأمانة الاجتماعية in the org chart), مكتب المكتبات، مكتب السوشيال ميديا، مكتب المشاريع، مكتب الأنشطة المصاحبة.
- Official office detail copy exists for all 10 offices (`officeDetails.json.items[].details`, structured blocks: paragraph/heading/list; 10 blocks per office - رؤية/رسالة/أهداف/اختصاصات ومهام/أهم الأنشطة).
- Handoff list: `src/data/contentStatus.js` is the internal manifest (CLIENT_REQUIRED / PROVISIONAL / NONE_PROVIDED) - never import it, never invent what it marks. README "Client-supplied content still required" mirrors it.
- Pending client data: WhatsApp link, Facebook/Instagram URLs, contact email + phone, origin story, domain, English name. Logo: PROVIDED (JPEG + WebP wired via `brandAssets`; a transparent PNG/SVG remains the preferred final asset). Vision/mission/goals/tagline + remaining office `details[]` = provisional wording (internal TODO notes only, never public).

## Deployment (Netlify)
- `netlify.toml` (build `npm run build`, publish `dist`): known client routes (`/offices/*`, legal paths) rewrite to `index.html` with 200; a catch-all `/* -> /index.html` with `status = 404` gives unknown paths a real 404 that renders the client NotFound. `.nvmrc` (Node 20) + `public/_headers` (CSP, security, immutable caching for `/assets/*`, no-cache for the SPA shell). `public/og-image.png` is the social share preview (meta in `index.html`); `public/404.html` is a JS-free static fallback. HSTS has no `preload` until a production domain exists.
- The CSP in `public/_headers` pins a sha256 of the theme boot script in `index.html` - keep them in sync. Add no new inline scripts without updating both.
- Netlify's `status = 404` behavior cannot be exercised by `vite preview`; verify locally (client NotFound renders for unknown paths) and confirm the status on a deployed URL.

## Local hosting (IIS, Windows only)
- If the built site is hosted on IIS, publish ONLY `dist/` into the site's physical path - never the repo root or a drive root (directory browsing would list them), keep directory browsing disabled, and add the SPA rewrite + security headers via `deploy/web.config.example` (requires the free URL Rewrite module; without it IIS returns a 500 config error). Keep `deploy/` out of `public/` so `web.config` never ships to Netlify. Full steps: README "Deploying with IIS".

## Quality gate (Muaz-v4)
- Run anti-slop check before claiming done; pass = `scripts/anti_slop.py <src> --fail-on HIGH` CLEAN (the two MEDIUM exceptions below are owner-approved and documented, never silently ignored) + `quality_gate.py <src> --tokens design-system/omdurman-reads/tokens.json --stack react` tokens/budget PASS (target ≥128/160; 160 is a perfect design). Gate scripts live in the muaz-skill (`~/.config/opencode/skills/muaz-skill/scripts/`).
- Approved exceptions (DECISIONS.md D-00N/D-01N, owner 2026-08-16): navbar frosted glass on the scrolled state; theme-toggle hover/focus label chip. Both are MEDIUM only - any NEW MEDIUM+ hit blocks shipping.
- Verify: `npm run lint` + `npm run build` clean; RTL at 375/768/1024/1440; WCAG AA; reduced-motion respected; deep links to `/offices/*` resolve on Netlify.

## Lock
`.design-lock.md` is the design source of truth. Get sign-off before changing palette/type/layout fundamentals.
