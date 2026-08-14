# Audit Plan - أمدرمان تقرأ (Muaz-v3 Pipeline, Phase 1-5)

Status: EXECUTED (2026-08-12). All phases ran per this plan; results, fixes,
proofs, and self-score are in `AUDIT-REPORT.md`. Outstanding: user manual
browser spot check (RTL viewports, reduced motion, keyboard path) and any
client-supplied content listed in the ledger.

Source skill: `~/.config/opencode/skills/muaz-v3` (AUDIT -> `references/audit-mode.md`
+ `references/tune-mode.md`; gate -> `references/quality-gate.md`).
Design source of truth: `.design-lock.md` (LOCKED 2026-08-12). Project voice: `AGENTS.md`.

---

## 1. Purpose & Scope

Run a full code-level audit, complete the product with confirmed and
provisional content only, and leave every missing client-supplied item
explicitly traceable. Nothing is invented: no WhatsApp number, no guessed
social pages, no fabricated origin story, no unapproved wording, no invented
achievements.

In scope:

- Full audit: architecture, performance, accessibility, design conformance to
  the lock, security (L1), content architecture.
- Integration of the final decision set (Section 3), including `contentStatus`
  manifest and README handoff checklist.
- Filling everything the client confirmed; safe placeholders for the rest.
- Quality gate (anti-slop + lint + build + self-score) with pasted proof.

Out of scope (this run): deployment provider specifics, CI, Lighthouse/browser
metrics (code-level only by user decision), dark mode, new sections, all SEO
items that depend on a domain (Blocked: domain CLIENT_REQUIRED), any
achievements display (blocked forever until verified data exists).

---

## 2. Current State (grounded, verified this session)

- Repo: 7 feature commits; uncommitted WIP (`Reveal.jsx`, `.design-lock.md`,
  `AGENTS.md`, edits to index.css/App/Footer/Hero/JoinUs/data). Baseline
  snapshot recorded before edits in Phase 0.
- `dist/` gitignored (`.gitignore:11`) - no stale-build-in-git risk.
- Stack: React 19 + Vite 8 + Tailwind 4, JS only, ESLint flat config.
- Content layer: `initiative.json`, `goals.json` (bare array, no section
  title), `offices.json`; config in `src/config/site.js`. No `.context/` dir
  (PROJECT_BRIEF.md missing - gap closed in Phase 4).
- Environment: Windows + PowerShell 5.1, Python 3.12 (AGENTIC), Git Bash at
  `C:\Program Files\Git\bin\bash.exe`, ripgrep missing (installed in Phase 0),
  WSL unusable (no distro).
- Baseline measurements (Phase 0 run, read-only): lint CLEAN, all 3 data files
  parse, build succeeds. Dist gzip: JS 67.07 kB, CSS 4.91 kB - both far under
  QD targets (200/50 kB). Performance headroom is large; F7 stays LOW.

### Verified GOOD (no action)

- Single `h1` in Hero (`Hero.jsx:38`); `h2` via `SectionHeading.jsx:24`; `h3`
  cards (GoalCard:29 / WhatWeDoCard:28 / OfficeCard:30). No skips found.
- Goal numbers already Latin 01-06 via `padStart(2,'0')` (`GoalCard.jsx:19`,
  `OfficeCard.jsx:22`) - matches decision 8 exactly. No change needed.
- Skip link first focusable (`App.jsx:35-40`). Reduced motion handled globally
  (`index.css:189-206`); Reveal is opacity/transform only, IO-safe fallback
  (`Reveal.jsx:33-36`).
- Arabic-subset self-hosted fonts (`main.jsx:3-6`); no images anywhere (CLS N/A).
- Empty states: social icons hidden when URL empty (`Footer.jsx:67-85`),
  empty `leaders` renders name-only (`OfficeCard.jsx:34`), JoinButton disabled
  placeholder (`JoinButton.jsx:42-48`).
- Content architecture: leadership `leaders: []` for unconfirmed offices
  (`offices.json` membership/media/libraries) - no invented names.

---

## 3. Final Decisions (binding, user set 2026-08-12)

### A. Client-supplied content ledger (14 items)

| # | Item | Status | Config/data rule | Replace at (when supplied) |
|---|---|---|---|---|
| 1 | WhatsApp community link | CLIENT_REQUIRED | `whatsappCommunityUrl: ""` - never a guessed number; Join CTA stays a visible disabled placeholder | `src/config/site.js` `siteConfig.whatsappCommunityUrl` |
| 2 | Official logo SVG | CLIENT_REQUIRED | Typographic fallback "أمدرمان تقرأ"; replacement = one asset + one config line | `public/assets/logo/` + `brandAssets.logo` |
| 3 | Facebook URL | CLIENT_REQUIRED | `facebook: ""` - icon must not render while empty | `siteConfig.social.facebook` |
| 4 | Instagram URL | CLIENT_REQUIRED | `instagram: ""` - never guess by name similarity | `siteConfig.social.instagram` |
| 5 | Origin/founding story | CLIENT_REQUIRED | No invented story. The shared philosophy sentence may exist as general statement, never as official history. Internal `TODO: obtain and verify official origin/founding story` (dev docs only) | `initiative.json.about` |
| 6 | Vision wording | PROVISIONAL | Keep current website wording; internal `TODO: verify exact official vision wording` | `initiative.json.vision` |
| 7 | Mission wording | PROVISIONAL | Keep current wording; internal TODO | `initiative.json.mission` |
| 8 | Goals wording | PROVISIONAL | Keep current goals; Latin 01-06 numbering (already implemented); internal TODO | `src/data/goals.json` |
| 9 | Slogan/tagline | PROPOSED, NOT APPROVED | May be used as emphasized brand line; internally `tagline: "PROVISIONAL"` (manifest); never presented as official | `initiative.json.tagline` |
| 10 | Verified achievements | NONE_PROVIDED | No achievements section at all - not even a placeholder section. Never invent volunteer/library/book/event/beneficiary numbers, partnerships, milestones, impact % | n/a until supplied |
| 11 | Site domain | CLIENT_REQUIRED / TBD | No canonical, no `og:url`, no sitemap with invented domain; README notes TBD | README + `index.html` head later |
| 12 | English name | NOT CONFIRMED | Working transliteration "Omdurman Taqra"; "Omdurman Reads" and any other name are NOT official identity | documentation + config later |
| 13 | Contact email | CLIENT_REQUIRED | `contact.email: ""` - never invent an address; footer chip hidden while empty | `siteConfig.contact.email` |
| 14 | Contact phone | CLIENT_REQUIRED | `contact.phone: ""` - never invent a number; footer chip hidden while empty | `siteConfig.contact.phone` |

### B. Architecture decisions

1. Initiative descriptor moves into the data source:
   `initiative.json` gains `"descriptor": "مبادرة مجتمعية تطوعية"`; the literal is
   never hardcoded in components (fixes the hardcoded copyright at
   `Footer.jsx:91` - see F4).
2. Offices remain a separate single source of truth (`offices.json`, shape
   `{ title, intro, closing, items }`). No duplication in `initiative.json`.

### C. Node version

`"engines": { "node": ">=20" }` in `package.json` (F9). Node 20+ baseline; no
Node 22 pin.

### D. Deployment

Netlify. `netlify.toml` (build `npm run build`, publish `dist`) + `.nvmrc`
(Node 20) + `public/_headers` (CSP, security headers, immutable caching for
`/assets/*`). Font preload (F7) resolved: the two critical woff2 weights are
preloaded at build time via `src/fonts.js` (`?url` imports produce hashed
URLs, so no static preload line to break). HSTS keeps no `preload` until a
production domain exists.

### E. Content status manifest

`src/data/contentStatus.js`, internal dev metadata, NEVER imported by any
component (so it never reaches the bundle):

```js
export const contentStatus = {
  whatsappCommunityUrl: "CLIENT_REQUIRED",
  logo: "CLIENT_REQUIRED",
  facebookUrl: "CLIENT_REQUIRED",
  instagramUrl: "CLIENT_REQUIRED",
  contactEmail: "CLIENT_REQUIRED",
  contactPhone: "CLIENT_REQUIRED",
  originStory: "CLIENT_REQUIRED",
  vision: "PROVISIONAL",
  mission: "PROVISIONAL",
  goals: "PROVISIONAL",
  tagline: "PROVISIONAL",
  achievements: "NONE_PROVIDED",
  domain: "CLIENT_REQUIRED",
  englishName: "CLIENT_REQUIRED",
}
```

### F. README handoff section

Add "Client-supplied content still required" with these 12 unchecked items,
each with its exact insertion point (per the ledger table above):

- [ ] Official WhatsApp community URL
- [ ] Official logo SVG
- [ ] Official Facebook URL
- [ ] Official Instagram URL
- [ ] Official contact email
- [ ] Official contact phone
- [ ] Official origin/founding story
- [ ] Approved vision wording
- [ ] Approved mission wording
- [ ] Approved goals wording
- [ ] Official slogan/tagline
- [ ] Verified achievements
- [ ] Production domain
- [ ] Official English name/transliteration

### G. Critical rule

Missing client information never blocks the build and is never fabricated.
Workflow: missing info -> safe placeholder/empty config -> build the website ->
client supplies official material -> replace data/asset -> no component rewrite.

---

## 4. Pre-identified Findings (file:line, audit era)

For each: severity, finding, location, resolution.

| # | Severity | Finding | Location | Resolution |
|---|---|---|---|---|
| F1 | MEDIUM | Section title "أهدافنا" hardcoded; `goals.json` (bare array) has no title - breaks "content only in data/" | `Goals.jsx:35` | Convert `goals.json` to `{ title, items }` (matches `offices.json` shape); read title from data. Provisional copy untouched |
| F2 | LOW | Vision titles duplicated (hardcoded) while `initiative.json` carries `vision.title` / `mission.title` | `Vision.jsx:28-29` | Read titles from data; delete hardcoded copies |
| F3 | MEDIUM | Escape closes mobile menu; focus not restored to toggle; panel unmounts -> focus to `<body>` (WCAG 2.1.1 / 2.4.3) | `Navbar.jsx:36-43` | Restore focus to toggle on close |
| F4 | LOW | Copyright suffix "مبادرة مجتمعية تطوعية" hardcoded | `Footer.jsx:91` | DECIDED (B1): move to `initiative.json.descriptor`, footer renders `{name} - {descriptor}` |
| F5 | INFO | "قريباً" duplicated: default prop + `join.unavailableLabel` | `JoinButton.jsx:25`, `JoinUs.jsx` | RESOLVED 2026-08-13: badge + JSON key removed (owner request); button is a plain disabled placeholder |
| F6 | INFO | Social labels "فيسبوك/إنستغرام" hardcoded - accepted as icon-map aria labels, not initiative content | `Footer.jsx:33-36` | Keep; documented accepted |
| F7 | LOW | No Amiri font preload (hero LCP font); hashed names make static preload fragile | `index.html` | DECIDED (D): defer preload until deployment provider exists; documented in report |
| F8 | INFO | No `og:image` / `twitter:card` / `apple-touch-icon`; `og:image` needs official logo/photography | `index.html:11-19` | Leave as CLIENT_REQUIRED gaps; no invented image |
| F9 | INFO | No `engines` field | `package.json` | DECIDED (C): `"node": ">=20"` |
| F10 | INFO | Confirm Vision section exposes an h2 for heading navigation | `Vision.jsx` | Verify in Phase 2 heading map; fix only if missing (risk: headings may already exist via SectionHeading-like markup) |
| F11 | INFO | No `<noscript>` note; Vite SPA renders empty without JS | `index.html` | Document in README limitations; no code change |
| F12 | INFO | `goals.json` shape change (F1) must sync README data-flow + AGENTS.md | `README.md`, `AGENTS.md` | Update both in Phase 4 |

## 5. Senior Review v2 - gaps found in the review pass, now resolved in-plan

Reviewer role: Senior Frontend Architect (10y). Each line below is a gap found
in the pre-review plan or in the decision set integration, with its resolution.

| # | Gap found | Resolution in this plan |
|---|---|---|
| G1 | README title uses "Omdurman Reads" (`README.md:1`) while decision 12 forbids using it as official identity | Phase 4: retitle README to working transliteration "Omdurman Taqra" + `NOT CONFIRMED` note on the English-name line |
| G2 | Manifest statuses omitted the tagline proposal state | Manifest uses `tagline: "PROVISIONAL"` per decision A9 (E section) |
| G3 | WhatsApp placeholder `'REPLACE_WITH_OFFICIAL_WHATSAPP_LINK'` differs from the decided empty-string config | Phase 4: set `whatsappCommunityUrl: ""`; `isWhatsappAvailable()` already treats `""` as unavailable - no helper change |
| G4 | Achievements risk: someone could add an empty "coming soon" section - violates decision A10 | Out-of-scope wording upgraded: no achievements section in ANY form until verified data exists |
| G5 | Goal numbering format could drift from the decided Latin 01-06 | Verified already correct (`GoalCard.jsx:19`); added a Phase 2 assertion to re-check after any edit |
| G6 | Origin-story statement could be mistaken for official history (decision A5) | Phase 4 adds an internal dev-doc note in the manifest area: philosophy sentence is NOT the founding story; TODO lives in docs only |
| G7 | `contentStatus.js` could accidentally be imported and bundled | Hard rule added: no component may import it; it stays unreferenced (tree-shaken / unbundled). Phase 2 adds a grep assertion: `rg contentStatus src/components` must return nothing |
| G8 | Descriptor move (B1) could leave the raw string in old commits/other spots | Phase 2 sweep re-greps `مبادرة مجتمعية تطوعية` after fixes; only `initiative.json` and its renderer remain |
| G9 | Domain-blocked SEO was only "noted"; now needs an explicit absent-state | Assert no `og:url`/canonical/sitemap exist in repo (Phase 2), so no invented domain can slip in later |
| G10 | Intake step implies waiting for the user - decision G says never block | Phase 1 removed as a blocking gate: intake is now a short confirmation pass over the ledger; all 12 items already have final statuses (Section 3A) |
| G11 | No assertion that the build works on a clean checkout (engine-affected) | Phase 5 smoke test runs after `npm ci`-equivalent state (node_modules present) and records Node version via `node --version` alongside engines check |
| G12 | Em-dash rule applies to any future copy from client | Phase 4 fix list includes an anti-slop re-run after content edits; em-dash check already covers tsx; extended manually to JSON in Phase 2 |

## 6. Phases

### Phase 0 - Baseline snapshot & tooling

- [ ] Record `git status --short` + `git log --oneline -5` (baseline already
      captured read-only this session - record into report).
- [ ] Baseline: `npm run lint`, `npm run build` (both CLEAN this session -
      proof captured).
- [ ] Baseline gzip sizes (recorded: JS 67.07 kB, CSS 4.91 kB, index 0.56 kB -
      well under QD targets).
- [ ] JSON validity: `node -e "['initiative','goals','offices'].forEach(f=>JSON.parse(require('fs').readFileSync('src/data/'+f+'.json','utf8')))"` (CLEAN this session).
- [ ] Install ripgrep: `winget install --id BurntSushi.ripgrep.MSVC --source winget
      --accept-source-agreements --accept-package-agreements`; verify
      `rg --version`. Fallback: GitHub releases zip (`rg.exe` on PATH).
      Confirm `C:\Program Files\Git\bin\bash.exe` exists.
- [ ] Record `node --version` (engines gate, decision C).

### Phase 1 - Intake confirmation (non-blocking, was removed as a gate - see G10)

- [ ] Present the 12-item ledger (Section 3A) to the user once. Anything the
      user supplies now is documented; the run never waits on answers.
- [ ] Record answers verbatim in the audit report; no paraphrase of client
      wording.

### Phase 2 - Audit (code-level)

Automated:

1. Anti-slop raw state:
   `& "C:\Program Files\Git\bin\bash.exe" "$env:USERPROFILE\.config\opencode\skills\muaz-v3\scripts\anti-slop.sh" .`
   (its globs skip JSON -> run check 2 manually).
2. Hardcoded-content sweep: grep `[\u0600-\u06FF]` in `src/components/*.jsx`;
   classify every hit: data-sourced / a11y chrome (accepted) / violation (fix).
3. Buzzword + em-dash pass over `src/data/*.json` and `src/config/site.js`.
4. Heading map: one `h1`; h2 per section (incl. Vision - F10); h3 cards.
5. Structure greps: physical `left|right`, `dangerouslySetInnerHTML`,
   `eval(`, `console.log`, `contentStatus` in `src/components` (must be
   empty - G7), `og:url|canonical|sitemap` across repo (must be absent - G9).
6. `npm audit` (report only, fixes need sign-off). `npm ls --depth=0` for
   unused deps.
7. Assert goal numbering `padStart(2,'0')` intact (G5).

Manual checklists (per `audit-mode.md`):

- Perf: arabic-only subsets, `font-display: swap` in @fontsource, zero
  render-blocking third-party, no images (CLS N/A), transform/opacity only.
- A11y WCAG 2.1 AA: skip link, single h1, heading order, focus-visible styles
  (`index.css:128-131,163-166` + nav/links), contrast spot-checks from lock
  palette (`muted-ink` on `muted-surface`; `foreground/80` on card), keyboard
  path incl. mobile menu, reduced motion, touch targets >= 44px (toggle +
  social chips are `h-11 w-11`).
- Design conformance vs lock: colors/type/spacing only from `@theme`; one
  radius, one shadow; `py-section`; footer mute rules; no em-dashes.
- Security L1: no secrets, no eval, `rel="noopener noreferrer"` on external
  links, no untrusted HTML, no forms.
- States: empty leaders/social/logo/whatsapp all graceful (verified);
  loading/error states N/A for static JSON (documented).

### Phase 3 - Findings blueprint + sign-off gate

- [ ] Compile `AUDIT-REPORT.md`: findings with file:line + severity + WCAG
      criterion + Decision Briefs (best/realistic/risks) for any finding whose
      resolution is not already decided (F5, F7, F10 remain open questions).
- [ ] No design-token or layout changes proposed (lock stays intact).
- [ ] Present report; user approves the fix list. Phase 4 starts after this
      gate. (Fix list is expected to be F1-F4, F9 + manifest + docs.)

### Phase 4 - Implementation (approved fixes + decided items only)

- [ ] `src/data/contentStatus.js` manifest exactly per Section E (never
      imported; G7 rule).
- [ ] `initiative.json`: add `"descriptor": "مبادرة مجتمعية تطوعية"` (B1/G8);
      no other copy changes; provisional wording untouched.
- [ ] F4: `Footer.jsx` renders `{name} - {descriptor}` from data.
- [ ] F1: `goals.json` -> `{ "title": "أهدافنا", "items": [...] }`;
      `Goals.jsx` reads `goals.title` (numbering untouched - G5).
- [ ] F2: `Vision.jsx` reads `vision.title` / `mission.title` from data.
- [ ] F3: restore focus to the mobile toggle on Escape/close.
- [ ] F9 + C: `"engines": { "node": ">=20" }`.
- [ ] G3: `whatsappCommunityUrl: ""` (empty string config, ready for client).
- [ ] No achievements section in any form (G4).
- [ ] `.context/PROJECT_BRIEF.md` (muaz-v3 memory system; < 30 lines; L1).
- [ ] README: "Client-supplied content still required" checklist (Section F,
      12 items incl. domain + English name); retitle to working transliteration
      "Omdurman Taqra" with NOT CONFIRMED note (G1); sync data-flow with
      goals.json shape (F12); JS-required limitation note (F11); deployment
      TBD note (D).
- [ ] AGENTS.md: refresh content-status section to reference the manifest and
      README checklist; keep < 60 lines.
- [ ] No other component changes; no public TODOs rendered.

### Phase 5 - Quality gate (Muaz-v3, >= 96/120 to ship)

1. [ ] `npm run lint` + `npm run build` clean.
2. [ ] anti-slop re-run via Git Bash; fix any violations; repeat until CLEAN;
      paste output. Re-grep em-dashes over JSON too (G12).
3. [ ] Re-measure gzip sizes; record deltas (expect no bundle change:
      manifest is unreferenced).
4. [ ] Smoke test (no browser): `npm run preview`; `Invoke-WebRequest
      http://localhost:4173/` -> HTTP 200, served HTML contains Arabic
      title/description, hashed assets return 200.
5. [ ] `node --version` recorded against `engines` (G11).
6. [ ] Self-score 6 dimensions x 0-20 = 0-120 (`quality-gate.md`) with
      rationale; paste score. < 96 -> fix weakest -> re-score (max 3
      iterations; then return to Phase 3).
7. [ ] User-assisted manual spot check: RTL at ~375/768/1024/1440,
      reduced-motion toggle, contrast in real browser (~10 min, no automation).

## 7. Definition of Done (evidence required)

1. `AUDIT-REPORT.md` with every check answered + evidence.
2. `npm run lint` + `npm run build` clean (output pasted).
3. anti-slop.sh output pasted: CLEAN (and JSON em-dash pass clean).
4. Gzip measurements pasted, within QD targets.
5. Smoke test output: 200 + Arabic strings + assets OK.
6. Quality-gate self-score >= 96/120 with per-dimension breakdown.
7. Ledger: all 14 items have a final status (CLIENT_REQUIRED / PROVISIONAL /
   NONE_PROVIDED / TBD), each traceable to its replacement file.
8. Manifest present with exact Section E keys; not imported anywhere.
9. No invented facts, no public TODOs, no em-dashes, no design-lock deviations,
   no achievements section, no canonical/og:url/sitemap with invented domain.

## 8. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Client data arrives mid-run with different wording | Data-only update (rule G); no component rewrite; re-run Phase 5 |
| `rg` install fails (winget/network) | GitHub release zip fallback; last resort: manual PowerShell regex, same output format |
| F1 shape change ripples to README/AGENTS | Both updated in the same Phase 4 step (F12) |
| F3 focus-restore regression | One-file change; covered by lint+build+manual keyboard pass |
| Someone later imports `contentStatus.js` | G7 grep assertion in Phase 2 and DoD item 8; doc header warns |
| Future client copy contains em-dashes/English name slips | G12 em-dash re-check + G1 naming rules in README handoff |
| Quality gate < 96 | Iteration protocol (max 3), then Phase 3 return |
| Feature creep during audit | Out-of-scope list binding; new asks get their own intake |