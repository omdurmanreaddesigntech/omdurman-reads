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
 * for the detail page (official client copy for finance + tech-design;
 * empty `[]` for the others until supplied), and confirmed `leaders[]`.
 * The first item (المكتب التنفيذي) is the lead node of the chart; the
 * rest are its branches. The branch order is the data order  -  no office
 * structure is invented. The "اقرأ المزيد" link routes to
 * /offices/<office.id> (see OfficeCard.jsx / OfficeDetail.jsx).
 *
 * Layout (owner-selected 2026-08-13, "07 - Org chart"):
 * A quiet organizational tree. The executive office is a centered lead
 * card, then a pure-CSS spine (vertical drop, horizontal rail, second
 * drop) connects it to a two-column grid of branch cards; the last branch
 * spans both columns to close the tree symmetrically. Selected from the
 * Offices layout gallery (dev-only gallery deleted pre-ship 2026-08-13).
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
  const [leadOffice, ...branchOffices] = offices.items

  return (
    <section id="offices" className="section-dvh py-section">
      <div className="container-page">
        <SectionHeading title={offices.title} className="flex flex-col items-center text-center" />

        <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center text-lg">
          {offices.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          {/* Lead node: the executive office sits at the top of the tree. */}
          <OfficeCard office={leadOffice} variant="lead" readMoreLabel={offices.readMoreLabel} />

          {/* Same `.stagger` + Reveal pairing as Goals/WhatWeDo (index.css).
           * The last branch spans both columns so the tree closes evenly. */}
          <ul className="stagger mt-6 grid gap-5 md:grid-cols-2">
            {branchOffices.map((office, index) => (
              <li
                key={office.id}
                className={`h-full ${index === branchOffices.length - 1 ? 'md:col-span-2' : ''}`}
              >
                <OfficeCard office={office} readMoreLabel={offices.readMoreLabel} />
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto mt-10 max-w-3xl text-center text-lead font-bold text-primary">
          {offices.closing}
        </p>
      </div>
    </section>
  )
}
