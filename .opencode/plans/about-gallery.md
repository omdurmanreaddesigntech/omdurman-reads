# Plan: About section layout gallery (عن المبادرة)

## Goal
Give the owner the same layout-comparison workflow the hero had: a dev-only
gallery of About-section layouts to review, pick one, then apply it to
`src/components/About.jsx`.

## Status
- Round 1 (18 variants A-R) was rejected by the owner: too samey, weak
  hierarchy (emphasis never dominated), off-feel for a reading initiative.
- Round 2 (10 variants 01-10, rebuilt 2026-08-13): emphasis-statement-led
  compositions, each structurally distinct. Variants:
   01 Statement-led typography  06 Faded-title watermark
   02 Deep-teal warm panel      07 White-on-teal split
   03 Bookshelf spine rail      08 Corner blocks + statement
   04 Open-book spread          09 Numbered chapters
   05 Reading-circle rings      10 Community banner
- Deep-teal family added (owner leaned toward 02): 02A-H (8 sub-variants).
- Zero invented copy; only existing data (about.*, tagline, descriptor, icons).
- About data used: `title`, 3 `paragraphs`, `emphasis`.

## SELECTED (2026-08-13)
**02 - Deep-teal panel** applied to `src/components/About.jsx`. Production
About is now: deep teal rounded card, white text throughout (AA on primary),
soft light circle corner, descriptor kicker, title, emphasis as leading lede,
three paragraphs below. SectionHeading import dropped from About.jsx.

## Done (2026-08-13)
1. `about-demo.html` created at repo root (mirror of `hero-demo.html`).
2. Gate verified: `npm run lint` clean (0 errors; 14 react-refresh warnings
   are expected for an export-less entry, same as hero-gallery.jsx) +
   `npm run build` clean. Confirmed dev-only: `dist/` lists only
   `index.html` - neither demo file is emitted. NOTE: build does NOT
   transform `about-gallery.jsx` (Vite entry = index.html only), so the
   real validation for this file is lint + the Vite dev-server transform
   (verified HTTP 200).
3. `CODEBASE_GUIDE.md` synced: file table (root + src), section 17 demo
   zone (About gallery + pre-ship delete list + anti-slop exception),
   known-issue #1, appendix files list.
4. Anti-slop run: production sources CLEAN except the signed-off header
   `GLASS_BLUR` (design-lock exception, untouched). The two galleries
   trigger `EQUAL_3_COL` by design (hero 2, about 3) - documented in guide
   section 17 as an intentional dev-only exception, mirroring the accepted
   hero-gallery precedent. Quality gate OK for this task.
5. Round 2 rebuild: 10 new variants replacing A-R. This time anti-slop is
   CLEAN on the gallery itself (no 3-col grids). Owner feedback incorporated:
   emphasis now leads each composition at display/heading size, layouts are
   structurally distinct (rails, panels, splits, rings, watermark, chapters,
   banner), and motifs speak to reading/community (book spines, open book,
   reading circle, community banner).

## Remaining steps
- [x] Owner reviewed gallery, picked 02 (Deep-teal panel); applied to About.jsx.
- [x] Gallery header marked SELECTED; guide + plan updated.
- [ ] Pre-ship: delete `hero-demo.html`, `hero-gallery.jsx`, `about-demo.html`,
   `about-gallery.jsx`.

## Quality gate
`npm run lint` + `npm run build` clean; RTL spot-check 375/768/1024/1440;
reduced-motion respected (global rule in index.css). Round 2 gallery is
anti-slop CLEAN (no 3-col grids).
