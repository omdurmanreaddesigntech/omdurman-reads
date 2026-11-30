/**
 * DailyMedalsShelf
 *
 * Purpose:
 * Interactive shelf displaying all 7 Daily Medals & Reading Challenges
 * (`السبت` -> `الجمعة`) wired to `completedDays` (`0..7`).
 * Mobile (`< sm`) renders a compact, space-saving hairline-divided checklist;
 * tablet & desktop (`sm+`) keeps the full multi-column card grid.
 *
 * Reused In:
 * ChallengePage.jsx
 */
import Icon from './icons'
import SpotlightCard from './SpotlightCard'

export default function DailyMedalsShelf({
  completedDays = 0,
  categories = [],
  copy,
  pageUnit = 'صفحة',
}) {
  const safeCompleted = Math.max(0, Math.min(7, Math.trunc(Number(completedDays) || 0)))

  return (
    <section aria-label={copy.heading}>
      <div className="flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-pill border border-border-soft bg-card px-4 py-1.5 text-xs font-bold text-primary shadow-card">
          <Icon name="medal" className="h-4 w-4 shrink-0" />
          <span>{copy.progressLabel}:</span>
          <span className="tabular-nums">{safeCompleted} / 7</span>
        </div>
        <h2 className="mt-3 text-h3 font-bold text-heading sm:mt-4">{copy.heading}</h2>
        <p className="mx-auto mt-1.5 max-w-2xl text-xs text-muted-ink sm:mt-2 sm:text-sm">
          {copy.subtitle}
        </p>
      </div>

      {/* Mobile (< sm): Compact single-container hairline list saving >65% vertical space */}
      <ul className="mt-5 divide-y divide-border-soft overflow-hidden rounded-card border border-border-soft bg-card shadow-card sm:hidden">
        {copy.items.map((item, index) => {
          const isUnlocked = item.dayNumber <= safeCompleted
          const isNext = item.dayNumber === safeCompleted + 1
          const daySlot = categories[index]

          return (
            <li
              key={item.id}
              className={`flex items-start gap-3 px-3.5 py-3 ${
                isUnlocked ? 'bg-panel-deep text-on-panel-deep' : isNext ? 'bg-muted-surface/45' : ''
              }`}
            >
              <span
                className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-card ${
                  isUnlocked
                    ? 'bg-on-panel-deep text-panel-deep'
                    : isNext
                      ? 'bg-primary text-background'
                      : 'bg-muted-surface text-muted-ink'
                }`}
              >
                <Icon name={isUnlocked || isNext ? item.icon : 'lock'} className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`truncate text-sm font-bold ${
                      isUnlocked ? 'text-on-panel-deep' : 'text-heading'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <span
                    className={`shrink-0 text-[11px] font-bold tabular-nums ${
                      isUnlocked ? 'text-on-panel-deep/85' : isNext ? 'text-primary' : 'text-muted-ink'
                    }`}
                  >
                    {item.dayLabel}
                    {daySlot ? ` · ${daySlot.targetPercent}%` : ''}
                  </span>
                </div>
                <p
                  className={`mt-0.5 text-xs leading-snug ${
                    isUnlocked ? 'text-on-panel-deep/85' : 'text-muted-ink'
                  }`}
                >
                  {item.challenge}
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Tablet & Desktop (sm+): Existing 4-column card grid preserved */}
      <ul className="mt-6 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {copy.items.map((item, index) => {
          const isUnlocked = item.dayNumber <= safeCompleted
          const isNext = item.dayNumber === safeCompleted + 1
          const daySlot = categories[index]

          return (
            <li key={item.id} className={`flex ${index === 6 ? 'sm:col-span-2 lg:col-span-2' : ''}`}>
              <SpotlightCard
                as="article"
                className={`flex w-full flex-col justify-between rounded-card border p-5 shadow-card transition-[translate,border-color] duration-300 hover:-translate-y-0.5 ${
                  isUnlocked
                    ? 'border-on-panel-deep/20 bg-panel-deep text-on-panel-deep'
                    : isNext
                      ? 'border-primary/60 bg-card text-foreground ring-1 ring-primary/25'
                      : 'border-border-soft bg-card/80 text-foreground opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card ${
                        isUnlocked
                          ? 'bg-on-panel-deep text-panel-deep'
                          : isNext
                            ? 'bg-muted-surface text-primary'
                            : 'bg-muted-surface/70 text-muted-ink'
                      }`}
                    >
                      <Icon name={isUnlocked || isNext ? item.icon : 'lock'} className="h-5 w-5" />
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-bold ${
                        isUnlocked
                          ? 'bg-on-panel-deep/15 text-on-panel-deep'
                          : isNext
                            ? 'bg-primary text-background'
                            : 'bg-muted-surface text-muted-ink'
                      }`}
                    >
                      {isUnlocked && <Icon name="check" className="h-3 w-3" />}
                      {isUnlocked ? copy.unlockedBadge : isNext ? copy.activeBadge : copy.lockedBadge}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-2">
                    <h3
                      className={`text-base font-bold ${
                        isUnlocked ? 'text-on-panel-deep' : 'text-heading'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <span
                      className={`shrink-0 text-xs font-bold tabular-nums ${
                        isUnlocked ? 'text-on-panel-deep/80' : 'text-primary'
                      }`}
                    >
                      {item.dayLabel}
                      {daySlot ? ` · ${daySlot.targetPercent}%` : ''}
                    </span>
                  </div>

                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isUnlocked ? 'text-on-panel-deep/85' : 'text-muted-ink'
                    }`}
                  >
                    {item.challenge}
                  </p>
                </div>

                {daySlot && (
                  <p
                    className={`mt-4 border-t pt-2.5 text-xs font-bold tabular-nums ${
                      isUnlocked
                        ? 'border-on-panel-deep/15 text-on-panel-deep/80'
                        : 'border-border-soft text-muted-ink'
                    }`}
                  >
                    {daySlot.startPage} - {daySlot.endPage} {pageUnit}
                  </p>
                )}
              </SpotlightCard>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
