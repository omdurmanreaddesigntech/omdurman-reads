# Design System Master — أمدرمان تقرأ

> **Source of truth:** `.design-lock.md` is the authoritative design lock.
> This file mirrors the shipped tokens (`src/index.css` `@theme` + the
> `html[data-theme="light"]` override) in machine-checkable form for the
> deterministic quality gate. If they ever disagree, the lock wins and the
> token JSON must be regenerated.

**Project:** أمدرمان تقرأ · **Category:** Community landing · **Theme:** navy (default) + paper-white (light)
**Stack:** Vite 8 + React 19 + Tailwind v4 (`@theme` namespace) · **Type:** Cairo only (SIL OFL, Arabic subset woff2, weights 400/500/700)

## Color Palette

Navy (default) — CSS vars in `@theme`:

| Role | Value | Usage |
|---|---|---|
| background | `#02102E` | page base (vignette outer edge) |
| foreground | `#FFFFFF` | body ink (18.8:1) |
| primary | `#FFFFFF` | links, active nav, icons, focus, selection |
| primary-hover | `#DCE8FF` | hover on white pills |
| accent | `#FFFFFF` | decorative tints via /opacity |
| muted-ink | `#C9D4E8` | secondary text (7-12:1) |
| muted-surface | `#0C3368` | bands, footer, hover surfaces |
| card | `#0F3D7E` | card surfaces |
| panel | `#0B357C` | About focal panel + vignette center |
| border-soft | `rgb(255 255 255 / 0.14)` | hairline borders |
| ring | `#FFFFFF` | focus rings |
| heading | `#C4D5F5` | section/page headings |
| logo-chip | `#FFFFFF` | logo chip fill (theme-invariant) |
| logo-ring | `rgb(255 255 255 / 0.2)` | logo chip ring (theme-aware) |
| panel-deep | `#0B357C` | About slab (theme-invariant) |
| on-panel-deep | `#FFFFFF` | ink on the About slab (theme-invariant) |
| shadow-card | `0 10px 30px -12px rgb(0 0 0 / 0.55)` | the one card shadow |

Paper-white (`html[data-theme="light"]` — unlayered override, wins over `@theme`):

| Role | Value |
|---|---|
| background | `#FFFFFF` |
| foreground | `#0A1B3F` (16.5:1) |
| primary / accent / ring | `#0B357C` |
| primary-hover | `#0F4AA8` |
| muted-ink | `#43537C` (7.2:1) |
| muted-surface | `#F0F2F8` |
| card | `#F6F8FC` |
| panel | `#EDF3FB` |
| border-soft | `rgb(10 27 63 / 0.14)` |
| heading | `#0B357C` |
| logo-ring | `rgb(10 27 63 / 0.16)` |
| shadow-card | `0 12px 32px -14px rgb(10 27 63 / 0.16)` |

Machine-checkable: `tokens.json` (navy), `tokens.light.json` (paper) — run
`quality_gate.py --tokens` against each.

## Typography

- One family, **Cairo**, for display AND body (replaced IBM Plex Sans Arabic
  2026-08-15 — Chrome was silently dropping/corrupting ي after connectors).
- Display headings 700, labels/CTAs 700, nav 500, body 400/500/700.
- Fluid scale via `clamp()`, base 375px, no breakpoints:
  hero `clamp(2rem, 8vw, 3.5rem)`, h2 `clamp(1.5rem, 4.5vw, 2.25rem)`,
  h3 `clamp(1.125rem, 3vw, 1.375rem)`, lead `clamp(1.125rem, 2.5vw, 1.25rem)`.
- `text-rendering: optimizeLegibility` on body; headings `text-wrap: balance`.

## Radius & Shadows

- One card radius: `--radius-card: 0.75rem`; pill: `9999px`.
- One card shadow: `--shadow-card` (per-theme value allowed).

## Motion

- Durations: hover/focus 200ms; card grids 300ms; section reveal 600ms premium
  ease `cubic-bezier(0.16, 1, 0.3, 1)`.
- Animate `transform`/`opacity`/`visibility`/color only — never layout props.
  No `transition-all` (per anti-slop). No scroll listeners (IntersectionObserver).
- `prefers-reduced-motion`: scroll-behavior auto, reveal/stagger disabled,
  transitions/animation zeroed. Mobile (≤767px): reveal skipped.
- Theme switch: View Transition API crossfade (350ms), skipped under reduced
  motion or when unsupported.
- **Glass exception (D-00N, owner-approved):** `backdrop-blur-xl
  backdrop-saturate-150` is allowed ONLY on the fixed navbar's scrolled state;
  nowhere else in the app.

## Focus & Accessibility

- Visible focus everywhere: buttons/toggle/nav links use
  `focus-visible:outline-2 outline-offset-2 outline-ring`; BackToTop uses
  `ring-2 ring-ring ring-offset-2 ring-offset-background`; `.btn-*` use
  `outline: 2px solid var(--color-ring)`.
- Touch targets: 44px (`h-11 w-11`) for toggle, hamburger, BackToTop, footer
  chips. All icon buttons aria-labeled. State never color-only.
- WCAG AA floor; both theme token files are gate-verified ≥4.5:1.

## Content Rules

- Content only in `src/data/*.json`; links/identity/contact only in
  `src/config/site.js`. Never invent client-supplied items (see
  `src/data/contentStatus.js`).
- No emojis as icons (SVG only), no Lorem ipsum, no em-dashes.
