/**
 * OfficeCard
 *
 * Purpose:
 * Presents one initiative office as a compact card: the office name, an
 * optional description paragraph, and a "اقرأ المزيد" link to the office's
 * own page. Leadership and the official office copy are NOT on the card  -
 * they live on the office's detail page (OfficeDetail.jsx) so the grid
 * stays quiet and every card is identical (owner request 2026-08-14).
 *
 * Why it exists:
 * Office information is repeated across the nine offices, so the card keeps
 * the structure consistent and prevents duplicated JSX.
 *
 * Used by:
 * Offices.jsx (renders every office as the same card; the head office -
 * المكتب التنفيذي - additionally passes `isHead` so its border uses the
 * accent hairline and it reads as the head of all the offices)
 *
 * Data:
 * Receives one office object ({ id, name, description }) and the shared
 * `readMoreLabel`. `description` is intentionally optional: offices whose
 * copy is not yet supplied render name-only. `leaders` is not read here
 * at all - the detail page owns that information. The optional boolean
 * `isHead` switches the card border from the quiet hairline to the accent
 * hairline so the head office is unmistakable.
 *
 * Read more (owner request 2026-08-13):
 * The "اقرأ المزيد" affordance is a real Router link to
 * "/offices/<office.id>" (OfficeDetail.jsx). The id comes from the data,
 * so the destination is never guessed. The old dead `readMoreUrl` field
 * was removed from offices.json with the routing work.
 *
 * Style:
 * A quiet hairline card on the navy field. Content is centered: the name,
 * then the description paragraph, then the read-more link. No numbers, no
 * shadow at rest, no leader list. On hover the card lifts 4px, the border
 * tints to accent, and the card shadow fades in - the same quiet hover
 * language as GoalCard and WhatWeDoCard, with the same 300ms ease-out
 * transition (reduced motion is handled globally in index.css).
 */
import { Link } from 'react-router-dom'

export default function OfficeCard({ office, readMoreLabel, isHead = false }) {
  return (
    <article
      className={`flex h-full flex-col items-center rounded-card bg-card p-6 text-center transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-card ${
        isHead ? 'border border-accent/50 hover:border-accent' : 'border border-border-soft hover:border-accent/60'
      }`}
    >
      <h3 className="text-h3 font-bold text-heading">{office.name}</h3>

      {office.description && <p className="mt-3 text-foreground/80">{office.description}</p>}

      <Link
        to={`/offices/${office.id}`}
        className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary transition-colors hover:text-primary-hover"
      >
        {readMoreLabel}
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </Link>
    </article>
  )
}
