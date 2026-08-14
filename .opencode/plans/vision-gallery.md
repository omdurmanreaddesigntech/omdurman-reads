# Plan: Vision section layout gallery (رؤيتنا/رسالتنا)

## Goal
Give the owner the same layout-comparison workflow the hero and About had:
a dev-only gallery of Vision-section layouts to review, pick one, then apply
it to `src/components/Vision.jsx`.

## Status
- Round 1 (2026-08-13) echoed the About gallery too closely (teal panels,
  bookshelf rails, corner blocks). Owner rejected the duplication and asked
  for the whole thing reshaped with new ideas.
- Round 2 (2026-08-13): 10 card/band/column compositions. Still card-shaped.
- Round 3 (2026-08-13): 5 sculptural compositions (01-05), no cards/bands:
  Sunrise, Rising curve, The whole, Horizon, Window. The vision/mission pair
  is always kept together. Zero invented copy; only existing data
  (vision.*, mission.*).
- SELECTED (2026-08-13): 05 - Window, applied to production Vision.jsx.
- Round 4 (2026-08-13): 11 more sculptural compositions (20-30) added for a
  second selection round: Bullseye, Fountain, Hourglass, Kite, Beacon,
  Constellation, Stepping stones, Lantern, Ladder, Compass, Tree.
- Round 5 (2026-08-13): owner reviewed the sculptural batch and asked for a
  quiet modern direction instead. 31 - Quiet added: two restrained editorial
  columns on muted-surface, accent hairline kickers, ink headings, bold
  leads, muted support prose. No cards, no blocks, no teal fields.
- SELECTED (2026-08-13): 31 - Quiet, applied to production Vision.jsx
  (replaces 05 Window).
- Owner request (2026-08-13): remove the accent hairline kicker above each
  heading in the Vision section. Both Vision.jsx and gallery variant 31
  drop the `<span>` kicker; the h2 mt-6 (rule gap) is removed and columns
  open on the heading directly. Other sections keep SectionHeading rules.
- Vision data used: `title`, `paragraphs[]` (paragraphs[0] = lead idea,
  paragraphs[1] = supporting prose; NO `emphasis` field like About).

## Variants (01-05)
- 01 Sunrise: vision carried in a white sun disc (primary-on-white AA) over
  a full teal ground; mission on the teal in white (AA)
- 02 Rising curve: accent SVG path drawn from mission (start/lower) up to
  vision (end/higher); cards at each end, RTL-aware sweep
- 03 The whole: one circle split into primary-tint/accent-tint halves by a
  curving divider; titles on each half, prose in two columns below
- 04 Horizon: straight horizon line; vision near the horizon (far), mission
  large in the foreground on a receding teal ground
- 05 Window: arched teal window frames the vision; mission in a room band
  beneath. SELECTED and applied.

## Variants (20-30)
- 20 Bullseye: concentric rings, vision at the center, mission the band around
- 21 Fountain: a water jet arcs from the basin (mission) up to the vision
- 22 Hourglass: two chambers of one glass with a shared pinch; titles in
  the glass, prose in two columns below
- 23 Kite: vision rides the kite in the sky; mission holds the string
- 24 Beacon: a lamp on a tower with light rings; vision the light, mission
  the tower
- 25 Constellation: a star map sits between the two statements
- 26 Stepping stones: stones rise from the near bank (mission) to the far
  bank (vision), start-to-end in RTL
- 27 Lantern: a hanging teal lantern glows over the work
- 28 Ladder: rungs climb from the mission to the vision
- 29 Compass: a needle pointing at the aim; vision the north, mission the pivot
- 30 Tree: roots in the mission, canopy reaching the vision

## Variants (31)
- 31 Quiet: quiet modern editorial - two restrained columns on the muted
  surface, each opened by a short accent hairline, an ink heading, a bold
  lead, and muted support prose. Typography carries the design. SELECTED
  and applied.

## Done (2026-08-13)
1. `vision-demo.html` created at repo root (round 1).
2. Round 3 rewrite: 5 sculptural variants replacing the 10 card/band ones.
   Data note recorded: vision/mission have NO `emphasis`; paragraphs[0]
   is the lead, paragraphs[1] the support.
3. Gate verified: `npm run lint` clean (0 errors; 10 react-refresh warnings,
   expected for an export-less entry) + anti-slop CLEAN (only grid-cols-2
   used; no grid-cols-3) + Vite dev-server transform verified (HTTP 200, all
   5 labels present) + `npm run build` clean (dist lists only index.html;
   no demo files).
4. `CODEBASE_GUIDE.md` synced: file table (root + src), section 17 demo
   zone (Vision round 3 + pre-ship delete list), known-issue #1, appendix.
5. 05 - Window applied to `src/components/Vision.jsx` (owner-selected
   2026-08-13); gallery header marked `SELECTED: 05 - Window`.
6. Round 4 (2026-08-13): 11 sculptural variants (20-30) appended, header
   families + round note updated, Gallery() expanded. Gate re-verified:
   lint 0 errors (41 react-refresh warnings) + anti-slop CLEAN + dev
   transform HTTP 200 (all 11 labels present) + build clean.
7. Round 5 (2026-08-13): 31 - Quiet added after the owner asked for a
   quiet modern direction; applied to `src/components/Vision.jsx`
   (replaces 05 Window); gallery header + guide marked SELECTED 31.
   Gate re-verified: lint 0 errors (42 react-refresh warnings) + anti-slop
   CLEAN (gallery and Vision.jsx) + dev transform HTTP 200 + build clean.

## Remaining steps
8. Owner confirms the quiet layout at `/#vision` on the production page.
9. Pre-ship: delete `hero-demo.html`, `hero-gallery.jsx`, `about-demo.html`,
   `about-gallery.jsx`, `vision-demo.html`, `vision-gallery.jsx`.

## Quality gate
`npm run lint` + `npm run build` clean; RTL spot-check 375/768/1024/1440;
reduced-motion respected (global rule in index.css). Gallery is anti-slop
CLEAN. Contrast: primary-on-white and white-on-primary both AA (5.1:1);
accent decorative only.
