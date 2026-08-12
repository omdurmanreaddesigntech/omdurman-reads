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
 * Reads goals from src/data/goals.json. The section is intentionally kept
 * out of the main navbar in v1, but keeps the id="goals" anchor so it can
 * be linked later without changing the architecture.
 *
 * Important:
 * The current goals wording is proposed content built from the
 * initiative's direction and has not yet received final official wording.
 * TODO: verify goals wording with initiative leadership.
 * The wording lives only in goals.json  -  replacement touches one file.
 */
import goals from '../data/goals.json'
import SectionHeading from './SectionHeading'
import GoalCard from './GoalCard'

export default function Goals() {
  return (
    <section id="goals" className="py-section">
      <div className="container-page">
        <SectionHeading title="أهدافنا" className="flex flex-col items-center text-center" />

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal, index) => (
            <li key={goal.id}>
              <GoalCard goal={goal} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
