# AGENTS.md - أمدرمان تقرأ

Arabic-first (RTL) public landing page for a community reading initiative in Omdurman. Vite + React 19 + Tailwind v4 (JS, no TypeScript). Single page, anchored sections. Deploys to Netlify.

## Commands
- `npm run dev` - local dev (port 5173)
- `npm run build` - production build to `dist/`
- `npm run lint` - eslint flat config
- `npm run preview` - serve built site

## Architecture rules
- Content lives ONLY in `src/data/*.json` (initiative, goals, offices). Never hardcode text/leadership in components.
- Replaceable links/identity/contact ONLY in `src/config/site.js` (WhatsApp, social, contact, logo). Keep placeholders - never invent URLs/numbers/emails/phones.
- Design tokens ONLY in `src/index.css` `@theme`. One card radius, one card shadow. Type: IBM Plex Sans Arabic (self-hosted, weights 400/500/700; preload in `src/fonts.js`).
- RTL: use logical properties (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`), never left/right.
- Every component: doc header (purpose / why / used-by / data) + comments explain intent, not syntax.
- SVG icons only (no icon lib, no emoji). No Lorem ipsum. No em-dashes.

## Content status
- Verified: tech & design office leaders (آسيا عبد الباقي رئيس المكتب، معاذ الدليل نائب رئيس المكتب). مظفر متوكل is NOT current head.
- Handoff list: `src/data/contentStatus.js` is the internal manifest (CLIENT_REQUIRED / PROVISIONAL / NONE_PROVIDED) - never import it, never invent what it marks. README "Client-supplied content still required" mirrors it (15 items).
- Pending client data: WhatsApp link, logo, Facebook/Instagram URLs, contact email + phone, origin story, domain, English name. Vision/mission/goals/tagline = provisional wording (internal TODO notes only, never public).

## Deployment (Netlify)
- `netlify.toml` (build `npm run build`, publish `dist`) + `.nvmrc` (Node 20) + `public/_headers` (CSP, security, immutable caching for `/assets/*`). HSTS has no `preload` until a production domain exists.

## Quality gate (Muaz-v3)
- Run anti-slop check before claiming done; quality gate ≥96/120 to ship.
- Verify: `npm run lint` + `npm run build` clean; RTL at 375/768/1024/1440; WCAG AA; reduced-motion respected.

## Lock
`.design-lock.md` is the design source of truth. Get sign-off before changing palette/type/layout fundamentals.
