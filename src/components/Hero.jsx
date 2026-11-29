/**
 * Hero
 *
 * Purpose:
 * The first visual introduction to the initiative: tagline, name, one-line
 * description, and the initiative's three core work areas over a soft
 * decorative backdrop with a color accent in one corner.
 *
 * Why it exists:
 * The hero establishes the single h1 of the page and sets the narrative
 * tone before any content section. It summarizes what the initiative is
 * (headline + description) and what it does (the three core areas) so a
 * first-time visitor gets orientation before reading the full sections.
 * The join CTA is visible here on every breakpoint (owner reversed the
 * 2026-08-15 mobile-only decision 2026-08-28 once the WhatsApp link
 * existed) and in the mobile/tablet menu.
 *
 * Layout:
 * Owner-selected variant "J5 - Corner blocks" from the hero layout gallery
 * (dev-only gallery deleted pre-ship 2026-08-13), modified per owner: the
 * top-start block and the emphasis line were removed, and the bottom-end
 * corner block was removed too per owner request (2026-08-14), leaving the
 * centered statement over the ambient glow backdrop. The section is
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
 * interfere with focus or screen readers.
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

      <div className="container-page relative flex flex-col items-center py-10 text-center">
        <h1 className="mt-1 text-hero font-bold text-heading sm:mt-3">
          {initiative.hero.headline}
        </h1>
        <p className="mt-3 max-w-2xl text-lead text-muted-ink sm:mt-6">{initiative.hero.description}</p>
        <p className="mt-4 text-sm font-bold text-primary">{initiative.tagline}</p>

        {/* Core areas: the three things the initiative does, straight from
         * data. Decorative icons carry no meaning beyond the visible labels.
         * Mobile = one chip per row, centered (owner request 2026-08-15);
         * sm+ = one wrapping flex row. */}
        <ul className="mt-8 grid grid-cols-1 justify-items-center gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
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

        {/* Join CTA + live Weekly Reading Challenge teaser linking to /challenge */}
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <JoinButton
            label={initiative.hero.ctaLabel}
            className="btn-primary w-full sm:w-auto"
          />
          <Link
            to="/challenge"
            className="btn-secondary w-full text-sm sm:w-auto sm:text-base"
          >
            <Icon name="trophy" className="h-4 w-4 shrink-0" />
            <span>{initiative.hero.challengeTeaserLabel}</span>
            <Icon name="chevron" className="h-4 w-4 shrink-0 rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  )
}
