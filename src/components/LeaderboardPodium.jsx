/**
 * LeaderboardPodium
 *
 * Purpose:
 * Highlights the top three ranked Participants (`#2 | #1 elevated | #3`)
 * above the Leaderboard table whenever a Round or Season has at least three
 * verified entries.
 *
 * Why it exists:
 * Adapts the 21st.dev Trophy UI Leaderboard Podium pattern into the initiative's
 * Navy/Paper-White `@theme` tokens using monogram initials (zero fake avatars).
 *
 * Used by:
 * ChallengePage.jsx
 */
import Icon from './icons'

function getInitial(name) {
  const trimmed = String(name ?? '').trim()
  return trimmed ? trimmed[0] : 'ق'
}

export default function LeaderboardPodium({ mode = 'round', entries = [], labels }) {
  if (entries.length < 3) return null

  const [first, second, third] = entries
  const isRound = mode === 'round'
  // Display order on md+: #2, #1 (elevated center), #3. On mobile stacks #1 -> #2 -> #3.
  const slots = [
    { entry: second, rankLabel: labels.podium.secondLabel, orderClass: 'order-2 md:order-1 md:mt-6', isFirst: false },
    { entry: first, rankLabel: labels.podium.firstLabel, orderClass: 'order-1 md:order-2', isFirst: true },
    { entry: third, rankLabel: labels.podium.thirdLabel, orderClass: 'order-3 md:order-3 md:mt-10', isFirst: false },
  ]

  return (
    <section aria-label={labels.podium.heading} className="mb-6">
      <div className="grid items-end gap-4 md:grid-cols-3">
        {slots.map(({ entry, rankLabel, orderClass, isFirst }) => {
          const score = isRound ? entry.points : entry.totalPoints
          const streak = isRound ? entry.streak : entry.currentStreak
          return (
            <article
              key={entry.name}
              className={`flex flex-col items-center rounded-card p-5 text-center shadow-card ${orderClass} ${
                isFirst
                  ? 'bg-panel-deep text-on-panel-deep ring-1 ring-on-panel-deep/20 md:p-6'
                  : 'border border-border-soft bg-card text-foreground'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1 rounded-pill px-3 py-0.5 text-xs font-bold ${
                  isFirst
                    ? 'bg-on-panel-deep text-panel-deep'
                    : 'bg-muted-surface text-primary'
                }`}
              >
                {isFirst && <Icon name="trophy" className="h-3.5 w-3.5" />}
                {rankLabel}
              </span>

              <span
                aria-hidden="true"
                className={`mt-4 inline-flex h-12 w-12 items-center justify-center rounded-pill text-h3 font-bold ${
                  isFirst
                    ? 'bg-on-panel-deep/15 text-on-panel-deep ring-2 ring-on-panel-deep/40'
                    : 'bg-muted-surface text-heading ring-1 ring-border-soft'
                }`}
              >
                {getInitial(entry.name)}
              </span>

              <h3
                className={`mt-3 text-h3 font-bold ${
                  isFirst ? 'text-on-panel-deep' : 'text-heading'
                }`}
              >
                {entry.name}
              </h3>

              <p
                className={`mt-1.5 text-sm font-bold tabular-nums ${
                  isFirst ? 'text-on-panel-deep/90' : 'text-primary'
                }`}
              >
                {score} {labels.pointsUnit}
              </p>

              <p
                className={`mt-1 inline-flex items-center gap-1 text-xs ${
                  isFirst ? 'text-on-panel-deep/75' : 'text-muted-ink'
                }`}
              >
                {isRound ? (
                  <span>{entry.progressPercent}%</span>
                ) : (
                  <>
                    <Icon name="flame" className="h-3.5 w-3.5" />
                    <span>
                      {streak} {labels.streakUnit} · {entry.booksFinished} {labels.booksUnit}
                    </span>
                  </>
                )}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
