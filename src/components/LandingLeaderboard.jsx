/**
 * LandingLeaderboard
 *
 * Purpose:
 * Public Top-10 Readers section (`#leaderboard`) displayed on the main landing
 * page (`/`) right after "عن المبادرة" (`About`), celebrating active Weekly Reading
 * Challenge participants with live Firestore updates and graceful static
 * fallback when Firebase is not configured.
 *
 * Why it exists:
 * Gives visitors immediate social proof of the community reading habit without
 * exposing any private user email or fabricating placeholder readers.
 *
 * Used by:
 * App.jsx (LandingPage)
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import challengeCopy from '../data/challenge.json'
import { getChallengeData } from '../lib/challengeContent'
import {
  FORCE_LEADERBOARD_PREVIEW,
  getPreviewLandingEntries,
  PREVIEW_CHALLENGE_ROUND,
} from '../lib/challengePreview'
import {
  getInitials,
  normalizeProgressRecord,
  sortLiveLeaderboard,
  subscribeActiveBookConfig,
  subscribeTopReaders,
} from '../lib/challengeStore'
import { isFirebaseConfigured } from '../lib/firebase'
import Icon from './icons'
import SectionHeading from './SectionHeading'
import SpotlightCard from './SpotlightCard'

const staticChallenge = getChallengeData()
const MAX_LANDING_READERS = 10

function ProgressBarSvg({ percent, label, inverted = false }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)))
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="w-full"
    >
      <svg
        viewBox="0 0 100 6"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-2 w-full overflow-hidden rounded-pill rtl:-scale-x-100"
      >
        <rect
          x="0"
          y="0"
          width="100"
          height="6"
          rx="3"
          className={inverted ? 'fill-on-panel-deep/20' : 'fill-muted-surface'}
        />
        {clamped > 0 && (
          <rect
            x="0"
            y="0"
            width={clamped}
            height="6"
            rx="3"
            className={inverted ? 'fill-on-panel-deep' : 'fill-primary'}
          />
        )}
      </svg>
    </div>
  )
}

export default function LandingLeaderboard() {
  const { user } = useAuth()
  const configured = isFirebaseConfigured()
  const [configState, setConfigState] = useState({
    loaded: !configured,
    config: null,
  })
  const [liveRowsState, setLiveRowsState] = useState({
    roundId: '',
    rows: [],
    error: false,
  })

  useEffect(() => {
    if (!configured) return undefined
    return subscribeActiveBookConfig(
      (config) => setConfigState({ loaded: true, config }),
      () => setConfigState({ loaded: true, config: null }),
    )
  }, [configured])

  const liveRoundId = configState.config?.activeRoundId ?? ''
  const liveTotalPages = configState.config?.totalPages ?? 0

  useEffect(() => {
    if (!configured || !liveRoundId) return undefined

    return subscribeTopReaders(
      liveRoundId,
      MAX_LANDING_READERS,
      (rows) => setLiveRowsState({ roundId: liveRoundId, rows, error: false }),
      () => setLiveRowsState({ roundId: liveRoundId, rows: [], error: true }),
    )
  }, [configured, liveRoundId])

  const copy = challengeCopy.landingLeaderboard
  const isWaitingForConfig = configured && !configState.loaded
  const isWaitingForRows =
    configured && Boolean(liveRoundId) && liveRowsState.roundId !== liveRoundId
  const isLoading = isWaitingForConfig || isWaitingForRows

  const useLiveSource = configured && Boolean(liveRoundId)
  const rawEntries = useLiveSource
    ? sortLiveLeaderboard(
        liveRowsState.rows.map((row) => ({
          id: row.id,
          ...normalizeProgressRecord(row, liveTotalPages),
        })),
      ).slice(0, MAX_LANDING_READERS)
    : (staticChallenge.activeRound?.entries ?? []).slice(0, MAX_LANDING_READERS).map((entry) => ({
        id: entry.name,
        rank: entry.rank,
        displayName: entry.name,
        currentPage: entry.currentPage,
        totalPages: staticChallenge.activeRound?.book?.totalPages ?? 0,
        progressPercent: entry.progressPercent,
        finished: entry.status === 'finished',
      }))

  const usingPreview = !isLoading && FORCE_LEADERBOARD_PREVIEW && rawEntries.length === 0
  const bookTitle = useLiveSource
    ? configState.config?.bookTitle ?? ''
    : usingPreview
      ? PREVIEW_CHALLENGE_ROUND.book.title
      : staticChallenge.activeRound?.book?.title ?? ''
  const totalPages = useLiveSource
    ? liveTotalPages
    : usingPreview
      ? PREVIEW_CHALLENGE_ROUND.book.totalPages
      : staticChallenge.activeRound?.book?.totalPages ?? 0
  const entries = usingPreview ? getPreviewLandingEntries().slice(0, MAX_LANDING_READERS) : rawEntries

  return (
    <section id="leaderboard" className="border-b border-border-soft py-section">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading
            title={copy.heading}
            className="flex flex-col items-center text-center"
          />
          <p className="mt-4 text-lg text-muted-ink">{copy.subtitle}</p>

          {bookTitle && (
            <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-pill border border-border-soft bg-card px-4 py-1.5 text-xs font-bold text-primary shadow-card">
              <Icon name="book" className="h-4 w-4 shrink-0" />
              <span>{bookTitle}</span>
              {totalPages > 0 && (
                <span className="tabular-nums text-muted-ink">
                  ({totalPages} {challengeCopy.pageUnit})
                </span>
              )}
              {useLiveSource && (
                <span className="inline-flex items-center gap-1.5 ps-1 text-primary">
                  <span
                    aria-hidden="true"
                    className="live-dot inline-block h-2 w-2 rounded-pill bg-primary"
                  />
                  {copy.liveBadge}
                </span>
              )}
              {usingPreview && (
                <span className="rounded-pill bg-muted-surface px-2 py-0.5 text-muted-ink">
                  {copy.previewBadge}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          {isLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="h-20 animate-pulse rounded-card border border-border-soft bg-card"
                />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <SpotlightCard
              as="article"
              className="rounded-card border border-border-soft bg-card p-8 text-center shadow-card md:p-10"
            >
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-card bg-muted-surface text-primary">
                <Icon name="trophy" className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-h3 font-bold text-heading">{copy.emptyTitle}</h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-ink">
                {copy.emptyBody}
              </p>
              <div className="mt-6 flex justify-center">
                <Link to="/challenge" className="btn-primary w-full sm:w-auto">
                  <Icon name="trophy" className="h-4 w-4 shrink-0" />
                  <span>{copy.ctaLabel}</span>
                </Link>
              </div>
            </SpotlightCard>
          ) : (
            <>
              <ol className="space-y-3">
                {entries.map((entry) => {
                  const isFirst = entry.rank === 1
                  const isTopThree = entry.rank <= 3
                  return (
                    <li key={entry.id}>
                      <SpotlightCard
                        as="article"
                        className={`flex flex-col gap-3 rounded-card border p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:gap-5 ${
                          isFirst
                            ? 'border-on-panel-deep/20 bg-panel-deep text-on-panel-deep'
                            : isTopThree
                              ? 'border-accent/35 bg-card text-foreground'
                              : 'border-border-soft bg-card text-foreground'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-pill px-2 text-xs font-bold tabular-nums ${
                              isFirst
                                ? 'bg-on-panel-deep text-panel-deep'
                                : isTopThree
                                  ? 'bg-primary text-background'
                                  : 'bg-muted-surface text-muted-ink'
                            }`}
                          >
                            {isFirst && <Icon name="trophy" className="h-3.5 w-3.5" />}
                            <span>#{entry.rank}</span>
                          </span>

                          <span
                            aria-hidden="true"
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill text-xs font-bold ${
                              isFirst
                                ? 'bg-on-panel-deep/15 text-on-panel-deep'
                                : 'bg-muted-surface text-primary'
                            }`}
                          >
                            {getInitials(entry.displayName)}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className={`truncate text-base font-bold ${
                                  isFirst ? 'text-on-panel-deep' : 'text-heading'
                                }`}
                              >
                                {entry.displayName}
                              </h3>
                              {user?.uid && user.uid === entry.id && (
                                <span
                                  className={`rounded-pill px-2 py-0.5 text-xs font-bold ${
                                    isFirst
                                      ? 'bg-on-panel-deep/20 text-on-panel-deep'
                                      : 'border border-primary/40 bg-muted-surface text-primary'
                                  }`}
                                >
                                  {copy.youBadge}
                                </span>
                              )}
                              {entry.finished && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-bold ${
                                    isFirst
                                      ? 'bg-on-panel-deep text-panel-deep'
                                      : 'bg-primary text-background'
                                  }`}
                                >
                                  <Icon name="check" className="h-3 w-3" />
                                  {copy.finishedBadge}
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-xs tabular-nums ${
                                isFirst ? 'text-on-panel-deep/80' : 'text-muted-ink'
                              }`}
                            >
                              {entry.currentPage} / {entry.totalPages || totalPages}{' '}
                              {challengeCopy.pageUnit}
                            </p>
                            {entry.reflection && (
                              <p
                                className={`mt-1 max-w-md truncate text-xs ${
                                  isFirst ? 'text-on-panel-deep/80' : 'text-muted-ink'
                                }`}
                                title={entry.reflection}
                              >
                                «{entry.reflection}»
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:w-52 sm:shrink-0">
                          <div className="min-w-0 flex-1">
                            <ProgressBarSvg
                              percent={entry.progressPercent}
                              label={`${entry.displayName} ${entry.progressPercent}%`}
                              inverted={isFirst}
                            />
                          </div>
                          <span
                            className={`w-11 shrink-0 text-end text-sm font-bold tabular-nums ${
                              isFirst ? 'text-on-panel-deep' : 'text-primary'
                            }`}
                          >
                            {entry.progressPercent}%
                          </span>
                        </div>
                      </SpotlightCard>
                    </li>
                  )
                })}
              </ol>

              <div className="mt-8 flex justify-center">
                <Link to="/challenge" className="btn-primary w-full sm:w-auto">
                  <Icon name="trophy" className="h-4 w-4 shrink-0" />
                  <span>{copy.ctaLabel}</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
