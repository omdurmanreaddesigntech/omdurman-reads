# Plan: Closing sections layout galleries (مكانك معانا + إلى أين نتجه؟)

## Goal
Give the owner the same layout-comparison workflow for the final two
sections: the join section ("مكانك معانا", JoinUs) and the forward
direction ("إلى أين نتجه؟", Future). Two dev-only galleries to review,
pick one each, then apply to `src/components/JoinUs.jsx` and
`src/components/Future.jsx`.

## Status
- Round 1 (2026-08-13): 8 variants per section, created at the owner's
  request alongside the footer work.
- JoinUs variants (01-08) all read `initiative.join` (title, lines[],
  opening, body, closing, ctaLabel) and use the real JoinButton (then a
  "قريباً" placeholder until the official WhatsApp link exists; the badge
  was later removed on 2026-08-13):
  01 Centered stack (current baseline), 02 Card panel, 03 Split
  (questions | body + CTA), 04 Question tiles, 05 Ledger rows, 06
  Oversize title, 07 Question chips, 08 Editorial statement.
- Future variants (01-08) all read `initiative.future` (title +
  paragraphs[]; [0] is the lead line, [1..3] the support, always kept
  together): 01 Editorial lead (current baseline), 02 Lead + split body,
  03 Journey rows, 04 Pull-quote closing, 05 Split editorial (sticky
  heading), 06 Rule-led, 07 Numbered chapters, 08 Muted frame.
- Zero invented copy; one h2 per variant via SectionHeading; Latin 01-08
  marker aria-hidden. Anti-slop safe: no `grid-cols-3`, no glass, no
  em-dashes, no invented copy. 3-up layouts use
  `grid-cols-[repeat(3,minmax(0,1fr))]` (goals pattern).

## Done (2026-08-13)
1. `joinus-demo.html` + `future-demo.html` created at repo root (noindex,
   load their gallery modules).
2. `src/joinus-gallery.jsx` + `src/future-gallery.jsx` created (8 variants
   each), all from initiative.json, tokens only.
3. Gate verified: `npm run lint` 0 errors (react-refresh warnings expected
   for export-less entries) + anti-slop CLEAN (only the signed-off Navbar
   GLASS_BLUR exception) + `npm run build` clean (dist has no demo files)
   + dev-server transform verified (HTTP 200, all 8 frame labels present
   in each gallery).

## Remaining steps
4. RESOLVED (2026-08-13): the owner reviewed both galleries and decided to
   keep the current designs. No variant was selected.
5. Apply each pick to `src/components/JoinUs.jsx` / `src/components/Future.jsx`
   - NOT DONE (nothing to apply).
6. DONE (2026-08-13): demo zone deleted (`joinus-demo.html`,
   `src/joinus-gallery.jsx`, `future-demo.html`, `src/future-gallery.jsx`).
   Production Follow-up: the join section spacing was tightened in
   `src/components/JoinUs.jsx` per owner request (title->lines mt-8,
   space-y-2; opening mt-6; body mt-3; closing mt-4; CTA mt-8).

## Quality gate
`npm run lint` + `npm run build` clean; RTL spot-check 375/768/1024/1440;
reduced-motion respected (global rule in index.css). Contrast: all text on
foreground / muted-ink over background / muted-surface (AA), accent
decorative only. Galleries are anti-slop CLEAN.
