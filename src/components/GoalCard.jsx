/**
 * GoalCard
 *
 * Purpose:
 * Presents one initiative goal in a consistent quiet card format.
 *
 * Why it exists:
 * Goals are displayed as a list of six, so the card keeps the visual
 * structure consistent and prevents duplicated JSX in Goals.jsx.
 *
 * Used by:
 * Goals.jsx
 *
 * Data:
 * Receives one goal object ({ id, title, description }).
 *
 * Style (owner-selected 2026-08-13, "06 - Quiet cards", repolished):
 * A hairline border, no shadow at rest, and tighter padding (p-5 mobile /
 * p-6 desktop) with a compact title-to-description gap. Numbers were
 * removed per owner request (2026-08-13), the grid gap tightened, and card
 * content centered horizontally and vertically (justify-center) so the six
 * cards read as a calm field of centered statements. On hover (owner
 * request 2026-08-13) the card lifts 4px (matching WhatWeDoCard), the
 * border tints to accent, and the one soft card shadow token fades in -
 * all in a 300ms ease-out transition (reduced motion is handled globally
 * in index.css, which zeroes transition duration). The card stretches to
 * the row height (flex + w-full from the li wrapper) so all six align.
 */
export default function GoalCard({ goal }) {
  return (
    <article className="flex w-full flex-col items-center justify-center rounded-card border border-border-soft bg-card p-5 text-center transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-accent/60 hover:shadow-card md:p-6">
      <h3 className="text-h3 font-bold text-heading">{goal.title}</h3>
      <p className="mt-2 text-foreground/75">{goal.description}</p>
    </article>
  )
}
