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
    <section id="what-we-do" className="section-dvh py-section bg-muted-surface">
      <div className="container-page">
        <SectionHeading
          title={whatWeDo.title}
          className="flex flex-col items-center text-center"
        />

        <p className="mx-auto mt-6 max-w-3xl text-center text-lg">{whatWeDo.intro}</p>

        {/*
         * Bento grid: mixed card sizes so the section is not a flat row of
         * equal cards. On large screens the first activity leads across two
         * columns, the middle four sit at one-third width each, and the last
         * closes the grid full-width. On tablet the grid falls back to two
         * columns (lead and closer full-width, middle pairs), and on mobile
         * everything stacks.
         */}
        <ul className="stagger mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {whatWeDo.items.map((item, index) => {
            const isLead = index === 0
            const isCloser = index === whatWeDo.items.length - 1
            const variant = isLead ? 'lead' : isCloser ? 'full' : 'regular'
            const span = isLead
              ? 'md:col-span-2 lg:col-span-4'
              : isCloser
                ? 'md:col-span-2 lg:col-span-6'
                : 'lg:col-span-2'
            return (
              <li key={item.id} className={`h-full ${span}`}>
                <WhatWeDoCard item={item} variant={variant} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
