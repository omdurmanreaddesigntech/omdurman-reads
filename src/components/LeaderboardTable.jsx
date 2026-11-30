/**
 * LeaderboardTable
 *
 * Purpose:
 * Renders a Round's progress rows (`mode="round"`) or Season rankings (`mode="season"`).
 * Mobile (`< md`) renders a compact unified hairline-divided list (no heavy stacked cards);
 * desktop (`md+`) renders the full semantic RTL table. Animates only Top-3 avatar circles
 * when Top-3 appear inside this table (e.g., Archive tab).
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
      className={`inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-pill px-2 text-xs font-bold tabular-nums ${
        rank === 1
          ? 'bg-primary text-background'
          : isPodium
            ? 'border border-accent/40 bg-muted-surface text-primary'
            : 'text-muted-ink'
      }`}
    >
      {isPodium && <RankAnimatedIcon rank={rank} className="h-3.5 w-3.5" />}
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
  currentUserUid = '',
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
      {/* Mobile (< md): Compact unified hairline-divided list (no space-hogging stacked cards) */}
      <ul className="divide-y divide-border-soft overflow-hidden rounded-card border border-border-soft bg-card shadow-card md:hidden">
        {entries.map((entry) => {
          const isMe = Boolean(currentUserUid && entry.id === currentUserUid)
          const isPodium = entry.rank <= 3
          return (
            <li
              key={entry.id ?? entry.name}
              className={`flex items-center justify-between gap-2.5 px-3 py-2.5 ${
                isMe ? 'bg-muted-surface/70' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex w-7 shrink-0 items-center justify-center text-xs font-bold tabular-nums text-muted-ink">
                  #{entry.rank}
                </span>

                <span className="relative inline-flex shrink-0">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-pill bg-muted-surface text-xs font-bold text-primary ${avatarRankClass(
                      entry.rank,
                    )}`}
                  >
                    {getInitials(entry.name)}
                  </span>
                  {isPodium && (
                    <span className="absolute -bottom-1 -end-1 inline-flex h-4 w-4 items-center justify-center rounded-pill bg-background shadow-card">
                      <RankAnimatedIcon rank={entry.rank} className="h-3 w-3" />
                    </span>
                  )}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-foreground">{entry.name}</span>
                    {isMe && (
                      <span className="shrink-0 rounded-pill bg-primary px-1.5 py-0.5 text-[10px] font-bold text-background">
                        {labels.landingLeaderboard.youBadge}
                      </span>
                    )}
                  </div>
                  {isRound ? (
                    <p className="text-[11px] tabular-nums text-muted-ink">
                      {entry.currentPage}/{totalPages} {labels.pageUnit}
                      {entry.badges?.[0] ? ` · ${entry.badges[0]}` : ''}
                    </p>
                  ) : (
                    <p className="text-[11px] tabular-nums text-muted-ink">
                      {entry.booksFinished} {labels.booksUnit} · {entry.currentStreak} {labels.streakUnit}
                    </p>
                  )}
                </div>
              </div>

              {isRound ? (
                <div className="flex w-20 shrink-0 flex-col items-end gap-1">
                  <span className="text-xs font-bold tabular-nums text-primary">
                    {entry.progressPercent}%
                  </span>
                  <ProgressBar
                    percent={entry.progressPercent}
                    label={formatPageProgress(entry.currentPage, totalPages, labels)}
                  />
                </div>
              ) : (
                <span className="shrink-0 text-xs font-bold tabular-nums text-primary">
                  {entry.totalPoints} {labels.pointsUnit}
                </span>
              )}
            </li>
          )
        })}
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
            {entries.map((entry) => {
              const isMe = Boolean(currentUserUid && entry.id === currentUserUid)
              return (
                <tr
                  key={entry.id ?? entry.name}
                  className={`transition-colors duration-200 hover:bg-muted-surface/40 ${
                    isMe ? 'bg-muted-surface/55' : ''
                  }`}
                >
                  <td className="px-4 py-3.5 align-middle">
                    <RankBadge rank={entry.rank} />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-muted-surface text-xs font-bold text-primary ${avatarRankClass(
                          entry.rank,
                        )}`}
                      >
                        {getInitials(entry.name)}
                      </span>
                      <span className="font-bold text-foreground">{entry.name}</span>
                      {isMe && (
                        <span className="rounded-pill bg-primary px-2 py-0.5 text-xs font-bold text-background">
                          {labels.landingLeaderboard.youBadge}
                        </span>
                      )}
                    </div>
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
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
