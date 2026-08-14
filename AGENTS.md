# AGENTS.md - أمدرمان تقرأ

Arabic-first (RTL) public landing site for a community reading initiative in Omdurman. Vite + React 19 + Tailwind v4 (JS, no TypeScript). React Router v7: `/` landing (anchored sections), `/offices/:officeId` per-office pages, `*` not-found. Deploys to Netlify (SPA redirect in `netlify.toml`).

## Commands
- `npm run dev` - local dev (port 5173)
- `npm run build` - production build to `dist/`
- `npm run lint` - eslint flat config
- `npm run preview` - serve built site

## Architecture rules
- Content lives ONLY in `src/data/*.json` (initiative, goals, offices). Never hardcode text/leadership in components. Office detail-page copy (per-office `details[]`, `detailLabels`) belongs in `offices.json`.
- Replaceable links/identity/contact ONLY in `src/config/site.js` (WhatsApp, social, contact, logo). Keep placeholders - never invent URLs/numbers/emails/phones.
- Routing: real paths (`/offices/:id`), not query strings. In-site section links are Router `<Link to="/#id">` (work from any route; `ScrollManager` in `App.jsx` scrolls). Navbar scroll-spy runs only on `/`. Netlify rewrites unknown paths to `index.html`.
- Design tokens ONLY in `src/index.css` `@theme`. One card radius, one card shadow. Type: IBM Plex Sans Arabic (self-hosted, weights 400/500/700; preload in `src/fonts.js`).
- RTL: use logical properties (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`), never left/right.
- Every component: doc header (purpose / why / used-by / data) + comments explain intent, not syntax.
- SVG icons only (no icon lib, no emoji). No Lorem ipsum. No em-dashes.

## Content status
- Verified: tech & design office leaders (آسيا عبد الباقي رئيس المكتب، معاذ الدليل نائب رئيس المكتب). مظفر متوكل is NOT current head. Finance office: فاطمة سيف (المدير). Office name: مكتب التصميم والتقنية (renamed from المكتب التقني والتصميم per official copy 2026-08-13).
- Official office detail copy exists for: finance + tech-design (`offices.json.items[].details`, structured blocks: paragraph/heading/list). Other offices: empty until supplied.
- Handoff list: `src/data/contentStatus.js` is the internal manifest (CLIENT_REQUIRED / PROVISIONAL / NONE_PROVIDED) - never import it, never invent what it marks. README "Client-supplied content still required" mirrors it.
- Pending client data: WhatsApp link, logo, Facebook/Instagram URLs, contact email + phone, origin story, domain, English name. Vision/mission/goals/tagline + remaining office `details[]` = provisional wording (internal TODO notes only, never public).

## Deployment (Netlify)
- `netlify.toml` (build `npm run build`, publish `dist`) + `[[redirects]] /* -> /index.html 200` (SPA fallback) + `.nvmrc` (Node 20) + `public/_headers` (CSP, security, immutable caching for `/assets/*`). HSTS has no `preload` until a production domain exists.

## Quality gate (Muaz-v3)
- Run anti-slop check before claiming done; quality gate ≥96/120 to ship.
- Verify: `npm run lint` + `npm run build` clean; RTL at 375/768/1024/1440; WCAG AA; reduced-motion respected; deep links to `/offices/*` resolve on Netlify.

## Lock
`.design-lock.md` is the design source of truth. Get sign-off before changing palette/type/layout fundamentals.
