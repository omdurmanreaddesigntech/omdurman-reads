/**
 * ChallengePage
 *
 * Purpose:
 * Dedicated Reading Challenge Arena (`/challenge`) using Direction A
 * ("Split-Flap Arena"): side-by-side Weekly Book Spotlight + Split-Flap Friday
 * Countdown & Check-In, interactive Personal Reading Pace Ring, Unlockable
 * Badges Shelf, Top-3 Raised Podium, and the 3-tab Leaderboard.
 *
 * Why it exists:
 * Makes the initiative's flagship weekly habit genuinely interactive and worth
 * revisiting every week — even before Week 1's official results are published
 * — while remaining 100% frontend-only with zero invented readers or books.
 *
 * Used by:
 * App.jsx (lazy route "/challenge")
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import challengeCopy from '../data/challenge.json'
import initiative from '../data/initiative.json'
import usePageMeta from '../hooks/usePageMeta'
import { getChallengeData } from '../lib/challengeContent'
import FridayCheckInCard from './FridayCheckInCard'
import Icon from './icons'
import JoinButton from './JoinButton'
import LeaderboardPodium from './LeaderboardPodium'
import LeaderboardTable from './LeaderboardTable'
import ReadingPaceCard from './ReadingPaceCard'
import SpotlightCard from './SpotlightCard'

const challengeData = getChallengeData()

function WeeklyBookCard({ round, labels }) {
  const finishedCount = round.entries.filter((entry) => entry.status === 'finished').length

  return (
    <SpotlightCard
      as="article"
      className="flex h-full flex-col justify-between rounded-card bg-panel-deep p-6 text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15 md:p-8"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-on-panel-deep/80">
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-on-panel-deep/10 px-3 py-1">
            <Icon name="book" className="h-4 w-4" />
            {labels.weeklyBookHeading}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar" className="h-4 w-4" />
            {labels.roundLabel} {round.roundNumber} · {round.fridayDate}
          </span>
        </div>

        <h2 className="mt-5 text-h2 font-bold text-on-panel-deep">{round.book.title}</h2>

        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-panel-deep/85">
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
          <div className="mt-5 space-y-2 text-base text-on-panel-deep/90">
            {round.summary.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        )}
      </div>

      {round.entries.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3 border-t border-on-panel-deep/15 pt-4 text-xs font-bold text-on-panel-deep/85">
          <span>
            {round.entries.length} {labels.tableHeaders.participant}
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

function PreLaunchArenaCard({ season, labels }) {
  return (
    <SpotlightCard
      as="article"
      className="flex h-full flex-col justify-between rounded-card bg-panel-deep p-6 text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15 md:p-8"
    >
      <div>
        <span className="inline-flex items-center gap-2 rounded-pill bg-on-panel-deep/10 px-3.5 py-1 text-xs font-bold text-on-panel-deep">
          <Icon name="trophy" className="h-4 w-4" />
          {season.title}
        </span>
        <h2 className="mt-5 text-h2 font-bold text-on-panel-deep">{labels.emptyState.title}</h2>
        <p className="mt-3 text-base leading-relaxed text-on-panel-deep/85">
          {labels.emptyState.body}
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <JoinButton
          label={labels.emptyState.ctaLabel}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-on-panel-deep px-7 text-sm font-bold text-panel-deep transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep sm:w-auto"
        />
        <Link
          to="/"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill border border-on-panel-deep/30 px-7 text-sm font-bold text-on-panel-deep transition-colors hover:bg-on-panel-deep/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep sm:w-auto"
        >
          {labels.emptyState.homeLabel}
        </Link>
      </div>
    </SpotlightCard>
  )
}

function BadgesShelf({ shelf }) {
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

export default function ChallengePage() {
  usePageMeta(`${challengeCopy.title} - ${initiative.name}`, challengeCopy.description)

  const { season, activeRound, pastRounds, seasonLeaderboard } = challengeData
  const [activeTab, setActiveTab] = useState('round')
  const [selectedArchiveId, setSelectedArchiveId] = useState(pastRounds[0]?.id ?? null)

  const selectedPastRound =
    pastRounds.find((round) => round.id === selectedArchiveId) ?? pastRounds[0] ?? null

  const tabs = [
    { id: 'round', label: challengeCopy.tabs.round },
    { id: 'season', label: challengeCopy.tabs.season },
    { id: 'archive', label: challengeCopy.tabs.archive },
  ]

  return (
    <section className="section-dvh pt-16">
      <div className="container-page py-section">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-bold text-muted-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-180 rtl:rotate-0" />
          {challengeCopy.backToHome}
        </Link>

        {/* Page header */}
        <header className="mx-auto mt-8 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-border-soft bg-card px-4 py-1.5 text-xs font-bold text-primary shadow-card">
            <Icon name="trophy" className="h-4 w-4" />
            {season.title}
          </span>
          <h1 className="mt-4 text-h2 font-bold text-heading">{challengeCopy.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lead text-muted-ink">{season.description}</p>
        </header>

        {/* Direction A: Split-Flap Arena */}
        <div className="mx-auto mt-10 max-w-6xl space-y-10">
          {/* Row 1: Side-by-side Weekly Book Spotlight + Mechanical Split-Flap Friday Window */}
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {activeRound ? (
                <WeeklyBookCard round={activeRound} labels={challengeCopy} />
              ) : (
                <PreLaunchArenaCard season={season} labels={challengeCopy} />
              )}
            </div>
            <div className="lg:col-span-5">
              <FridayCheckInCard activeRound={activeRound} labels={challengeCopy} />
            </div>
          </div>

          {/* Row 2: Interactive Personal Reading Pace Ring (works on Day 1 & with active rounds) */}
          <ReadingPaceCard activeRound={activeRound} labels={challengeCopy} />

          {/* Row 3: 3-Tab Leaderboard + Top-3 Raised Podium (when activeRound exists) */}
          {activeRound && (
            <div>
              <div
                role="tablist"
                aria-label={challengeCopy.tabsLabel}
                className="flex flex-wrap justify-center gap-2"
              >
                {tabs.map((tab) => {
                  const isSelected = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={isSelected}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-11 rounded-pill px-5 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        isSelected
                          ? 'bg-primary text-background shadow-card'
                          : 'border border-border-soft bg-card text-foreground hover:border-accent/60 hover:text-primary'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div
                role="tabpanel"
                id={`panel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                className="mt-6"
              >
                {activeTab === 'round' && (
                  <>
                    <LeaderboardPodium
                      mode="round"
                      entries={activeRound.entries}
                      labels={challengeCopy}
                    />
                    <LeaderboardTable
                      mode="round"
                      entries={activeRound.entries}
                      totalPages={activeRound.book.totalPages}
                      labels={challengeCopy}
                    />
                  </>
                )}

                {activeTab === 'season' && (
                  <>
                    <LeaderboardPodium
                      mode="season"
                      entries={seasonLeaderboard}
                      labels={challengeCopy}
                    />
                    <LeaderboardTable
                      mode="season"
                      entries={seasonLeaderboard}
                      labels={challengeCopy}
                    />
                  </>
                )}

                {activeTab === 'archive' && (
                  <div className="space-y-6">
                    {pastRounds.length === 0 ? (
                      <div className="rounded-card border border-border-soft bg-card p-8 text-center text-muted-ink shadow-card">
                        <p>{challengeCopy.noPastRounds}</p>
                      </div>
                    ) : (
                      <>
                        <div
                          aria-label={challengeCopy.selectPastRoundLabel}
                          className="flex flex-wrap gap-2"
                        >
                          {pastRounds.map((round) => {
                            const isCurrent = selectedPastRound?.id === round.id
                            return (
                              <button
                                key={round.id}
                                type="button"
                                onClick={() => setSelectedArchiveId(round.id)}
                                className={`min-h-11 rounded-card border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                                  isCurrent
                                    ? 'border-primary bg-primary text-background'
                                    : 'border-border-soft bg-card text-foreground hover:border-accent/60'
                                }`}
                              >
                                {challengeCopy.roundLabel} {round.roundNumber} - {round.book.title}
                              </button>
                            )
                          })}
                        </div>

                        {selectedPastRound && (
                          <div className="space-y-5">
                            <WeeklyBookCard round={selectedPastRound} labels={challengeCopy} />
                            <LeaderboardTable
                              mode="round"
                              entries={selectedPastRound.entries}
                              totalPages={selectedPastRound.book.totalPages}
                              labels={challengeCopy}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Row 4: Unlockable Badges Shelf */}
          <BadgesShelf shelf={challengeCopy.badgesShelf} />

          {/* Row 5: Scoring & participation rules */}
          {season.scoringRules && season.scoringRules.length > 0 && (
            <aside className="rounded-card border border-border-soft bg-muted-surface p-6 md:p-8">
              <h2 className="text-h3 font-bold text-heading">{challengeCopy.rulesHeading}</h2>
              <ul className="mt-4 list-disc space-y-2.5 ps-6 text-foreground/85">
                {season.scoringRules.map((rule) => (
                  <li key={rule.slice(0, 24)}>{rule}</li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    </section>
  )
}
