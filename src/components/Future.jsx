/**
 * Future
 *
 * Purpose:
 * Shares the initiative's forward direction ("إلى أين نتجه؟")  -  where the
 * work is heading and the ambition to become a lasting community effort.
 *
 * Why it exists:
 * Answers "إلى أين نتجه؟" and sets up the final conversion: after the
 * visitor understands who, why, and how, this section opens the horizon
 * before the join call to action.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.future` (src/data/initiative.json): an intro line and
 * a set of paragraphs.
 */
import initiative from '../data/initiative.json'
import SectionHeading from './SectionHeading'

export default function Future() {
  const { future } = initiative

  return (
    <section id="future" className="section-dvh-top pt-section-tight pb-[var(--spacing-section-tight)]">
      <div className="container-page">
        <SectionHeading title={future.title} className="flex flex-col items-center text-center" />

        <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg">
          {future.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
