/**
 * LandingLeaderboard
 *
 * Purpose:
 * Public Top-10 Readers section (`#leaderboard`) directly after `<Hero />` on `/`,
 * with real-time Firestore updates merged dynamically with 10 scaled mock fillers.
 * Mobile uses a sleek hairline-divided compact list; tablet/desktop keeps full cards.
 * Top-3 cards stay calm and static while ONLY their profile avatar circles animate.
 *
 * Reused In:
 * App.jsx (LandingPage)
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import challengeCopy from '../data/challenge.json'
import { getChallengeData } from '../lib/challengeContent'
import {
  ENABLE_MOCK_LEADERBOARD_FILLERS, getMockLeaderboardEntries, PREVIEW_CHALLENGE_ROUND,
} from '../lib/challengePreview'
import {
  fetchReaderRankInRound, mergeLiveAndMockLeaderboard, normalizeProgressRecord,
  subscribeActiveBookConfig, subscribeReaderProgress, subscribeTopReaders,
} from '../lib/challengeStore'
import { isFirebaseConfigured } from '../lib/firebase'
import { resolveUserPhotoUrl, subscribeOwnerAvatar } from '../lib/googleAvatar'
import { readSavedPace, TOTAL_READING_DAYS } from '../lib/readingPace'
import Icon from './icons'
import OutsideTopTenBanner from './OutsideTopTenBanner'
import RankAnimatedIcon from './RankAnimatedIcon'
import ReaderAvatar from './ReaderAvatar'
import SectionHeading from './SectionHeading'
import SpotlightCard from './SpotlightCard'

const staticChallenge = getChallengeData()
const MAX_LANDING_READERS = 10

function ProgressBarSvg({ percent, label, inverted = false }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)))
  return (
    <div role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="w-full">
      <svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" className="h-2 w-full overflow-hidden rounded-pill rtl:-scale-x-100">
        <rect x="0" y="0" width="100" height="6" rx="3" className={inverted ? 'fill-on-panel-deep/20' : 'fill-muted-surface'} />
        {clamped > 0 && <rect x="0" y="0" width={clamped} height="6" rx="3" className={inverted ? 'fill-on-panel-deep' : 'fill-primary'} />}
      </svg>
    </div>
  )
}

export default function LandingLeaderboard() {
  const { user, isEditor } = useAuth()
  const configured = isFirebaseConfigured()
  const [configState, setConfigState] = useState({ loaded: !configured, config: null })
  const [ownerAvatarUrl, setOwnerAvatarUrl] = useState('')
  const [liveRowsState, setLiveRowsState] = useState({ roundId: '', rows: [], error: false })
  const [readerRecState, setReaderRecState] = useState({ key: '', record: null })
  const [outsideRankState, setOutsideRankState] = useState({ key: '', rank: null })

  useEffect(() => {
    if (!configured) return undefined
    const unsubConfig = subscribeActiveBookConfig(
      (config) => setConfigState({ loaded: true, config }),
      () => setConfigState({ loaded: true, config: null }),
    )
    const unsubOwnerAvatar = subscribeOwnerAvatar((url) => setOwnerAvatarUrl(url))
    return () => {
      unsubConfig()
      unsubOwnerAvatar()
    }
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

  const readerKey = configured && liveRoundId && user?.uid ? `${liveRoundId}:${user.uid}` : ''
  useEffect(() => {
    if (!readerKey || !liveRoundId || !user?.uid) return undefined
    return subscribeReaderProgress(liveRoundId, user.uid, (record) => {
      setReaderRecState({ key: readerKey, record })
    })
  }, [readerKey, liveRoundId, user?.uid])

  const readerRecord = readerKey && readerRecState.key === readerKey ? readerRecState.record : null

  const copy = challengeCopy.landingLeaderboard
  const isWaitingForConfig = configured && !configState.loaded
  const isWaitingForRows =
    configured && Boolean(liveRoundId) && liveRowsState.roundId !== liveRoundId
  const isLoading = isWaitingForConfig || isWaitingForRows

  const useLiveSource = configured && Boolean(liveRoundId) && liveTotalPages > 0
  const fallbackTotalPages =
    staticChallenge.activeRound?.book?.totalPages ?? PREVIEW_CHALLENGE_ROUND.book.totalPages
  const totalPages = useLiveSource ? liveTotalPages : fallbackTotalPages

  const bookTitle = useLiveSource
    ? configState.config?.bookTitle ?? ''
    : staticChallenge.activeRound?.book?.title ??
      (ENABLE_MOCK_LEADERBOARD_FILLERS ? PREVIEW_CHALLENGE_ROUND.book.title : '')

  const currentUserPhoto = resolveUserPhotoUrl(user)

  const localPreviewReader = (() => {
    if (useLiveSource || !user?.uid || isEditor) return []
    const saved = readSavedPace()
    if (!saved || ((saved.completedDays ?? 0) <= 0 && (saved.currentPage ?? 0) <= 0)) return []
    return [
      {
        id: user.uid,
        ...normalizeProgressRecord(
          {
            displayName: user.displayName || challengeCopy.auth.readerBadge,
            photoURL: currentUserPhoto,
            completedDays: saved.completedDays ?? 0,
            currentPage: saved.currentPage ?? 0,
            hidden: false,
            updatedAt: { toMillis: () => saved.lastProgressAtMs || 0 },
          },
          fallbackTotalPages,
        ),
      },
    ]
  })()

  const allLiveEntries = useLiveSource
    ? liveRowsState.rows.map((row) => ({
        id: row.id,
        ...normalizeProgressRecord(
          {
            ...row,
            photoURL: row.photoURL || (user?.uid && row.id === user.uid ? currentUserPhoto : ''),
          },
          liveTotalPages,
        ),
      }))
    : [
        ...localPreviewReader,
        ...(staticChallenge.activeRound?.entries ?? []).map((entry) => ({
          id: entry.name,
          ...normalizeProgressRecord(
            { displayName: entry.name, currentPage: entry.currentPage, hidden: false },
            fallbackTotalPages,
          ),
        })),
      ]

  const ownerPhotoURL = ownerAvatarUrl || (isEditor ? currentUserPhoto : '')
  const ownerHasLiveEntry =
    useLiveSource &&
    allLiveEntries.some(
      (entry) =>
        (isEditor && user?.uid && entry.id === user.uid) ||
        Boolean(ownerPhotoURL && entry.photoURL === ownerPhotoURL),
    )
  const mockEntries = ENABLE_MOCK_LEADERBOARD_FILLERS
    ? getMockLeaderboardEntries(totalPages, ownerPhotoURL).filter(
        (entry) => !(ownerHasLiveEntry && entry.isOwnerPreview),
      )
    : []
  const entries = isLoading ? [] : mergeLiveAndMockLeaderboard(allLiveEntries, mockEntries, MAX_LANDING_READERS)

  const isUserInTop10 = Boolean(user?.uid && entries.some((entry) => entry.id === user.uid))
  const rankLookupKey =
    useLiveSource && user?.uid && readerRecord && !isUserInTop10
      ? `${liveRoundId}:${user.uid}:${readerRecord.currentPage}`
      : ''

  useEffect(() => {
    if (!rankLookupKey || !liveRoundId || !readerRecord) return undefined
    let active = true
    fetchReaderRankInRound(liveRoundId, readerRecord.currentPage)
      .then((rank) => {
        if (active && rank) setOutsideRankState({ key: rankLookupKey, rank })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [rankLookupKey, liveRoundId, readerRecord])

  const outsideTop10Rank =
    rankLookupKey && outsideRankState.key === rankLookupKey ? outsideRankState.rank : null
  const normalizedOutsideReader =
    outsideTop10Rank && readerRecord ? normalizeProgressRecord(readerRecord, totalPages) : null
  const hasMockFillers = entries.some((entry) => entry.isMock)

  return (
    <section id="leaderboard" className="border-b border-border-soft py-section">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <SectionHeading title={copy.heading} className="flex flex-col items-center text-center" />
          <p className="mt-3 text-base text-muted-ink sm:mt-4 sm:text-lg">{copy.subtitle}</p>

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
                  <span aria-hidden="true" className="live-dot inline-block h-2 w-2 rounded-pill bg-primary" />
                  {copy.liveBadge}
                </span>
              )}
              {!useLiveSource && hasMockFillers && (
                <span className="rounded-pill bg-muted-surface px-2 py-0.5 text-muted-ink">
                  {copy.previewBadge}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
          {isLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((slot) => (
                <div key={slot} className="h-16 animate-pulse rounded-card border border-border-soft bg-card" />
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
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-ink">{copy.emptyBody}</p>
              <div className="mt-6 flex justify-center">
                <Link to="/challenge" className="btn-primary w-full sm:w-auto">
                  <Icon name="trophy" className="h-4 w-4 shrink-0" />
                  <span>{copy.ctaLabel}</span>
                </Link>
              </div>
            </SpotlightCard>
          ) : (
            <>
              {/* Mobile (< sm): Compact unified hairline-divided list (no bulky stacked cards) */}
              <ol className="divide-y divide-border-soft overflow-hidden rounded-card border border-border-soft bg-card shadow-card sm:hidden">
                {entries.map((entry) => {
                  const isFirst = entry.rank === 1
                  const isTopThree = entry.rank <= 3
                  return (
                    <li
                      key={entry.id}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2.5 ${
                        isFirst ? 'bg-panel-deep text-on-panel-deep' : 'text-foreground'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`inline-flex w-7 shrink-0 items-center justify-center text-xs font-bold tabular-nums ${
                            isFirst ? 'text-on-panel-deep' : isTopThree ? 'text-primary' : 'text-muted-ink'
                          }`}
                        >
                          #{entry.rank}
                        </span>

                        <span className="relative inline-flex shrink-0">
                          <ReaderAvatar
                            name={entry.displayName}
                            photoURL={entry.photoURL}
                            className={`h-9 w-9 text-xs ${
                              isFirst
                                ? 'bg-on-panel-deep/15 text-on-panel-deep'
                                : 'bg-muted-surface text-primary'
                            }`}
                          />
                          {isTopThree && (
                            <span className="absolute -bottom-1 -end-1 inline-flex h-4 w-4 items-center justify-center rounded-pill bg-background shadow-card">
                              <RankAnimatedIcon rank={entry.rank} className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3
                              className={`truncate text-sm font-bold ${
                                isFirst ? 'text-on-panel-deep' : 'text-heading'
                              }`}
                            >
                              {entry.displayName}
                            </h3>
                            {user?.uid && user.uid === entry.id && (
                              <span
                                className={`shrink-0 rounded-pill px-1.5 py-0.5 text-[10px] font-bold ${
                                  isFirst ? 'bg-on-panel-deep/20 text-on-panel-deep' : 'bg-primary text-background'
                                }`}
                              >
                                {copy.youBadge}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] tabular-nums ${
                              isFirst ? 'text-on-panel-deep/80' : 'text-muted-ink'
                            }`}
                          >
                            {entry.currentPage}/{entry.totalPages || totalPages} {challengeCopy.pageUnit}
                            {entry.completedDays > 0 ? ` · ${entry.completedDays}/${TOTAL_READING_DAYS}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex w-20 shrink-0 flex-col items-end gap-1">
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            isFirst ? 'text-on-panel-deep' : 'text-primary'
                          }`}
                        >
                          {entry.progressPercent}%
                        </span>
                        <ProgressBarSvg
                          percent={entry.progressPercent}
                          label={`${entry.displayName} ${entry.progressPercent}%`}
                          inverted={isFirst}
                        />
                      </div>
                    </li>
                  )
                })}
              </ol>

              {/* Tablet & Desktop (sm+): Calm cards with animated profile circles ONLY for Top 3 */}
              <ol className="hidden space-y-3 sm:block">
                {entries.map((entry) => {
                  const isFirst = entry.rank === 1
                  const isTopThree = entry.rank <= 3
                  return (
                    <li key={entry.id}>
                      <SpotlightCard
                        as="article"
                        className={`flex items-center justify-between gap-5 rounded-card border p-4 shadow-card ${
                          isFirst
                            ? 'border-on-panel-deep/20 bg-panel-deep text-on-panel-deep'
                            : isTopThree
                              ? 'border-accent/35 bg-card text-foreground'
                              : 'border-border-soft bg-card text-foreground'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-pill px-2.5 text-xs font-bold tabular-nums ${
                              isFirst
                                ? 'bg-on-panel-deep text-panel-deep'
                                : isTopThree
                                  ? 'bg-primary text-background'
                                  : 'bg-muted-surface text-muted-ink'
                            }`}
                          >
                            {isTopThree && <RankAnimatedIcon rank={entry.rank} className="h-4 w-4" />}
                            <span>#{entry.rank}</span>
                          </span>

                          <ReaderAvatar
                            name={entry.displayName}
                            photoURL={entry.photoURL}
                            className={`h-10 w-10 text-xs ${
                              isFirst
                                ? 'bg-on-panel-deep/15 text-on-panel-deep'
                                : 'bg-muted-surface text-primary'
                            }`}
                          />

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
                              {entry.completedDays > 0 && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs font-bold tabular-nums ${
                                    isFirst
                                      ? 'bg-on-panel-deep/15 text-on-panel-deep'
                                      : 'bg-muted-surface text-primary'
                                  }`}
                                >
                                  <Icon name="medal" className="h-3 w-3" />
                                  {entry.completedDays}/{TOTAL_READING_DAYS}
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
                              {entry.currentPage} / {entry.totalPages || totalPages} {challengeCopy.pageUnit}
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

                        <div className="flex w-52 shrink-0 items-center gap-3">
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

              {/* Pinned rank strip when the signed-in reader is ranked outside Top 10 (e.g. #20) */}
              {outsideTop10Rank && normalizedOutsideReader && (
                <OutsideTopTenBanner
                  rank={outsideTop10Rank}
                  displayName={normalizedOutsideReader.displayName}
                  photoURL={normalizedOutsideReader.photoURL || currentUserPhoto}
                  currentPage={normalizedOutsideReader.currentPage}
                  totalPages={totalPages}
                  completedDays={normalizedOutsideReader.completedDays}
                  progressPercent={normalizedOutsideReader.progressPercent}
                  youBadge={copy.youBadge}
                  pageUnit={challengeCopy.pageUnit}
                  medalsUnit={copy.medalsUnit}
                />
              )}

              {hasMockFillers && (
                <p className="mt-4 text-center text-xs text-muted-ink">{copy.demoFillersNote}</p>
              )}

              <div className="mt-6 flex justify-center sm:mt-8">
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
