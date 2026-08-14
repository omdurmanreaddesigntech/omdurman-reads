# Plan: Footer layout gallery (التذييل)

## Goal
Give the owner the same layout-comparison workflow the hero, About, Vision,
Goals, and Offices sections had: a dev-only gallery of footer layout
variants to review, pick one, then apply it to `src/components/Footer.jsx`.

## Status
- Round 1 (2026-08-13): 10 variants (01-10) created. 01 is the current
  production footer restated ("Classic tri-column"), so the owner compares
  nine alternatives against the baseline rather than losing it.
- All variants read the SAME data as production: initiative.json
  (`name`, `descriptor`, `tagline`, `navigation`, `join`) and the official
  logo via BrandLogo. Social/contact chips render as inert SLOTS (icon,
  no href) because site.js values are still empty - the gallery never
  invents a URL, phone, or email. Production Footer hides empty chips
  entirely; the gallery shows slot positions so the layout can be judged.
- Zero invented copy; `join.opening`/`ctaLabel` (existing JSON) used in
  variant 07 via the real JoinButton.
- SELECTED (2026-08-13): **06 - Compact bottom bar**, applied to
  `src/components/Footer.jsx` WITH the legal links row the owner requested
  (سياسة الخصوصية، الشروط والأحكام العامة، الملكية الفكرية، المسؤولية
  القانونية). The links point at real placeholder pages (/privacy, /terms,
  /ip, /legal) driven by `src/data/legal.json` (PROVISIONAL copy, replaced
  when the client supplies official legal text) and rendered by the new
  `src/components/LegalPage.jsx`, routed from legal.json in App.jsx.
- REFINED per owner request (2026-08-13): the logo and the quick-
  navigation links were removed from the footer. It is now just the
  copyright line + the legal links row.

## Variants (01-10)
- 01 Classic tri-column: brand | nav | chips, hairline top rule, centered
  copyright (the current production footer, restated)
- 02 Editorial statement: tagline as a display line, slim bottom bar
- 03 Brand wordmark: giant name as backdrop, content on top
- 04 Split link grid: brand | two-column nav + chips
- 05 Floating card: rounded-card panel on the navy field
- 06 Compact bottom bar: one-line bar (brand, inline nav, chips)
- 07 CTA band + slim bar: join CTA band then a quiet bar (uses JoinButton)
- 08 Labeled pill chips: icon + label contact pills
- 09 Centered accent: crisp accent rule, centered stack
- 10 Split with divider: vertical hairline split, two-column nav

## Done (2026-08-13)
1. `footer-demo.html` created at repo root (noindex, loads footer-gallery.jsx).
2. `src/footer-gallery.jsx` created: 10 variants, shared DemoSlot / ChipRow /
   Copyright helpers, all from initiative.json, tokens only, anti-slop safe
   (no glass, no em-dashes, no invented copy, no invented links).
3. `vite.footer-demo.config.mjs` added (dev-only): Rollup input
   footer-demo.html + re-registered Tailwind v4 plugin (without it the
   standalone build drops @utility classes and the demo renders unstyled).
4. Gate verified: `npm run lint` clean (0 errors; react-refresh warnings
   expected for an export-less entry) + `npm run build` clean (dist has no
   demo files) + standalone demo build verified into a temp dir with full
   Tailwind CSS (container-page / rounded-pill / btn-primary / bg-muted-
   surface / text-h3 all present).
5. `contentStatus.js` + README synced (`footerDesign: 'PROVISIONAL'`).
6. SELECTED: 06 applied to `src/components/Footer.jsx` (compact bottom bar)
   + legal links row. Legal placeholder pages shipped: `src/data/legal.json`
   (4 pages, provisional copy, `legalPages: 'PROVISIONAL'` in
   contentStatus.js), `src/components/LegalPage.jsx` (mirrors OfficeDetail:
   per-page title/meta, not-found state), routes built from legal.json in
   App.jsx (/privacy, /terms, /ip, /legal). README handoff item added.

## Remaining steps (client decision gated)
7. Client supplies official legal copy -> replace wording in
   `src/data/legal.json` only (status flips from PROVISIONAL).
8. DONE (2026-08-13): demo zone deleted (`footer-demo.html`,
   `src/footer-gallery.jsx`, `vite.footer-demo.config.mjs`). The SELECTED
   06 footer stays in production as-is.

## Quality gate
`npm run lint` + `npm run build` clean; RTL spot-check 375/768/1024/1440;
reduced-motion respected (global rule in index.css). Contrast: all text
uses foreground / muted-ink on muted-surface/background (AA), accent
decorative only. The copyright line uses the existing `© {year} {name} -
{descriptor}` pattern (no em-dash).
