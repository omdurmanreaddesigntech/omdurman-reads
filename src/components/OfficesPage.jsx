/**
 * OfficesPage
 *
 * Purpose:
 * Dedicated `/offices` page displaying the initiative's complete organizational
 * structure: the Executive Head Office (`المكتب التنفيذي`) and all 9 specialized
 * branch offices, each linking to `/offices/:officeId`.
 *
 * Reused In:
 * App.jsx (lazy route "/offices")
 */
import offices from '../data/offices.json'
import initiative from '../data/initiative.json'
import usePageMeta from '../hooks/usePageMeta'
import OfficeCard from './OfficeCard'

export default function OfficesPage() {
  usePageMeta(`${offices.title} - ${initiative.name}`, offices.intro[0])

  const [headOffice, ...branchOffices] = offices.items
  const branchCount = branchOffices.length
  const partialRowSize = branchCount % 3
  const partialRowStart = partialRowSize === 0 ? -1 : branchCount - partialRowSize

  return (
    <section className="section-dvh pt-16">
      <div className="container-page py-section">
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-h2 font-bold text-heading">{offices.title}</h1>
          <div className="mt-6 space-y-4 text-lg text-muted-ink">
            {offices.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </header>

        <div className="mx-auto mt-10 max-w-2xl">
          <OfficeCard office={headOffice} readMoreLabel={offices.readMoreLabel} isHead />
        </div>

        <ul className="mx-auto mt-6 grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-6">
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
