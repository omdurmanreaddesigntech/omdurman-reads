---
status: proposed
date: 2026-11-28
---

# ADR-0001: Frontend-Only Git-Backed Markdown Content & WhatsApp Friday Check-In

The initiative needs to keep the site updated with a Gallery and a gamified Friday Reading Challenge Leaderboard while staying 100% frontend-only (zero backend, zero database, no custom CMS). We decided to author Gallery Albums and Reading Challenge Rounds as plain Markdown files (`src/content/**/*.md`) with flat frontmatter and Markdown tables/lists loaded at build time via Vite `import.meta.glob`, and to run Friday Check-Ins through a client-side Sudan-time (`Africa/Khartoum`) form that generates a copyable / ready-to-send WhatsApp message for team verification before updating the round file.

## Considered Options

- **Live Backend + Database (Supabase / Firebase)**: Enables instant real-time leaderboard updates and server-enforced Friday locks, but violates the frontend-only constraint, introduces user accounts/PII/moderation overhead for a volunteer team, and upgrades the security surface from L1 static to L2.
- **Netlify Forms**: Zero backend code and stores submissions in the Netlify dashboard, but requires relaxing CSP `form-action 'none'` to `'self'`, couples the flow exclusively to Netlify (breaking optional IIS parity), and still requires manual leaderboard verification.
- **Third-Party Headless CMS / Runtime Markdown Libraries (`gray-matter`, `marked`)**: Adds external service lock-in or Node `Buffer` polyfills and HTML string sinks that conflict with the strict `require-trusted-types-for 'script'` CSP.
- **Git-Backed Markdown (`src/content/**/*.md`) + Zero-Dependency Structured Parser + WhatsApp Check-In** *(Chosen)*: Keeps L1 static security and CSP completely intact, adds zero runtime dependencies, lets volunteers publish/edit rounds directly in VS Code or GitHub Web UI like blog posts, and naturally prevents public leaderboard spam/cheating through team review.

## Consequences

- Leaderboard standings are verified-batch (published when the team commits Friday's round file), not instant real-time.
- The Friday Window countdown and open/closed banner evaluate client-side in `Africa/Khartoum` (`UTC+2`); official timestamp verification happens when the team receives the WhatsApp Check-In.
- Gallery images stored in the repo must be resized/compressed (WebP/JPEG, lazy-loaded) so Git history and Sudan mobile bandwidth stay lean.
- Because the UI consumes normalized domain objects from loader modules (`src/lib/galleryContent.js`, `src/lib/challengeContent.js`), a future backend API can replace only the loader layer without rewriting the pages.
