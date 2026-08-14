# Plan: Goals section layout gallery (أهدافنا)

## Goal
Give the owner the same layout-comparison workflow the hero, About, and
Vision had: a dev-only gallery of Goals-section layouts to review, pick
one, then apply it to `src/components/Goals.jsx`.

## Status
- Round 1 (2026-08-13): 8 quiet modern treatments (01-08), following the
  direction the owner chose for the Vision section (31 - Quiet). The loud
  boxed card grid (current production) is replaced with restrained
  compositions: hairline rows, ledger cells, numbered circles, ghost
  figures, rule-led cells, quiet cards, split rows, tinted numeral chips.
- SELECTED (2026-08-13): 06 - Quiet cards, applied to production Goals.jsx
  + GoalCard.jsx and repolished. Owner then asked to remove the numbers,
  reduce spacing, center the content, and show three per row: ghost
  figures dropped, card padding tightened to p-5 / md:p-6,
  title-to-description gap to mt-2, grid gap to gap-4 / md:gap-5, text
  centered inside cards (items-center + text-center), grid changed to
  three equal columns (md:grid-cols-[repeat(3,minmax(0,1fr))] to satisfy
  the EQUAL_3_COL gate) with container widened to max-w-6xl. Hover state
  + transition: hover:-translate-y-1 (matched to WhatWeDoCard), 
  hover:border-accent/60, hover:shadow-card (the one shadow token),
  transition-all duration-300 ease-out.
- Final polish round (2026-08-13, owner approved all suggestions):
  1. Replace hand-written heading with the shared SectionHeading component
     (accent rule + h2, className="flex flex-col items-center text-center").
  2. Add provisional goals.intro to goals.json (tone mirrors whatWeDo.intro;
     inherits the existing `goals: 'PROVISIONAL'` status in contentStatus.js
     - no status/README change). Rendered under the heading: mx-auto mt-6
     max-w-3xl text-center text-lg; grid spacing from mt-12 to mt-10 to
     match WhatWeDo rhythm.
  3. Card content vertically centered (justify-center added to the flex
     column) so the six statements balance within equal-height rows.
  4. Hover lift 0.5 -> 1 (-translate-y-1) matching WhatWeDoCard's 4px.
  5. Gallery 06 synced to production exactly (SectionHeading + intro,
     max-w-6xl, justify-center, -translate-y-1) and stale "Latin marker
     (matching GoalCard)" docs in the gallery header and Number helper
     fixed (GoalCard has no markers).
  6. Owner request (2026-08-13): remove the accent line above the
     "أهدافنا" heading. Added a showRule prop to SectionHeading (default
     true; Goals passes showRule={false}); other sections keep the rule.
     Gallery 06 synced.
  7. Owner request (2026-08-13): remove the accent line over headings in
     EVERY remaining section. SectionHeading is simplified to render the
     h2 only - the accent rule span and the showRule prop are deleted
     entirely (no caller uses a rule now). The redundant showRule={false}
     is removed from Goals.jsx and gallery 06. About.jsx keeps its white
     divider (below the heading, inside the teal panel - a separate
     decorative element, not a heading kicker).
  Cards stay equal-height (flex li wrapper + w-full flex-col article) under
  the centered SectionHeading + intro.
- Zero invented copy; only existing data (goals.json title + items[]).
- One h2 (goals.title) per variant, h3 per goal title, Latin 01-06 marker
  aria-hidden decorative (mirrors GoalCard).

## Variants (01-08)
- 01 Quiet index: single-column hairline rows, muted-ink numerals
- 02 Ledger: two columns, accent top rules, primary numerals, no boxes
- 03 Numbered circles: outlined rings holding the number, flat text
- 04 Magazine numerals: large ghost figures, editorial rows
- 05 Rule-led: a short accent rule opens each goal
- 06 Quiet cards: hairline borders, no shadow, faint ghost figure
- 07 Work columns: title + numeral split rows in two quiet columns
- 08 Numbered chips: tinted numeral squares, long accent rule by heading

## Done (2026-08-13)
1. `goals-demo.html` created at repo root (noindex, loads goals-gallery.jsx).
2. `src/goals-gallery.jsx` created: 8 variants, shared Label / Number /
   QuietHeading helpers, all from goals.json, tokens only, anti-slop safe
   (max grid-cols-2, no glass, no em-dashes, no invented copy).
3. Gate verified: `npm run lint` clean (0 errors; react-refresh warnings
   expected for an export-less entry) + anti-slop CLEAN + Vite dev-server
   transform verified (HTTP 200, all 8 labels present) + `npm run build`
   clean (dist has no demo files).
4. `CODEBASE_GUIDE.md` synced: file table (root + src), section 17 demo
   zone (Goals gallery + pre-ship delete list), known-issue #1, appendix.
5. 06 - Quiet cards applied to `src/components/Goals.jsx` +
   `src/components/GoalCard.jsx` (owner-selected 2026-08-13) and
   repolished (see Status). Gallery header + guide marked `SELECTED`.

## Remaining steps (owner decision gated)
6. Owner confirms the polished card grid at `/#goals` on the production page.
7. Pre-ship: delete `hero-demo.html`, `hero-gallery.jsx`, `about-demo.html`,
   `about-gallery.jsx`, `vision-demo.html`, `vision-gallery.jsx`,
   `goals-demo.html`, `goals-gallery.jsx`.

## Quality gate
`npm run lint` + `npm run build` clean; RTL spot-check 375/768/1024/1440;
reduced-motion respected (global rule in index.css). Gallery is anti-slop
CLEAN. Contrast: foreground, primary-on-white, and muted-ink on
white/muted-surface are all AA; accent decorative only; ghost figures are
aria-hidden ornaments.
