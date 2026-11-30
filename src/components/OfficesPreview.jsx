/**
 * OfficesPreview
 *
 * Purpose:
 * Compact Home-page section replacing the full 10-card Offices grid on `/`,
 * introducing the initiative's specialized offices in one concise line with a
 * direct CTA button linking to the dedicated `/offices` page.
 *
 * Reused In:
 * App.jsx (LandingPage)
 */
import { Link } from 'react-router-dom'
import offices from '../data/offices.json'
import Icon from './icons'
import SectionHeading from './SectionHeading'

export default function OfficesPreview() {
  return (
    <section id="offices-cta" className="border-b border-border-soft py-section-tight">
      <div className="container-page flex flex-col items-center text-center">
        <SectionHeading title={offices.title} className="flex flex-col items-center text-center" />
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-ink">
          {offices.intro[0]}
        </p>
        <div className="mt-6">
          <Link to="/offices" className="btn-secondary">
            <Icon name="hands" className="h-4 w-4 shrink-0" />
            <span>{offices.detailLabels.browseOffices}</span>
            <Icon name="chevron" className="h-4 w-4 shrink-0 rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  )
}
