/**
 * LeaderboardPodium
 *
 * Purpose:
 * Compact Olympic Top-3 podium (`#2 | #1 elevated | #3`) rendered on `/challenge`.
 * Fits all three winners side-by-side even on 390px mobile screens, keeps cards
 * static and shrunk, and animates ONLY each winner's profile avatar circle.
 *
 * Reused In:
 * ChallengePage.jsx
 */
import { getInitials } from '../lib/challengeStore'
import Icon from './icons'
import RankAnimatedIcon from './RankAnimatedIcon'

function avatarRankClass(rank) {
  if (rank === 1) return 'rank-1-avatar-fire'
  if (rank === 2) return 'rank-2-avatar-charge'
  if (rank === 3) return 'rank-3-avatar-star'
  return ''
}

export default function LeaderboardPodium({ mode = 'round', entries = [], labels }) {
  if (entries.length < 3) return null

  const [first, second, third] = entries
  const isRound = mode === 'round'
  // Olympic order on EVERY viewport: #2 (start), #1 (elevated center), #3 (end).
  const slots = [
    { entry: second, rank: 2, rankLabel: labels.podium.secondLabel, liftClass: 'mt-4 sm:mt-5', isFirst: false },
    { entry: first, rank: 1, rankLabel: labels.podium.firstLabel, liftClass: '', isFirst: true },
    { entry: third, rank: 3, rankLabel: labels.podium.thirdLabel, liftClass: 'mt-6 sm:mt-8', isFirst: false },
  ]

  return (
    <section aria-label={labels.podium.heading} className="mb-4 sm:mb-6">
      <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
        {slots.map(({ entry, rank, rankLabel, liftClass, isFirst }) => {
          const score = isRound ? entry.points : entry.totalPoints
          const streak = isRound ? entry.streak : entry.currentStreak
          return (
            <article
              key={entry.id ?? entry.name}
              className={`flex flex-col items-center rounded-card px-2 py-3 text-center shadow-card sm:p-4 ${liftClass} ${
                isFirst
                  ? 'bg-panel-deep text-on-panel-deep ring-1 ring-on-panel-deep/20 sm:py-5'
                  : 'border border-border-soft bg-card text-foreground'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[10px] font-bold sm:px-2.5 sm:text-xs ${
                  isFirst ? 'bg-on-panel-deep text-panel-deep' : 'bg-muted-surface text-primary'
                }`}
              >
                <span className="sm:hidden">#{rank}</span>
                <span className="hidden sm:inline">{rankLabel}</span>
              </span>

              {/* Animated profile circle ONLY (card stays calm & static) */}
              <span className="relative mt-2.5 inline-flex sm:mt-3">
                <span
                  aria-hidden="true"
                  className={`inline-flex items-center justify-center rounded-pill font-bold ${
                    isFirst
                      ? 'h-11 w-11 bg-on-panel-deep/15 text-sm text-on-panel-deep sm:h-12 sm:w-12 sm:text-base'
                      : 'h-9 w-9 bg-muted-surface text-xs text-heading sm:h-11 sm:w-11 sm:text-sm'
                  } ${avatarRankClass(rank)}`}
                >
                  {getInitials(entry.name)}
                </span>
                <span className="absolute -bottom-1 -end-1 inline-flex h-5 w-5 items-center justify-center rounded-pill bg-background shadow-card">
                  <RankAnimatedIcon rank={rank} className="h-3.5 w-3.5" />
                </span>
              </span>

              <h3
                className={`mt-2 w-full truncate text-xs font-bold sm:mt-2.5 sm:text-base ${
                  isFirst ? 'text-on-panel-deep' : 'text-heading'
                }`}
                title={entry.name}
              >
                {entry.name}
              </h3>

              <p
                className={`mt-0.5 text-xs font-bold tabular-nums sm:text-sm ${
                  isFirst ? 'text-on-panel-deep/90' : 'text-primary'
                }`}
              >
                {score} <span className="text-[10px] sm:text-xs">{labels.pointsUnit}</span>
              </p>

              <p
                className={`mt-0.5 inline-flex items-center gap-1 text-[11px] tabular-nums sm:text-xs ${
                  isFirst ? 'text-on-panel-deep/75' : 'text-muted-ink'
                }`}
              >
                {isRound ? (
                  <span>{entry.progressPercent}%</span>
                ) : (
                  <>
                    <Icon name="flame" className="h-3 w-3" />
                    <span>
                      {streak} {labels.streakUnit}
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
