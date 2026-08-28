/**
 * Offices
 *
 * Purpose:
 * Presents the initiative's offices ("مكاتبنا"): who works with the
 * initiative ("من يعمل معنا؟"), the office structure, and the shared goal
 * the offices serve.
 *
 * Why it exists:
 * Shows that the initiative is built on complementary specialized teams  -
 * the collective-work message of the narrative  -  as an organizational
 * chart: the executive office leads the structure and the specialized
 * offices branch beneath it.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads the entire offices section from src/data/offices.json
 * ({ title, intro[], closing, readMoreLabel, detailLabels, items[] }), the
 * single source of truth for office data. Each item carries an `id` (the
 * detail-page slug), `name`, `description`, structured `details[]` blocks
 * for the detail page (official client copy for finance + tech-design +
 * social-media + activities + media + membership + social; empty `[]` for
 * executive, libraries, projects until supplied), and confirmed `leaders[]`.
 * The first item (المكتب التنفيذي) is the head of the initiative and
 * renders on its own centered row; the remaining offices form the branch
 * grid. The "اقرأ المزيد" link routes to /offices/<office.id> (see
 * OfficeCard.jsx / OfficeDetail.jsx).
 *
 * Layout:
 * The head office (المكتب التنفيذي) sits alone on its own row, centered
 * and wider than a grid card (owner request 2026-08-14), then the branch
 * offices fill a responsive grid: 1 card per row on mobile, 2 from the md
 * breakpoint (tablet), 3 from the lg breakpoint (desktop). On desktop the
 * grid runs 6 tracks with each card spanning 2; the 9 branch offices land
 * 3,3,3, so the partial-row centering below is dormant (it wakes when a
 * 10th branch makes the count non-multiple-of-3 again). Every card is
 * otherwise identical.
 *
 * Important:
 * office.leaders contains only officially confirmed names. For offices
 * whose leadership is not yet confirmed, the leaders array is empty and
 * the card renders name-only until the data is updated  -  no names are
 * invented.
 */
import offices from '../data/offices.json'
import SectionHeading from './SectionHeading'
import OfficeCard from './OfficeCard'

export default function Offices() {
  const [headOffice, ...branchOffices] = offices.items

  // Desktop partial-row centering: 9 branches -> rows of 3,3,3 (path
  // dormant). `branchCount % 3` is the size of the last row when it is partial
  // (1 or 2); partialRowStart is its first index. On the 6-track desktop
  // grid a centered 2-card row starts at track 2/4, a 1-card row at 3.
  const branchCount = branchOffices.length
  const partialRowSize = branchCount % 3
  const partialRowStart = partialRowSize === 0 ? -1 : branchCount - partialRowSize

  return (
    <section id="offices" className="section-dvh py-section">
      <div className="container-page">
        <SectionHeading title={offices.title} className="flex flex-col items-center text-center" />

        <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center text-lg">
          {offices.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        {/* Head row: the executive office leads on its own centered row,
         * with the accent border marking it as the head office. */}
        <div className="mx-auto mt-10 max-w-2xl">
          <OfficeCard
            office={headOffice}
            readMoreLabel={offices.readMoreLabel}
            isHead
          />
        </div>

        {/* Branch grid: 1 card per row on mobile, 2 from md (tablet), 3
         * from lg (desktop, 6 tracks of col-span-2). A partial last row is
         * centered via explicit column starts. Same `.stagger` + Reveal
         * pairing as Goals/WhatWeDo (index.css). */}
        <ul className="stagger mx-auto mt-6 grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-6">
          {branchOffices.map((office, index) => {
            const isPartialRow = partialRowSize !== 0 && index >= partialRowStart
            const gridClass = isPartialRow
              ? partialRowSize === 2
                ? index === partialRowStart
                  ? 'lg:col-span-2 lg:col-start-2'
                  : 'lg:col-span-2 lg:col-start-4'
                : 'lg:col-span-2 lg:col-start-3'
              : 'lg:col-span-2'
            return (
              <li key={office.id} className={`h-full ${gridClass}`}>
                <OfficeCard office={office} readMoreLabel={offices.readMoreLabel} />
              </li>
            )
          })}
        </ul>

        <p className="mx-auto mt-10 max-w-3xl text-center text-lead font-bold text-primary">
          {offices.closing}
        </p>
      </div>
    </section>
  )
}
