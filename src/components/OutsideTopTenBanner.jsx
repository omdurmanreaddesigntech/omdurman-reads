/**
 * OutsideTopTenBanner
 *
 * Purpose: Pinned rank strip shown below the Top-10 leaderboard whenever the
 * signed-in reader is ranked outside the Top 10 (e.g. #20), displaying their
 * exact rank, Google profile avatar, name, page/medal summary, and percentage.
 *
 * Reused In: LandingLeaderboard.jsx, ChallengePage.jsx
 */
import { TOTAL_READING_DAYS } from '../lib/readingPace'
import ReaderAvatar from './ReaderAvatar'

export default function OutsideTopTenBanner({
  rank,
  displayName,
  photoURL = '',
  currentPage,
  totalPages,
  completedDays,
  progressPercent,
  youBadge,
  pageUnit,
  medalsUnit,
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-3 rounded-card border border-primary/45 bg-muted-surface px-4 py-3 shadow-card">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-pill bg-primary px-2.5 text-xs font-bold tabular-nums text-background">
          #{rank}
        </span>
        <ReaderAvatar
          name={displayName}
          photoURL={photoURL}
          className="h-9 w-9 bg-card text-xs text-primary"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-heading">
            {displayName}{' '}
            <span className="ms-1 rounded-pill bg-card px-2 py-0.5 text-xs text-primary">
              {youBadge}
            </span>
          </p>
          <p className="text-xs tabular-nums text-muted-ink">
            {currentPage} / {totalPages} {pageUnit} · {completedDays}/{TOTAL_READING_DAYS}{' '}
            {medalsUnit}
          </p>
        </div>
      </div>
      <span className="shrink-0 text-sm font-bold tabular-nums text-primary">
        {progressPercent}%
      </span>
    </div>
  )
}
