/**
 * Goals
 *
 * Purpose:
 * Presents the initiative's six goals ("أهدافنا") as a responsive card
 * grid, mapping each goal from data into a GoalCard.
 *
 * Why it exists:
 * Answers "ماذا نريد؟" in the narrative flow. It sits between the
 * vision/mission and the activities so visitors first read the ambition,
 * then the work.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads the whole goals section from src/data/goals.json
 * ({ title, intro, items[] }), the single source of truth for the goals.
 *
 * Important:
 * The current goals wording and intro are proposed content built from the
 * initiative's direction and have not yet received final official wording.
 * TODO: verify goals wording and intro with initiative leadership.
 * The wording lives only in goals.json  -  replacement touches one file.
 *
 * Layout (owner-selected 2026-08-13, "06 - Quiet cards", repolished):
 * A quiet centered heading (shared SectionHeading, no accent rule - the
 * kicker was removed across all sections per owner request 2026-08-13) and
 * a short intro line, then a three-column grid of hairline cards (two rows
 * of three). The cards drop the loud teal number and shadow for a hairline
 * border and compact padding. Selected from the Goals layout gallery
 * (dev-only gallery deleted pre-ship 2026-08-13) and repolished:
 * equal-height cards, numbers
 * removed, gaps tightened, content centered vertically and horizontally,
 * three per row, and a quiet hover (4px lift, accent border, soft shadow)
 * per owner requests (2026-08-13).
 */
import goals from '../data/goals.json'
import GoalCard from './GoalCard'
import SectionHeading from './SectionHeading'

export default function Goals() {
  return (
    <section id="goals" className="section-dvh py-section">
      <div className="container-page">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={goals.title}
            className="flex flex-col items-center text-center"
          />

          <p className="mx-auto mt-6 max-w-3xl text-center text-lg">{goals.intro}</p>

          {/* `.stagger` sequences card entry once the Reveal wrapper in App.jsx
           * fires; delays live in index.css (.stagger > li). */}
          <ul className="stagger mt-10 grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))] md:gap-5">
            {goals.items.map((goal) => (
              <li key={goal.id} className="flex">
                <GoalCard goal={goal} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
