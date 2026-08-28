/**
 * OfficeDetail
 *
 * Purpose:
 * A dedicated page for one initiative office ("مكتبنا"): the office's
 * name, description, the office's official copy (details), and confirmed
 * leadership. Reachable at /offices/:officeId.
 *
 * Why it exists:
 * Each office card's "اقرأ المزيد" opens a real page for that office
 * instead of a dead placeholder. The page is driven entirely by data:
 * the office matching `:officeId` comes from offices.json
 * (src/data/offices.json) - name, description, and confirmed leaders -
 * while its structured `details[]` blocks come from officeDetails.json
 * (src/data/officeDetails.json). The details were split into a separate
 * file so the official copy loads only with this lazy chunk, keeping the
 * landing bundle small. Nothing is invented. If the id is unknown, the
 * page renders a not-found state with a link back to the offices section.
 *
 * details[] blocks (official client copy; see officeDetails.json):
 *   { "type": "paragraph", "text" }   - one paragraph; embedded line breaks
 *                                        are honored (whitespace-pre-line)
 *   { "type": "heading", "text" }     - a section heading (vision, mission,
 *                                        goals, tasks, ...)
 *   { "type": "list", "ordered"?, "items": [] }
 *     - an ordered (<ol>) list when `ordered: true`, otherwise unordered;
 *       document numbering ("1.") is stripped at data entry, the list
 *       markup provides it
 * The order of blocks is the data order  -  the client's structure is
 * preserved verbatim.
 *
 * Used by:
 * App.jsx (route "/offices/:officeId")
 *
 * Data:
 * Reads the whole offices section (offices.json) so it can find the
 * current office and build the previous/next navigation from the data
 * order. Labels for the UI chrome (back link, prev/next, not-found) come
 * from `detailLabels` in the same file so no Arabic UI copy is hardcoded
 * here.
 *
 * SEO:
 * Sets document.title and the meta description per office on mount so a
 * shared office link shares the office name, not just the site name.
 * (Open Graph stays global - index.html - because client-side og updates
 * are not read by crawlers.)
 */
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import offices from '../data/offices.json'
import officeDetails from '../data/officeDetails.json'
import initiative from '../data/initiative.json'

// The site-level title/description from index.html, captured once so the
// cleanup restores exactly what the page had before (never hardcoded here).
const defaultDocumentTitle = document.title
const defaultMetaDescription = document.querySelector('meta[name="description"]')?.content

function ChevronIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

export default function OfficeDetail() {
  const { officeId } = useParams()
  const office = offices.items.find((item) => item.id === officeId)
  const { detailLabels } = offices

  useEffect(() => {
    if (office) {
      document.title = `${office.name} - ${initiative.name}`
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', office.description)
    }
    return () => {
      document.title = defaultDocumentTitle
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', defaultMetaDescription)
    }
  }, [office])

  // Not-found state: keep the URL, say the office does not exist, and offer
  // the way home. Never invents an office to satisfy a bad id.
  if (!office) {
    return (
      <section className="section-dvh pt-16">
        <div className="container-page flex flex-col items-center justify-center py-section text-center">
          <h1 className="text-h2 font-bold text-heading">{detailLabels.notFoundTitle}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/80">
            {detailLabels.notFoundBody}
          </p>
          <Link
            to="/#offices"
            className="btn-secondary mt-8"
          >
            {detailLabels.browseOffices}
          </Link>
        </div>
      </section>
    )
  }

  const index = offices.items.indexOf(office)
  const previousOffice = offices.items[index - 1]
  const nextOffice = offices.items[index + 1]

  // The office's official copy lives in officeDetails.json (split out of
  // offices.json so the landing bundle stays small); fall back to an empty
  // list if an office has no details yet.
  const details = officeDetails.items.find((item) => item.id === office.id)?.details ?? []

  return (
    <section className="section-dvh pt-16">
      <div className="container-page flex flex-col justify-center py-section">
        <Link
          to="/#offices"
          className="inline-flex w-fit items-center gap-2 text-sm font-bold text-muted-ink transition-colors hover:text-primary"
        >
          <ChevronIcon className="h-4 w-4 rotate-180 rtl:rotate-0" />
          {detailLabels.backToOffices}
        </Link>

        <div className="mx-auto mt-8 w-full max-w-3xl text-center">
          <h1 className="text-h2 font-bold text-heading">{office.name}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lead text-foreground/85">
            {office.description}
          </p>

          {details.length > 0 && (
            <div className="mx-auto mt-8 max-w-2xl text-start text-lg leading-relaxed text-foreground/75">
              {details.map((block, index) => {
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={`${block.text}-${index}`}
                      className="mt-10 text-h3 font-bold text-heading first:mt-0"
                    >
                      {block.text}
                    </h2>
                  )
                }
                if (block.type === 'list') {
                  const ListTag = block.ordered ? 'ol' : 'ul'
                  return (
                    <ListTag
                      key={`list-${index}`}
                      className={`mt-4 space-y-3 ps-6 ${
                        block.ordered ? 'list-decimal' : 'list-disc'
                      }`}
                    >
                      {block.items.map((item) => (
                        <li key={item.slice(0, 24)} className="text-start">
                          {item}
                        </li>
                      ))}
                    </ListTag>
                  )
                }
                return (
                  <p key={`${block.text.slice(0, 24)}-${index}`} className="mt-4 whitespace-pre-line first:mt-0">
                    {block.text}
                  </p>
                )
              })}
            </div>
          )}

          {office.leaders.length > 0 && (
            <div className="mx-auto mt-10 max-w-md rounded-card border border-border-soft bg-card p-6">
              <h2 className="text-sm font-bold text-muted-ink">{detailLabels.leadership}</h2>
              <ul className="mt-4 space-y-3">
                {office.leaders.map((leader) => (
                  <li key={leader.name}>
                    <span className="font-bold text-foreground">{leader.name}</span>
                    <span className="ms-4 text-sm text-muted-ink">{leader.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Previous / next office from the data order, so navigation never
         * leaves the offices list and never invents a sibling. */}
        {(previousOffice || nextOffice) && (
          <nav
            aria-label="التنقل بين المكاتب"
            className="mx-auto mt-12 grid w-full max-w-3xl grid-cols-2 gap-4 border-t border-border-soft pt-6"
          >
            {previousOffice ? (
              <Link
                to={`/offices/${previousOffice.id}`}
                className="group flex items-center gap-3 rounded-card border border-border-soft p-4 text-start transition-[transform,border-color,box-shadow] duration-300 hover:border-accent/60 hover:shadow-card"
              >
                <ChevronIcon className="h-4 w-4 shrink-0 rotate-180 rtl:rotate-0 text-muted-ink transition-colors group-hover:text-primary" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-muted-ink">
                    {detailLabels.previousOffice}
                  </span>
                  <span className="block truncate font-bold text-foreground">
                    {previousOffice.name}
                  </span>
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            {nextOffice && (
              <Link
                to={`/offices/${nextOffice.id}`}
                className="group flex items-center justify-end gap-3 rounded-card border border-border-soft p-4 text-end transition-[transform,border-color,box-shadow] duration-300 hover:border-accent/60 hover:shadow-card"
              >
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-muted-ink">
                    {detailLabels.nextOffice}
                  </span>
                  <span className="block truncate font-bold text-foreground">{nextOffice.name}</span>
                </span>
                <ChevronIcon className="h-4 w-4 shrink-0 text-muted-ink transition-colors group-hover:text-primary" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  )
}
