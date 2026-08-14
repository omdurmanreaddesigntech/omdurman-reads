/**
 * Hero
 *
 * Purpose:
 * The first visual introduction to the initiative: tagline, name, one-line
 * description, the initiative's three core work areas, and two calls to
 * action over a soft decorative backdrop with a color accent in one corner.
 *
 * Why it exists:
 * The hero establishes the single h1 of the page and sets the narrative
 * tone before any content section. It summarizes what the initiative is
 * (headline + description) and what it does (the three core areas) so a
 * first-time visitor gets orientation before reading the full sections.
 * The primary CTA invites joining; the secondary CTA ("تعرّف على
 * المبادرة") scrolls to the About section so a visitor who is not ready
 * to act can keep reading.
 *
 * Layout:
 * Owner-selected variant "J5 - Corner blocks" from the hero layout gallery
 * (dev-only gallery deleted pre-ship 2026-08-13), modified per owner: the
 * top-start primary block
 * and the emphasis line were removed, leaving the accent-tinted block in
 * the bottom-end corner to anchor the centered statement. The section is
 * `100dvh` tall (`section-dvh`) with `pt-16` so the fixed navbar overlays
 * empty space and the content keeps clearance below it.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.hero` (headline, description),
 * `initiative.tagline` (src/data/initiative.json) and the first three
 * `initiative.whatWeDo.items` for the area chips.
 *
 * Important behavior:
 * Decorative shapes are aria-hidden and pointer-events-none so they never
 * interfere with focus or screen readers. The two CTAs stack full-width
 * on small screens and sit side-by-side from the sm breakpoint.
 */
import { Link } from 'react-router-dom'
import initiative from '../data/initiative.json'
import Icon from './icons'
import JoinButton from './JoinButton'

export default function Hero() {
  // The three core areas are the first three whatWeDo.items - the same data
  // the WhatWeDo section renders, so a data edit updates both places and the
  // hero chips never drift from the full list.
  const heroAreas = initiative.whatWeDo.items.slice(0, 3)

  return (
    <section className="section-dvh relative overflow-hidden pt-16">
      {/* Decorative backdrop  -  pure visual, invisible to assistive tech. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Teal top wash: gives the transparent navbar visible color to sit
         * over at the top of the page, echoing the brand teal identity. */}
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-accent/10 to-transparent" />
        <div className="absolute -start-24 top-8 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -end-24 bottom-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* J5 corner block: accent-tinted in the bottom-end corner (the
       * top-start primary block was removed per owner request). Rounded
       * corner mirrors per direction (RTL/LTR); decorative, so it is
       * aria-hidden and click-transparent. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 end-0 h-48 w-48 rtl:rounded-tr-[2.5rem] ltr:rounded-tl-[2.5rem] bg-accent/15"
      />

      <div className="container-page relative flex flex-col items-center py-10 text-center">
        <h1 className="mt-3 text-hero font-bold text-foreground">
          {initiative.hero.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted-ink">{initiative.hero.description}</p>
        <p className="mt-4 text-sm font-bold text-primary">{initiative.tagline}</p>

        {/* Core areas: the three things the initiative does, straight from
         * data. Decorative icons carry no meaning beyond the visible labels. */}
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {heroAreas.map((area) => (
            <li
              key={area.id}
              className="inline-flex items-center gap-2.5 rounded-pill bg-card px-4 py-2 text-sm font-bold text-primary shadow-card ring-1 ring-accent/20"
            >
              <Icon name={area.icon} className="h-4 w-4" />
              {area.title}
            </li>
          ))}
        </ul>

        {/* Primary + secondary CTAs: stack full-width on small screens, sit side-by-side from sm up. */}
        <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <JoinButton
            label={initiative.hero.ctaLabel}
            className="btn-primary w-full sm:w-auto"
          />
          <Link
            to="/#about"
            className="btn-secondary w-full sm:w-auto"
          >
            {initiative.hero.secondaryCtaLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
