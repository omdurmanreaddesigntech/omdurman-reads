# أمدرمان تقرأ (`omdurman-reads`) Constitution

## Core Principles

### I. Frontend-Only L1 Static Posture (NON-NEGOTIABLE)
The public website MUST remain a 100% frontend-only static React SPA deployed to Netlify (with optional IIS compatibility). No backend server, no runtime database, no user authentication system, and no custom runtime CMS may be introduced unless explicitly ratified by a new ADR and security tier upgrade. All dynamic-feeling workflows (such as the Friday check-in) MUST operate client-side and hand off cleanly via static channels without loosening L1 security guarantees.

### II. Content Separated From UI & Zero Invented Facts (NON-NEGOTIABLE)
Initiative copy, office details, gallery albums, and reading challenge rounds MUST live exclusively in `src/data/*.json`, `src/content/**/*.md`, or `src/config/site.js` — never hardcoded inside UI components. Client-supplied facts (official photography, participant names, books, verified stats, social links, production domain) MUST NEVER be invented, scraped, or filled with placeholder stock media; when real data is absent, components MUST render an honest Arabic empty/upcoming state.

### III. Strict Design Lock, RTL Integrity & Motion Discipline
All UI work MUST obey `design-system/omdurman-reads/MASTER.md` and `src/index.css`:
- **Palette & Dual Theme**: Use `@theme` CSS tokens only (zero raw hex codes in components) with full WCAG AA contrast parity across Navy (default) and Paper-White (`html[data-theme="light"]`).
- **Typography**: Cairo (Arabic subset, self-hosted via `@fontsource/cairo`) only; fluid `clamp()` scale.
- **RTL Logical Properties**: Use logical CSS properties exclusively (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`).
- **Motion & Performance**: Zero `window` scroll listeners (use `IntersectionObserver`), zero `transition-all`, honor `prefers-reduced-motion` and mobile (`<=767px`) reveal rules, keep `backdrop-blur-xl` restricted exclusively to the fixed scrolled/open Navbar, and lazy-load secondary routes (`React.lazy`) + gallery media (`loading="lazy"`, optimized WebP/JPEG).

### IV. Strict Security, CSP & Triple-Sync Route Discipline
- **Zero Unsafe DOM Sinks**: Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval`. Markdown content MUST parse into structured plain-text data rendered as React text nodes so `require-trusted-types-for 'script'` stays intact.
- **CSP Integrity**: Preserve `public/_headers` (`img-src 'self'`, `connect-src 'self'`, `form-action 'none'`, `script-src` SHA-256 pin for the `index.html` theme boot script). Any edit to line 46 of `index.html` MUST update the SHA-256 pin in `public/_headers` in the same change.
- **Route Triple-Sync**: Every top-level client route MUST be declared consistently across `src/App.jsx`, `netlify.toml` (`status = 200` rule placed BEFORE the `/* -> 404` catch-all), and `public/_headers` (no-cache SPA shell list).

### V. Simplicity, Modularity & Automated Verification Gates
Prefer minimal, readable JavaScript/JSX with zero speculative abstractions and zero unnecessary third-party packages (especially packages that bloat bundle size for Sudan mobile networks or pull Node polyfills into the browser). Every feature MUST include unit/data-contract tests in `tests/unit/` and E2E coverage in `tests/e2e/`, and MUST pass `npm run lint`, `npm test`, and `npm run build` cleanly before landing.

## Operational Constraints & Delegation Rules

- **Stack**: React 19 (JS/JSX, no TypeScript), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, ESLint 10, Vitest 4, Playwright 1.
- **Timezone Truth**: All initiative schedule windows (including the Friday Reading Challenge check-in window) MUST evaluate in Sudan Standard Time (`Africa/Khartoum`, `UTC+2`), never raw local browser timezone.
- **OpenCode Delegation Boundary**: When delegating vertical slices via `/opencode-delegate`, the implementer writes code only (never runs `git commit` or `git push`), and the orchestrator independently re-runs all gates (`npm run lint`, `npm test`, `npm run build`) and reviews every diff before landing.
- **Do-Not-Remove Discipline**: Existing routes, office pages, legal pages, theme toggle, and navigation items remain intact unless explicitly modified by Owner decision.

## Governance

This constitution supersedes ad-hoc design or implementation shortcuts across all Spec-Kit phases (`specify`, `plan`, `tasks`, `implement`, `converge`) and all delegated OpenCode briefs. Amendments require explicit Owner approval and a version bump below.

**Version**: 1.0.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-28
