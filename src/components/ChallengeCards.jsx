/**
 * ChallengeCards
 *
 * Purpose:
 * Shared presentation cards for the Reading Challenge Arena (`/challenge`):
 * `WeeklyBookCard`, `PreLaunchArenaCard`, and `BadgesShelf`.
 *
 * Reused In:
 * ChallengePage.jsx
 *
 * Key Props:
 * `WeeklyBookCard({ round, labels, compact })`,
 * `PreLaunchArenaCard({ labels, compact })`, `BadgesShelf({ shelf })`
 */
import Icon from './icons'
import JoinButton from './JoinButton'
import LeaderboardTable from './LeaderboardTable'
import SpotlightCard from './SpotlightCard'

export function WeeklyBookCard({ round, labels, compact = false }) {
  const finishedCount = round.entries.filter((entry) => entry.status === 'finished').length

  return (
    <SpotlightCard
      as="article"
      className={`rounded-card bg-panel-deep p-6 text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15 md:p-8 ${
        compact
          ? 'flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'
          : 'flex h-full flex-col justify-between'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-on-panel-deep/80">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="book" className="h-4 w-4" />
            {labels.weeklyBookHeading}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar" className="h-4 w-4" />
            {labels.roundLabel} {round.roundNumber}
            {round.fridayDate ? ` · ${round.fridayDate}` : ''}
          </span>
        </div>

        <h2 className="mt-4 text-h2 font-bold text-on-panel-deep">{round.book.title}</h2>

        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-panel-deep/85">
          {round.book.author && (
            <div className="flex items-center gap-1.5">
              <dt className="text-on-panel-deep/70">{labels.authorLabel}:</dt>
              <dd className="font-bold">{round.book.author}</dd>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <dt className="text-on-panel-deep/70">{labels.pagesLabel}:</dt>
            <dd className="font-bold tabular-nums">
              {round.book.totalPages} {labels.pageUnit}
            </dd>
          </div>
        </dl>

        {round.summary.length > 0 && (
          <div className="mt-4 max-w-3xl space-y-2 text-base text-on-panel-deep/90">
            {round.summary.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        )}
      </div>

      {round.entries.length > 0 && (
        <div
          className={`flex shrink-0 flex-wrap gap-3 text-xs font-bold text-on-panel-deep/85 ${
            compact
              ? 'border-t border-on-panel-deep/15 pt-4 lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0'
              : 'mt-6 border-t border-on-panel-deep/15 pt-4'
          }`}
        >
          <span>
            {round.entries.length} {labels.readerUnit ?? labels.tableHeaders.participant}
          </span>
          <span>·</span>
          <span>
            {finishedCount} {labels.statusLabels.finished}
          </span>
        </div>
      )}
    </SpotlightCard>
  )
}

export function PreLaunchArenaCard({ labels, compact = false }) {
  return (
    <SpotlightCard
      as="article"
      className={`rounded-card bg-panel-deep p-6 text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15 md:p-8 ${
        compact
          ? 'flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'
          : 'flex h-full flex-col justify-between'
      }`}
    >
      <div className="max-w-2xl">
        <h2 className="text-h2 font-bold text-on-panel-deep">{labels.emptyState.title}</h2>
        <p className="mt-3 text-base leading-relaxed text-on-panel-deep/85">
          {labels.emptyState.body}
        </p>
      </div>

      <div
        className={`flex shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap ${
          compact ? '' : 'mt-6'
        }`}
      >
        <JoinButton
          label={labels.emptyState.ctaLabel}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-on-panel-deep px-7 text-sm font-bold text-panel-deep transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep sm:w-auto"
        />
      </div>
    </SpotlightCard>
  )
}

export function BadgesShelf({ shelf }) {
  return (
    <section aria-label={shelf.heading}>
      <div className="text-center">
        <h2 className="text-h3 font-bold text-heading">{shelf.heading}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-ink">{shelf.subtitle}</p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shelf.items.map((badge) => (
          <li key={badge.id} className="flex">
            <SpotlightCard
              as="article"
              className="flex w-full flex-col items-center rounded-card border border-border-soft bg-card p-5 text-center shadow-card transition-[translate,border-color] duration-300 hover:-translate-y-1 hover:border-accent/60"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-card bg-muted-surface text-primary">
                <Icon name={badge.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-3.5 text-base font-bold text-heading">{badge.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground/80">
                {badge.description}
              </p>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ArchiveRoundsPanel({
  pastRounds = [],
  selectedRound,
  onSelectRound,
  labels,
}) {
  return (
    <div className="space-y-5">
      {pastRounds.length === 0 ? (
        <div className="rounded-card border border-border-soft bg-card p-8 text-center text-muted-ink shadow-card">
          <p>{labels.noPastRounds}</p>
        </div>
      ) : (
        <>
          <div
            aria-label={labels.selectPastRoundLabel}
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
          >
            {pastRounds.map((round) => {
              const isCurrent = selectedRound?.id === round.id
              return (
                <button
                  key={round.id}
                  type="button"
                  onClick={() => onSelectRound(round.id)}
                  className={`flex min-h-11 min-w-0 flex-col items-start justify-center rounded-card border px-3 py-2 text-start text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center sm:gap-1.5 sm:rounded-pill sm:px-4 sm:text-sm ${
                    isCurrent
                      ? 'border-primary bg-primary text-background shadow-card'
                      : 'border-border-soft bg-card text-foreground hover:border-accent/60'
                  }`}
                >
                  <span
                    className={`shrink-0 text-[11px] sm:text-sm ${
                      isCurrent ? 'text-background/85 sm:text-background' : 'text-primary'
                    }`}
                  >
                    {labels.roundLabel} {round.roundNumber}
                  </span>
                  <span className="hidden sm:inline" aria-hidden="true">
                    ·
                  </span>
                  <span className="w-full truncate sm:w-auto">{round.book.title}</span>
                </button>
              )
            })}
          </div>

          {selectedRound && (
            <div className="space-y-4">
              <WeeklyBookCard round={selectedRound} labels={labels} compact />
              <LeaderboardTable
                mode="round"
                entries={selectedRound.entries}
                totalPages={selectedRound.book.totalPages}
                labels={labels}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
