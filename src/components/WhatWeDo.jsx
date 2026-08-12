/**
 * WhatWeDo
 *
 * Purpose:
 * Presents the initiative's activity areas ("ماذا نفعل؟") as a responsive
 * card grid, introduced by a short statement.
 *
 * Why it exists:
 * Answers "ماذا نفعل؟" in the narrative flow  -  turning the initiative's
 * idea into concrete, joinable work areas.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.whatWeDo` (src/data/initiative.json): an intro line and
 * the items[] rendered through WhatWeDoCard.
 */
import initiative from '../data/initiative.json'
import SectionHeading from './SectionHeading'
import WhatWeDoCard from './WhatWeDoCard'

export default function WhatWeDo() {
  const { whatWeDo } = initiative

  return (
    <section id="what-we-do" className="py-section">
      <div className="container-page">
        <SectionHeading
          title={whatWeDo.title}
          className="flex flex-col items-center text-center"
        />

        <p className="mx-auto mt-6 max-w-3xl text-center text-lg">{whatWeDo.intro}</p>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {whatWeDo.items.map((item) => (
            <li key={item.id} className="h-full">
              <WhatWeDoCard item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
