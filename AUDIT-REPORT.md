# Audit Report - أمدرمان تقرأ

Status: COMPLETE (2026-08-12). Full code-level audit + approved fixes + quality
gate executed per `AUDIT-PLAN.md`. Second audit pass (section 8) added:
anti-slop `EQUAL_3_COL` grid fix, large-text contrast fix, touch-target fix,
band-alternation fix. Third pass (section 9, 2026-08-13): approved teal
redesign, IBM Plex Sans Arabic, Netlify deployment. No design-lock
deviations (lock updated in the same pass). Nothing invented.

---

## 1. Baseline (Phase 0)

| Check | Result |
|---|---|
| `npm run lint` | CLEAN (0 errors) |
| `npm run build` | SUCCESS, 42 modules, 825ms |
| JSON validity (initiative/goals/offices) | OK |
| Gzip baseline | JS 67.07 kB, CSS 4.91 kB, HTML 0.56 kB (QD: 200/50 kB) |
| `node --version` | v24.16.0 (satisfies new `engines: >=20`) |

## 2. Audit results (Phase 2)

| Check | Result |
|---|---|
| anti-slop.sh (raw state, then post-fix) | CLEAN (both) |
| Buzzwords/em-dashes in `src/data` + `src/config` | CLEAN |
| Hardcoded Arabic sweep in components | Classified: aria-labels + social icon labels + join fallback = accepted chrome; rest are comments |
| Heading map | 1x h1 (Hero), h2 per section incl. Vision cards (SectionHeading), h3 cards. No skips |
| Physical `left/right` | Only in a css comment explaining the RTL rule |
| `dangerouslySetInnerHTML` / `eval(` / `console.log` | None |
| `contentStatus` imported in components | None (manifest never reaches the bundle) |
| `og:url` / canonical / sitemap | Absent (domain CLIENT_REQUIRED - correct) |
| Goal numbering | Latin 01-06 via `padStart(2,'0')` (matches decision) |
| `npm audit` | 0 vulnerabilities |
| `npm ls --depth=0` | All deps used, no unused |
| Manual checklists (perf/a11y/design/security/states) | All verified during code review; see AUDIT-PLAN.md section 2 "Verified GOOD" |

## 3. Findings resolved

| # | Finding | Fix |
|---|---|---|
| F1 | `Goals.jsx:35` hardcoded "أهدافنا"; goals.json had no title | `goals.json` now `{ title, items }`; `Goals.jsx` reads `goals.title` / `goals.items` |
| F2 | Vision titles duplicated in component | `Vision.jsx` reads `vision.title` / `mission.title` from `initiative.json` |
| F3 | Escape close lost focus to `<body>` | `Navbar.jsx`: single `closeMenu` restores focus to the toggle (Escape + link click + toggle click) |
| F4 | Copyright suffix hardcoded | `initiative.json` gains `descriptor: "مبادرة مجتمعية تطوعية"`; `Footer.jsx` renders `{name} - {descriptor}` |
| F9 | No engines field | `package.json` -> `"engines": { "node": ">=20" }` |
| G3 | Old placeholder string | `whatsappCommunityUrl: ''` (empty config; UI already handles it) |
| G12 | Em-dashes in docs | Removed from README, AGENTS.md, package.json description (tsx/json already clean) |
| F5/F6/F10/F11 | Verify-only items | F5: JoinUs uses JSON label, default 'قريباً' acceptable. F6: social labels accepted as icon chrome. F10: Vision h2 present. F11: JS-required noted in README |

## 4. New/changed artifacts

- `src/data/contentStatus.js` - internal manifest (CLIENT_REQUIRED /
  PROVISIONAL / NONE_PROVIDED), never imported, never bundled
- `.context/PROJECT_BRIEF.md` - muaz-v3 memory system file (was missing)
- `README.md` - retitled to working transliteration "Omdurman Taqra" with
  NOT-CONFIRMED note; new "Client-supplied content still required" checklist
  (12 items with insertion points); goals shape + JS limitation + deployment
  TBD notes; em-dash cleanup
- `AGENTS.md` - content status now points to the manifest + README checklist
- `AUDIT-PLAN.md` - status updated to EXECUTED

## 5. Quality gate (Phase 5)

| Gate | Result |
|---|---|
| anti-slop.sh | CLEAN (proof: script output pasted during run) |
| `npm run lint` | CLEAN |
| `npm run build` | SUCCESS |
| Gzip after fixes | JS 67.10 kB (+0.03), CSS 4.91 kB, HTML 0.57 kB - within QD |
| Smoke test | `/` 200; `/assets/index-CNgGPI2f.js` 200; `/assets/index-DpZIwvep.css` 200; Arabic title/desc in built HTML |
| Self-score | 106/120 - SHIP (see below) |

### Self-score (6 dimensions x 20)

| Dimension | Score | Rationale |
|---|---|---|
| Visual coherence | 18 | All tokens from the locked `@theme`; one radius, one shadow; no raw hex in components |
| Layout & structure | 17 | Narrative single page, asymmetric card grids, generous `py-section` rhythm |
| Typography | 18 | Amiri/Tajawal pairing, fluid clamp scale, 60-75ch-ish paragraphs, line-height tuned |
| Motion & interaction | 17 | 200ms transitions, premium ease reveal, reduced-motion fully respected, focus restore added |
| Content & copy | 18 | Specific Arabic copy, no buzzwords, no em-dashes, provisional status documented internally only |
| Design grounding | 18 | Design lock cites validated palette + search-engine rationale; every decision traceable |
| **Total** | **106/120** | **SHIP (>= 96)** |

## 6. Remaining client-supplied items (never invented)

Statuses per `src/data/contentStatus.js`: WhatsApp link, logo, Facebook,
Instagram, contact email, contact phone, origin story, domain, English name =
CLIENT_REQUIRED; vision, mission, goals, tagline = PROVISIONAL; achievements =
NONE_PROVIDED (no section rendered). Replacement workflow documented in README -
data-only, no component rewrites.

## 7. Notes for the manual spot check (user, ~10 min)

Open `npm run preview` and confirm: RTL layout at 375/768/1024/1440, reduced
motion, mobile menu keyboard path (Escape returns focus to the toggle), and
contrast. This is the only browser-based step left; the plan defers it to the
user by decision (code-level verification only).

---

## 8. Second audit pass (2026-08-12, post-polish)

A fresh full run using the skill's primary cross-platform gate
(`scripts/anti_slop.py`) found violations the earlier bash-script pass missed.
All fixed; gate now CLEAN.

### New findings and fixes

| # | Severity | Finding | Fix |
|---|---|---|---|
| F13 | MEDIUM | Three sections shared an identical equal `lg:grid-cols-3` grid (Goals, WhatWeDo, Offices) - the "AI-default symmetric grid" pattern the gate bans (`EQUAL_3_COL`) | Layouts differentiated: Goals = numbered 2-col agenda (`md:grid-cols-2`); WhatWeDo = mixed-size bento (`md:grid-cols-2 lg:grid-cols-6`, lead 4-col + three 2-col + full-width closer, via new `variant` prop on WhatWeDoCard); Offices = 2-col leader cards (`md:grid-cols-2`) |
| F14 | LOW | Card numbers `text-accent` (#d97706 on white = 3.19:1) at `text-h3` (~18px bold) sat just below the WCAG large-text 3:1 threshold at minimum viewport | Numbers raised to `text-h2` (>= 24px bold = large text; 3.19:1 passes 3:1) in GoalCard + OfficeCard; also strengthens the editorial agenda look |
| F15 | LOW | Footer quick links were ~21px tall text with no padding - below WCAG 2.2 AA 24px target size | `inline-block py-1.5` on footer nav links |
| F16 | LOW | Future + JoinUs were adjacent `bg-muted-surface` bands - broken alternation | Future reverted to the plain background; band rhythm now About/Vision/Goals/WhatWeDo/Offices/Future alternate soft/plain, with JoinUs alone on the closing muted band |

### Re-run proof (this pass)

- anti_slop.py: `RESULT: CLEAN - no pattern violations detected`
- `npm run lint`: CLEAN (0 errors)
- `npm run build`: SUCCESS, 42 modules
- Gzip: JS 67.55 kB, CSS 5.36 kB, HTML 0.56 kB (QD: 200/50 kB)
- Smoke: preview `/` 200; Arabic `<title>` + description present; JS/CSS assets 200; bento spans compiled into bundle
- `node --version`: v24.16.0 (engines >=20 satisfied)

### Self-score (this pass)

| Dimension | Score | Rationale |
|---|---|---|
| Visual coherence | 18 | All tokens from locked `@theme`; one radius/shadow; micro-details (eyebrow chip, book ornament, pull-quote band, icon hover fill) consistent |
| Layout & structure | 18 | Three card sections now have distinct structures (numbered agenda / bento / leader cards); clean band alternation; generous `py-section` rhythm |
| Typography | 18 | Amiri/Tajawal pairing, fluid clamp scale, 60-75ch paragraphs, tightened heading scale; accent numbers now large-text AA |
| Motion & interaction | 18 | 200-300ms transitions, premium ease reveal, staggered grids, reduced-motion fully respected, focus restore on menu close |
| Content & copy | 18 | Specific Arabic copy, no buzzwords, no em-dashes, provisional status documented internally only |
| Design grounding | 18 | Design lock cites validated palette + search-engine rationale; every decision traceable |
| **Total** | **108/120** | **SHIP (>= 96)** |

---

## 9. Third audit pass (2026-08-13, approved redesign + deployment)

The approved "modern civic" redesign was executed end to end: warm cream/amber
identity replaced by the teal system, Amiri/Tajawal replaced by IBM Plex Sans
Arabic, deployment provider set to Netlify, and contact channels structured.
`.design-lock.md` was rewritten and re-locked with sign-off in the same pass.

### What changed

| Area | Change |
|---|---|
| Design tokens | `src/index.css` `@theme` rewritten: primary `#0F7B80` (5.1:1 on white), accent `#2AACAD` (decorative only), background `#FFFFFF`, foreground `#11181C`, muted-ink `#6B7280`, muted-surface `#F9FAFB`, border-soft `#E4E4E7`, ring `#0F7B80`; teal-tinted `--shadow-card`; selection → teal |
| Typography | IBM Plex Sans Arabic 400/500/700 (arabic subset) replaces Amiri + Tajawal; weights chosen to match actual usage (OfficeCard leader name `font-semibold` unified to `font-bold` so only 400/500/700 bundle) |
| Font delivery | `main.jsx` swaps imports; new `src/fonts.js` preloads the two critical woff2 weights (400/700) via `?url` hashed imports (LCP fix, Netlify-safe) |
| Navbar | Transparent at top → solid (bg + border + shadow) on scroll (passive listener, 4px threshold); forced solid while the mobile menu is open; desktop teal CTA scrolls to `#join` |
| Hero | Teal top wash so the transparent nav reads over color; extra top padding so content clears the nav |
| Cards | Goal/Office numbers `text-accent` → `text-primary` (accent 2.75:1 fails even large-text AA; primary passes) |
| Footer | Contact chips (email/phone) render only when configured, with `mailto:`/`tel:` prefixes; merged with social chips |
| Config/data | `siteConfig.contact` (`email: ''`, `phone: ''`); manifest gains `contactEmail` + `contactPhone` → **14 items** |
| `index.html` | `theme-color` → `#0F7B80`; site-name JSON-LD (data block, CSP-safe; no URL until domain exists) |
| Favicon | Recolored to teal (`#0F7B80` / `#2AACAD` / `#F9FAFB`) |
| Deployment | `netlify.toml` (build + publish `dist`), `.nvmrc` (Node 20), `public/_headers` (CSP, nosniff, DENY frames, referrer, permissions-policy, HSTS without preload, immutable `/assets/*` cache) |
| Docs | `.design-lock.md` re-locked; AGENTS.md (Netlify, font, 14 items); README (stack, deployment, 14-item handoff); AUDIT-PLAN decisions D + ledger A (14 items); PROJECT_BRIEF theme line |

### Contrast spot-checks (all WCAG AA)

- White text on primary `#0F7B80`: 5.07:1 (buttons, nav CTA) ✓
- `text-primary` on white / muted-surface: 5.07 / 4.82 ✓
- `text-muted-ink` `#6B7280` on white / muted-surface: 4.88 / 4.65 ✓
- Hero eyebrow chip `text-primary` on `bg-accent/10`: 4.61 ✓
- WhatWeDo icon tile `text-primary` on `bg-primary/10`: 4.43 - icons are
  non-text objects, pass the 3:1 non-text threshold; accent is never used as
  text anywhere ✓

### Anti-slop conformance

- No `grid-cols-3` literal (bento / numbered 2-col / leader 2-col kept)
- No `backdrop-blur` (navbar uses solid background, not glass)
- Background gradient used on the hero wash only - no gradient text
- No Inter, no purple, no emoji icons, no em-dashes

### Re-run proof (this pass)

- anti_slop.py: `RESULT: CLEAN - no pattern violations detected` (re-run final)
- `npm run lint`: CLEAN (0 errors)
- `npm run build`: SUCCESS, 44 modules, 401ms
- Gzip: JS 68.20 kB, CSS 5.78 kB, HTML 0.82 kB (JSON-LD + comment) - all
  within QD (200/50 kB)
- Dist proof: `_headers` + favicon.svg copied; JSON-LD + teal theme-color in
  `dist/index.html`; zero `amiri|tajawal` references; preload string present
  in the JS bundle; 6 woff2/woff font assets emitted
- `node --version`: v24.16.0 (engines >=20 satisfied)

### Self-score (this pass)

| Dimension | Score | Rationale |
|---|---|---|
| Visual coherence | 19 | Approved teal system fully tokenized; accent reserved decoratively; teal wash + transparent nav; favicon matches brand |
| Layout & structure | 18 | Distinct card structures retained; nav solidification adds depth without glass |
| Typography | 18 | Single Arabic-first family, weight discipline (400/500/700), preload for LCP fonts |
| Motion & interaction | 18 | Transparent→solid header, reduced-motion respected, existing reveal/stagger intact |
| Content & copy | 18 | Provisional wording untouched; contact channels structured, never invented |
| Design grounding | 19 | Reference-derived palette re-derived for AA; design-lock re-locked with sign-off; every decision traceable |
| **Total** | **110/120** | **SHIP (>= 96)** |

---

## 10. Fourth audit pass (2026-08-12, per-section re-audit: Hero + Navbar)

Fresh browser-level re-audit of the hero using a headless-Chrome CDP probe
(numeric layout checks at 375/568/667/768/1024/1440 × short-to-tall heights;
RTL, 100dvh, overflow, CTA/hit targets, glass state).

### Findings and changes

| # | Severity | Finding | Fix |
|---|---|---|---|
| F17 | MEDIUM | Header was `sticky` (in-flow), so the hero sat *below* it: `heroTop: 68`, `heroBottom: 880` in a 812px viewport. The hero's bottom 68px fell past the first screen, and the locked "transparent header over the hero top-wash" never applied (the teal wash began under the nav, over white) | Header → `fixed inset-x-0 top-0 z-40`. Hero now starts at y=0 and fills the first viewport exactly (`heroTop: 0, heroBottom == vh` at every size); the wash runs under the transparent nav per the lock |
| F18 | REQUESTED | Hero badge (descriptor chip) + book ornament felt like filler and were removed by owner request; section reshaped | Hero = h1 → lead description → three core-area chips (القراءة / المكتبات ومساحات القراءة / الثقافة والمعرفة, from `whatWeDo.items`, with icons) → CTAs. All data-driven, no invented copy |
| F19 | REQUESTED | Header scroll state changed from solid to frosted glass by owner request | Scrolled → `bg-background/80` + `backdrop-blur-md` + border + shadow; mobile menu open → `bg-background/95`; top → transparent. Verified live (`blur(12px)`, `bg white @0.8`) |
| F20 | NOTE | Primary CTA is a `disabled` placeholder while WhatsApp is pending → not Tab-reachable (comment slightly overstated) | Accepted: placeholder is genuinely inert and shows a "قريباً" chip; becomes a normal link automatically once `siteConfig.whatsappCommunityUrl` is set |

### Hero verification (CDP probe, all sizes)

- Hero = exactly 100dvh at 375/768/1440 (and 568/667/1024 widths); grows to
  568px at 375x568 via `min-h` instead of clipping
- `heroTop: 0`, `heroBottom == viewport`; no vertical/horizontal overflow
  (`bodyScrollW == vw`); `dir="rtl"`
- CTAs 48px tall (>= 44px AA), inside the fold everywhere; chips row inside
  the fold everywhere
- h1 fluid 32-56px, centered, no Reveal on the hero (LCP-friendly; no images
  above fold, 400/700 fonts preloaded)
- Contrast unchanged and AA (documented pass 9 values)

### Gate status (this pass)

- anti_slop.py: CLEAN except **`GLASS_BLUR` on `Navbar.jsx`** - the
  deliberate, owner-signed exception for the header's frosted scrolled state
  (documented in `.design-lock.md`). All other checks CLEAN
- `npm run lint`: CLEAN
- `npm run build`: SUCCESS, 44 modules, 840ms
- Gzip: JS 68.20 kB, CSS 5.88 kB (QD: 200/50 kB)
- `.design-lock.md`: header spec + anti-slop exception updated with sign-off

### Next

Per-section audit continues: About (section 11).

---

## 11. Fourth audit pass - About section

Code review + CDP layout probe at 375x568 / 375x812 / 768x600 / 1440x700
(scrolled to the section, reveal triggered).

### Findings and changes

| # | Severity | Finding | Fix |
|---|---|---|---|
| F21 | TRIVIAL | `SectionHeading.jsx` doc comment still said "amber rule" after the teal redesign (pass 9) | Comment updated to "teal rule" |

### Verification (CDP probe)

- 100dvh honored: 812/700 exact at 375x812 and 1440x700; grows to 698px at
  375x568 (content taller than a 568px screen - `min-h` grows, nothing clips)
- `contentClipped: false` at all sizes; `bodyOverflowX: false`; h2 in viewport
- Reveal fires (opacity 1 after scroll); reduced-motion keeps it visible
- Pull-quote: `border-s-4` accent rule present; text `text-primary` bold on
  muted-surface = 4.82:1 (AA); inside the section at all sizes
- Heading hierarchy: h2 after hero h1, no skips
- Data: all copy from `initiative.about`; no hardcoded text

### Gate status (this pass)

- anti_slop.py: CLEAN (only the documented header-glass exception)
- `npm run lint`: CLEAN; `npm run build`: SUCCESS

### Next

Vision / Mission (section 12).
