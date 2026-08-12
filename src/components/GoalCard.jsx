/**
 * GoalCard
 *
 * Purpose:
 * Presents one initiative goal in a consistent numbered card format.
 *
 * Why it exists:
 * Goals are displayed as a list of six, so the card keeps the visual
 * structure consistent and prevents duplicated JSX in Goals.jsx.
 *
 * Used by:
 * Goals.jsx
 *
 * Data:
 * Receives one goal object ({ id, title, description }) and its position
 * in the list for the Latin-numbered marker.
 */
export default function GoalCard({ goal, index }) {
  const number = String(index + 1).padStart(2, '0')

  return (
    <article className="rounded-card bg-card p-6 shadow-card transition-colors hover:bg-muted-surface">
      <span
        aria-hidden="true"
        className="text-h3 font-bold text-accent"
      >
        {number}
      </span>
      <h3 className="mt-3 text-h3 font-bold text-foreground">{goal.title}</h3>
      <p className="mt-3 text-foreground/80">{goal.description}</p>
    </article>
  )
}
