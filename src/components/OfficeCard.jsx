/**
 * OfficeCard
 *
 * Purpose:
 * Presents one initiative office in the org-chart format: the office name,
 * an optional description, a "اقرأ المزيد" link to the office's own page,
 * and the office's confirmed leadership.
 *
 * Why it exists:
 * Office information is repeated across the six offices, so the card keeps
 * the structure consistent and prevents duplicated JSX.
 *
 * Used by:
 * Offices.jsx (renders the lead office with `variant="lead"` and the
 * branch offices with the default `variant="branch"`)
 *
 * Data:
 * Receives one office object ({ id, name, description, leaders[] }), the
 * shared `readMoreLabel`, and an optional `variant`. `description` and
 * `leaders` are intentionally optional: leadership is only partially
 * confirmed, and unconfirmed names are never invented  -  empty fields
 * simply render nothing.
 *
 * Read more (owner request 2026-08-13):
 * The "اقرأ المزيد" affordance is a real Router link to
 * "/offices/<office.id>" (OfficeDetail.jsx). The id comes from the data,
 * so the destination is never guessed. The old dead `readMoreUrl` field
 * was removed from offices.json with the routing work.
 *
 * Style (owner-selected 2026-08-13, "07 - Org chart"):
 * A quiet hairline card on the navy field. The lead card centers its
 * content and keeps a tight leader list with no separator (the tree's top
 * node), while branch cards separate confirmed leadership with a hairline
 * rule. No numbers (removed per owner request 2026-08-13), no shadow at
 * rest  -  the tree structure carries the hierarchy.
 */
import { Link } from 'react-router-dom'

export default function OfficeCard({ office, readMoreLabel, variant = 'branch' }) {
  const hasLeaders = office.leaders.length > 0
  const isLead = variant === 'lead'

  return (
    <article
      className={`flex h-full flex-col items-center rounded-card border border-border-soft bg-card p-6 text-center ${
        isLead ? 'mx-auto max-w-2xl' : ''
      }`}
    >
      <h3 className="text-h3 font-bold text-foreground">{office.name}</h3>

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

      {hasLeaders && (
        <ul
          className={
            isLead
              ? 'mt-3 space-y-1'
              : 'mt-5 w-full space-y-3 border-t border-border-soft pt-4'
          }
        >
          {office.leaders.map((leader) => (
            <li key={leader.name}>
              <span className="font-bold text-foreground">{leader.name}</span>
              <span className="ms-2 text-sm text-muted-ink">{leader.role}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
