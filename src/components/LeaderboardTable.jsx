/**
 * LeaderboardTable
 *
 * Purpose:
 * Renders either a single Round's Weekly Book progress list (`mode="round"`)
 * or the cumulative Season Leaderboard (`mode="season"`).
 *
 * Why it exists:
 * Reading Challenge tables carry multiple columns (rank, progress bar,
 * status, points, streak, badges) that overflow narrow phone screens if kept
 * as a plain HTML table. This component renders stacked cards on mobile
 * (`<md`) and a clean RTL semantic table on `md+`, using `@theme` tokens only
 * so contrast holds in both Navy and Paper-White themes.
 *
 * Used by:
 * ChallengePage.jsx
 */
import Icon from './icons'

function formatPageProgress(currentPage, totalPages, labels) {
  return `${labels.pageUnit} ${currentPage} ${labels.ofLabel} ${totalPages}`
}

function StatusBadge({ status, labels }) {
  const isFinished = status === 'finished'
  const label = isFinished ? labels.statusLabels.finished : labels.statusLabels.reading

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-xs font-bold ${
        isFinished
          ? 'bg-primary text-background'
          : 'border border-border-soft bg-muted-surface text-foreground'
      }`}
    >
      {isFinished && <Icon name="check" className="h-3.5 w-3.5" />}
      {label}
    </span>
  )
}

function RankBadge({ rank }) {
  const isPodium = rank <= 3
  return (
    <span
      className={`inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-pill px-2 text-xs font-bold ${
        rank === 1
          ? 'bg-primary text-background'
          : isPodium
            ? 'border border-accent/40 bg-muted-surface text-primary'
            : 'text-muted-ink'
      }`}
    >
      {rank === 1 && <Icon name="trophy" className="h-3.5 w-3.5" />}
      <span>#{rank}</span>
    </span>
  )
}

function BadgesList({ badges, emptyLabel }) {
  if (!badges || badges.length === 0) {
    return <span className="text-xs text-muted-ink">{emptyLabel}</span>
  }

  return (
    <ul className="flex flex-wrap gap-1.5">
      {badges.map((badge) => (
        <li
          key={badge}
          className="rounded-pill border border-border-soft bg-muted-surface px-2.5 py-0.5 text-xs font-medium text-foreground"
        >
          {badge}
        </li>
      ))}
    </ul>
  )
}

function ProgressBar({ percent, label }) {
  const clamped = Math.min(100, Math.max(0, percent))
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-pill bg-muted-surface"
    >
      <div
        className="h-full rounded-pill bg-primary transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export default function LeaderboardTable({
  mode = 'round',
  entries = [],
  totalPages = 0,
  labels,
}) {
  if (entries.length === 0) {
    return (
      <div className="rounded-card border border-border-soft bg-card p-8 text-center text-muted-ink shadow-card">
        <p>{labels.noEntriesYet}</p>
      </div>
    )
  }

  const isRound = mode === 'round'

  return (
    <div>
      {/* Mobile stacked cards (< md): prevents horizontal overflow on 390px viewports. */}
      <ul className="space-y-3 md:hidden">
        {entries.map((entry) => (
          <li
            key={entry.name}
            className="rounded-card border border-border-soft bg-card p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <RankBadge rank={entry.rank} />
                <span className="truncate font-bold text-foreground">{entry.name}</span>
              </div>
              <span className="shrink-0 text-sm font-bold text-primary">
                {isRound ? entry.points : entry.totalPoints} {labels.pointsUnit}
              </span>
            </div>

            {isRound ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                  <span>{formatPageProgress(entry.currentPage, totalPages, labels)}</span>
                  <span className="font-bold text-foreground">{entry.progressPercent}%</span>
                </div>
                <ProgressBar
                  percent={entry.progressPercent}
                  label={formatPageProgress(entry.currentPage, totalPages, labels)}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <StatusBadge status={entry.status} labels={labels} />
                  {entry.streak > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-ink">
                      <Icon name="flame" className="h-3.5 w-3.5 text-primary" />
                      {entry.streak} {labels.streakUnit}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-ink">
                <span>
                  {labels.tableHeaders.booksFinished}:{' '}
                  <strong className="text-foreground">{entry.booksFinished}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="flame" className="h-3.5 w-3.5 text-primary" />
                  <strong className="text-foreground">{entry.currentStreak}</strong>{' '}
                  {labels.streakUnit}
                </span>
              </div>
            )}

            {entry.badges && entry.badges.length > 0 && (
              <div className="mt-3 border-t border-border-soft pt-2.5">
                <BadgesList badges={entry.badges} emptyLabel={labels.noBadgesLabel} />
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* Desktop semantic table (md+). */}
      <div className="hidden overflow-x-auto rounded-card border border-border-soft bg-card shadow-card md:block">
        <table className="w-full border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-border-soft bg-muted-surface/60 text-xs font-bold text-muted-ink">
              <th scope="col" className="px-4 py-3 text-start">
                {labels.tableHeaders.rank}
              </th>
              <th scope="col" className="px-4 py-3 text-start">
                {labels.tableHeaders.participant}
              </th>
              {isRound ? (
                <>
                  <th scope="col" className="px-4 py-3 text-start">
                    {labels.tableHeaders.progress}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start">
                    {labels.tableHeaders.status}
                  </th>
                </>
              ) : (
                <>
                  <th scope="col" className="px-4 py-3 text-start">
                    {labels.tableHeaders.booksFinished}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start">
                    {labels.tableHeaders.streak}
                  </th>
                </>
              )}
              <th scope="col" className="px-4 py-3 text-start">
                {labels.tableHeaders.points}
              </th>
              <th scope="col" className="px-4 py-3 text-start">
                {labels.tableHeaders.badges}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft">
            {entries.map((entry) => (
              <tr
                key={entry.name}
                className="transition-colors duration-200 hover:bg-muted-surface/40"
              >
                <td className="px-4 py-3.5 align-middle">
                  <RankBadge rank={entry.rank} />
                </td>
                <td className="px-4 py-3.5 align-middle font-bold text-foreground">
                  {entry.name}
                </td>

                {isRound ? (
                  <>
                    <td className="min-w-44 px-4 py-3.5 align-middle">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                        <span>{formatPageProgress(entry.currentPage, totalPages, labels)}</span>
                        <span className="font-bold text-foreground">{entry.progressPercent}%</span>
                      </div>
                      <div className="mt-1.5">
                        <ProgressBar
                          percent={entry.progressPercent}
                          label={formatPageProgress(entry.currentPage, totalPages, labels)}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <StatusBadge status={entry.status} labels={labels} />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3.5 align-middle font-bold text-foreground">
                      {entry.booksFinished} {labels.booksUnit}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                        <Icon name="flame" className="h-4 w-4 text-primary" />
                        {entry.currentStreak} {labels.streakUnit}
                      </span>
                    </td>
                  </>
                )}

                <td className="px-4 py-3.5 align-middle font-bold text-primary">
                  {isRound ? entry.points : entry.totalPoints} {labels.pointsUnit}
                </td>
                <td className="px-4 py-3.5 align-middle">
                  <BadgesList badges={entry.badges} emptyLabel={labels.noBadgesLabel} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
