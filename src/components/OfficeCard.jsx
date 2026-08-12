/**
 * OfficeCard
 *
 * Purpose:
 * Presents one initiative office in a consistent format: a numbered name,
 * an optional description, and the office's confirmed leadership.
 *
 * Why it exists:
 * Office information is repeated across the six offices, so the card keeps
 * the structure consistent and prevents duplicated JSX.
 *
 * Used by:
 * Offices.jsx
 *
 * Data:
 * Receives one office object ({ id, name, description, leaders[] }) and
 * its list position. `description` and `leaders` are intentionally
 * optional: leadership is only partially confirmed, and unconfirmed names
 * are never invented  -  empty fields simply render nothing.
 */
export default function OfficeCard({ office, index }) {
  const number = String(index + 1).padStart(2, '0')
  const hasLeaders = office.leaders.length > 0

  return (
    <article className="h-full rounded-card bg-card p-6 shadow-card">
      <span aria-hidden="true" className="text-h3 font-bold text-accent">
        {number}
      </span>
      <h3 className="mt-3 text-h3 font-bold text-foreground">{office.name}</h3>

      {office.description && <p className="mt-3 text-foreground/80">{office.description}</p>}

      {hasLeaders && (
        <ul className="mt-5 space-y-3 border-t border-border-soft pt-4">
          {office.leaders.map((leader) => (
            <li key={leader.name}>
              <span className="font-semibold text-foreground">{leader.name}</span>
              <span className="ms-2 text-sm text-muted-ink">{leader.role}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
