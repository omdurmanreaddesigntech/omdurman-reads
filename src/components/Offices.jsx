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
 * the collective-work message of the narrative  -  through an OfficeCard
 * grid.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads the entire offices section from src/data/offices.json
 * ({ title, intro[], closing, items[] }), the single source of truth for
 * office data.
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
  return (
    <section id="offices" className="section-dvh py-section">
      <div className="container-page">
        <SectionHeading title={offices.title} className="flex flex-col items-center text-center" />

        <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center text-lg">
          {offices.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        {/* Same `.stagger` + Reveal pairing as Goals/WhatWeDo (index.css). */}
        <ul className="stagger mt-10 grid gap-6 md:grid-cols-2">
          {offices.items.map((office, index) => (
            <li key={office.id} className="h-full">
              <OfficeCard office={office} index={index} />
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-10 max-w-3xl text-center text-lead font-bold text-primary">
          {offices.closing}
        </p>
      </div>
    </section>
  )
}
