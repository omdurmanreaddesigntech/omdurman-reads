/**
 * ChallengePage
 *
 * Purpose:
 * Dedicated Reading Challenge Arena (`/challenge`): strictly conditional
 * Book Editor panel (editor email only), boxless 7-Day Personal Plan &
 * swipeable iOS Cooldown Toast, full-width Friday Countdown & Check-In,
 * mobile-first 3-tab Segmented Control (`جولة الأسبوع` / `الموسم` / `السابقة`
 * with 4 archived rounds), compact Top-3 Podium + deduplicated remaining-7
 * Leaderboard Table (showing ranks #4-#10 + pinned out-of-Top-10 user rank),
 * compact 7 Daily Medals shelf, Season Badges shelf, and Scoring Rules.
 *
 * Reused In:
 * App.jsx (lazy route "/challenge")
 */
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import challengeCopy from '../data/challenge.json'
import initiative from '../data/initiative.json'
import usePageMeta from '../hooks/usePageMeta'
import { getChallengeData } from '../lib/challengeContent'
import {
  ENABLE_MOCK_LEADERBOARD_FILLERS,
  getMockLeaderboardEntries,
  PREVIEW_CHALLENGE_ROUND,
  PREVIEW_PAST_ROUNDS,
} from '../lib/challengePreview'
import {
  fetchReaderRankInRound,
  mergeLiveAndMockLeaderboard,
  normalizeProgressRecord,
  subscribeActiveBookConfig,
  subscribeReaderProgress,
  subscribeTopReaders,
} from '../lib/challengeStore'
import { isFirebaseConfigured } from '../lib/firebase'
import { getFridayWindowState } from '../lib/fridayWindow'
import { buildPageCategories, TOTAL_READING_DAYS } from '../lib/readingPace'
import { BadgesShelf, PreLaunchArenaCard, WeeklyBookCard } from './ChallengeCards'
import DailyMedalsShelf from './DailyMedalsShelf'
import FridayCheckInCard, { FORCE_FRIDAY_PREVIEW } from './FridayCheckInCard'
import LeaderboardPodium from './LeaderboardPodium'
import LeaderboardTable from './LeaderboardTable'
import ReadingPaceCard from './ReadingPaceCard'

const BookEditorPanel = lazy(() => import('./BookEditorPanel'))

const challengeData = getChallengeData()
const MAX_CHALLENGE_LEADERBOARD = 50
const TOP_PODIUM_COUNT = 3
const TOP_BOARD_CAP = 10

function toChallengeTableEntry(entry) {
  const badges = []
  if (entry.finished) {
    badges.push(challengeCopy.landingLeaderboard.finishedBadge)
  }
  if (entry.completedDays > 0) {
    badges.push(
      `${entry.completedDays}/${TOTAL_READING_DAYS} ${challengeCopy.landingLeaderboard.medalsUnit}`,
    )
  }

  return {
    id: entry.id,
    rank: entry.rank,
    name: entry.displayName,
    photoURL: entry.photoURL ?? '',
    completedDays: entry.completedDays,
    currentPage: entry.currentPage,
    progressPercent: entry.progressPercent,
    status: entry.finished ? 'finished' : 'reading',
    points: entry.finished ? 100 : entry.progressPercent,
    streak: entry.streak ?? 1,
    badges,
    isMock: Boolean(entry.isMock),
  }
}

export default function ChallengePage() {
  usePageMeta(`${challengeCopy.title} - ${initiative.name}`, challengeCopy.description)

  const { user, isEditor } = useAuth()
  const { season, activeRound: staticActiveRound, pastRounds, seasonLeaderboard } = challengeData
  const effectivePastRounds =
    pastRounds.length > 0
      ? pastRounds
      : ENABLE_MOCK_LEADERBOARD_FILLERS
        ? PREVIEW_PAST_ROUNDS
        : []

  const configured = isFirebaseConfigured()
  const [liveBookConfig, setLiveBookConfig] = useState(null)
  const [liveRows, setLiveRows] = useState([])
  const [readerRecordState, setReaderRecordState] = useState({ key: '', record: null })
  const [serverRankState, setServerRankState] = useState({ key: '', rank: null })
  const [localProgress, setLocalProgress] = useState({ completedDays: 0, currentPage: 0 })
  const [windowState, setWindowState] = useState(() => getFridayWindowState())
  const [activeTab, setActiveTab] = useState('round')
  const [selectedArchiveId, setSelectedArchiveId] = useState(effectivePastRounds[0]?.id ?? null)

  useEffect(() => {
    if (FORCE_FRIDAY_PREVIEW) return undefined
    const timer = window.setInterval(() => setWindowState(getFridayWindowState()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!configured) return undefined
    return subscribeActiveBookConfig((config) => setLiveBookConfig(config))
  }, [configured])

  const liveRoundId = liveBookConfig?.activeRoundId ?? ''
  const liveTotalPages = liveBookConfig?.totalPages ?? 0

  useEffect(() => {
    if (!configured || !liveRoundId) return undefined
    return subscribeTopReaders(liveRoundId, MAX_CHALLENGE_LEADERBOARD, (rows) => setLiveRows(rows))
  }, [configured, liveRoundId])

  const readerSubKey = configured && liveRoundId && user?.uid ? `${liveRoundId}:${user.uid}` : ''

  useEffect(() => {
    if (!readerSubKey || !liveRoundId || !user?.uid) return undefined
    return subscribeReaderProgress(liveRoundId, user.uid, (record) => {
      setReaderRecordState({ key: readerSubKey, record })
    })
  }, [readerSubKey, liveRoundId, user?.uid])

  const readerRecord =
    readerSubKey && readerRecordState.key === readerSubKey ? readerRecordState.record : null

  const normalizedLiveEntries =
    liveRoundId && liveTotalPages > 0
      ? liveRows.map((row) => ({
          id: row.id,
          ...normalizeProgressRecord(row, liveTotalPages),
        }))
      : []

  const effectiveBookPages =
    liveTotalPages > 0
      ? liveTotalPages
      : staticActiveRound?.book?.totalPages ?? PREVIEW_CHALLENGE_ROUND.book.totalPages

  const ownerPhotoURL = isEditor && user?.photoURL ? user.photoURL : ''

  const mergedLiveEntries =
    liveRoundId && liveTotalPages > 0
      ? mergeLiveAndMockLeaderboard(
          normalizedLiveEntries,
          ENABLE_MOCK_LEADERBOARD_FILLERS
            ? getMockLeaderboardEntries(liveTotalPages, ownerPhotoURL)
            : [],
          MAX_CHALLENGE_LEADERBOARD,
        ).map(toChallengeTableEntry)
      : []

  const previewRoundWithOwnerPhoto =
    ENABLE_MOCK_LEADERBOARD_FILLERS && ownerPhotoURL
      ? {
          ...PREVIEW_CHALLENGE_ROUND,
          entries: getMockLeaderboardEntries(
            PREVIEW_CHALLENGE_ROUND.book.totalPages,
            ownerPhotoURL,
          ).map(toChallengeTableEntry),
        }
      : PREVIEW_CHALLENGE_ROUND

  const effectiveActiveRound =
    liveBookConfig?.bookTitle && liveTotalPages > 0
      ? {
          id: liveRoundId,
          roundNumber: liveBookConfig.roundNumber ?? 5,
          fridayDate: '',
          book: {
            title: liveBookConfig.bookTitle,
            author: liveBookConfig.bookAuthor ?? '',
            totalPages: liveTotalPages,
          },
          summary: [],
          entries: mergedLiveEntries,
        }
      : staticActiveRound ?? (ENABLE_MOCK_LEADERBOARD_FILLERS ? previewRoundWithOwnerPhoto : null)

  const inListRank =
    user?.uid && effectiveActiveRound
      ? effectiveActiveRound.entries.find((entry) => entry.id === user.uid)?.rank ?? null
      : null

  const rankFallbackKey =
    configured && liveRoundId && user?.uid && readerRecord && !inListRank
      ? `${liveRoundId}:${user.uid}:${readerRecord.currentPage}`
      : ''

  useEffect(() => {
    if (!rankFallbackKey || !liveRoundId || !readerRecord) return undefined
    let active = true
    fetchReaderRankInRound(liveRoundId, readerRecord.currentPage)
      .then((rank) => {
        if (active && rank) setServerRankState({ key: rankFallbackKey, rank })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [rankFallbackKey, liveRoundId, readerRecord])

  const currentUserRank =
    inListRank ??
    (rankFallbackKey && serverRankState.key === rankFallbackKey ? serverRankState.rank : null)

  const effectiveSeasonLeaderboard =
    seasonLeaderboard.length > 0
      ? seasonLeaderboard
      : (effectiveActiveRound?.entries ?? []).map((entry) => ({
          id: entry.id,
          rank: entry.rank,
          name: entry.name,
          photoURL: entry.photoURL ?? '',
          totalPoints: entry.points,
          booksFinished: entry.status === 'finished' ? 1 : 0,
          roundsParticipated: 1,
          currentStreak: entry.streak,
          badges: entry.badges,
        }))

  // Challenge page ONLY: Top 3 live on LeaderboardPodium; table below displays remaining 7 (#4-#10).
  const roundEntries = effectiveActiveRound?.entries ?? []
  const roundTableEntries =
    roundEntries.length >= TOP_PODIUM_COUNT
      ? roundEntries.slice(TOP_PODIUM_COUNT, TOP_BOARD_CAP)
      : roundEntries

  const seasonTableEntries =
    effectiveSeasonLeaderboard.length >= TOP_PODIUM_COUNT
      ? effectiveSeasonLeaderboard.slice(TOP_PODIUM_COUNT, TOP_BOARD_CAP)
      : effectiveSeasonLeaderboard

  const normalizedReaderOutsideTop10 =
    currentUserRank && currentUserRank > TOP_BOARD_CAP && readerRecord
      ? normalizeProgressRecord(readerRecord, effectiveBookPages)
      : null

  const handleLocalProgressChange = useCallback((next) => {
    setLocalProgress((prev) =>
      prev.completedDays === next.completedDays && prev.currentPage === next.currentPage
        ? prev
        : next,
    )
  }, [])

  const dayCategories = buildPageCategories(
    effectiveBookPages,
    localProgress.currentPage,
    localProgress.completedDays,
  )

  const selectedPastRound =
    effectivePastRounds.find((round) => round.id === selectedArchiveId) ??
    effectivePastRounds[0] ??
    null

  const tabs = [
    { id: 'round', label: challengeCopy.tabs.round },
    { id: 'season', label: challengeCopy.tabs.season },
    { id: 'archive', label: challengeCopy.tabs.archive },
  ]

  return (
    <section className="section-dvh pt-16">
      <div className="container-page py-section">
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-h2 font-bold text-heading">{challengeCopy.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lead text-muted-ink">{season.description}</p>
        </header>

        <div className="mx-auto mt-8 w-full min-w-0 max-w-6xl space-y-10 sm:mt-10">
          {/* Strictly conditional Book Editor Panel (editor email only) */}
          {isEditor && user && (
            <Suspense fallback={null}>
              <BookEditorPanel bookConfig={liveBookConfig} />
            </Suspense>
          )}

          {/* Row 1: Boxless 7-Day Personal Reading Plan */}
          <ReadingPaceCard
            activeRound={effectiveActiveRound}
            labels={challengeCopy}
            windowState={windowState}
            liveRoundId={liveRoundId}
            userRank={currentUserRank}
            readerRecord={readerRecord}
            onLocalProgressChange={handleLocalProgressChange}
          />

          {/* Row 2: Full-width Friday Window & Check-In */}
          {effectiveActiveRound ? (
            <FridayCheckInCard
              activeRound={effectiveActiveRound}
              labels={challengeCopy}
              windowState={windowState}
              liveRoundId={liveRoundId}
              readerRecord={readerRecord}
              fullWidth
            />
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <PreLaunchArenaCard labels={challengeCopy} />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-5">
                <FridayCheckInCard
                  activeRound={effectiveActiveRound}
                  labels={challengeCopy}
                  windowState={windowState}
                  liveRoundId={liveRoundId}
                  readerRecord={readerRecord}
                />
              </div>
            </div>
          )}

          {/* Row 3: Mobile-First 3-Tab Segmented Control + Compact Top-3 Podium + Remaining 7 */}
          {effectiveActiveRound && (
            <div className="min-w-0">
              <div
                role="tablist"
                aria-label={challengeCopy.tabsLabel}
                className="mx-auto grid max-w-xl grid-cols-3 gap-1 rounded-2xl border border-border-soft bg-muted-surface/85 p-1.5 shadow-card"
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
                      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-1.5 py-2 text-center text-xs font-bold leading-tight transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:text-sm ${
                        isSelected
                          ? 'bg-primary text-background shadow-card'
                          : 'text-muted-ink hover:text-foreground'
                      }`}
                    >
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              <div
                role="tabpanel"
                id={`panel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                className="mt-5 sm:mt-6"
              >
                {activeTab === 'round' && (
                  <>
                    <LeaderboardPodium
                      mode="round"
                      entries={roundEntries}
                      labels={challengeCopy}
                    />
                    {roundTableEntries.length > 0 && (
                      <LeaderboardTable
                        mode="round"
                        entries={roundTableEntries}
                        totalPages={effectiveActiveRound.book.totalPages}
                        labels={challengeCopy}
                        currentUserUid={user?.uid ?? ''}
                      />
                    )}
                    {normalizedReaderOutsideTop10 && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-card border border-primary/45 bg-muted-surface px-4 py-3 shadow-card">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-pill bg-primary px-2.5 text-xs font-bold tabular-nums text-background">
                            #{currentUserRank}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-heading">
                              {normalizedReaderOutsideTop10.displayName}{' '}
                              <span className="ms-1 rounded-pill bg-card px-2 py-0.5 text-xs text-primary">
                                {challengeCopy.landingLeaderboard.youBadge}
                              </span>
                            </p>
                            <p className="text-xs tabular-nums text-muted-ink">
                              {normalizedReaderOutsideTop10.currentPage} / {effectiveBookPages}{' '}
                              {challengeCopy.pageUnit} · {normalizedReaderOutsideTop10.completedDays}/
                              {TOTAL_READING_DAYS} {challengeCopy.landingLeaderboard.medalsUnit}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold tabular-nums text-primary">
                          {normalizedReaderOutsideTop10.progressPercent}%
                        </span>
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'season' && (
                  <>
                    <LeaderboardPodium
                      mode="season"
                      entries={effectiveSeasonLeaderboard}
                      labels={challengeCopy}
                    />
                    {seasonTableEntries.length > 0 && (
                      <LeaderboardTable
                        mode="season"
                        entries={seasonTableEntries}
                        labels={challengeCopy}
                        currentUserUid={user?.uid ?? ''}
                      />
                    )}
                  </>
                )}

                {activeTab === 'archive' && (
                  <div className="space-y-5">
                    {effectivePastRounds.length === 0 ? (
                      <div className="rounded-card border border-border-soft bg-card p-8 text-center text-muted-ink shadow-card">
                        <p>{challengeCopy.noPastRounds}</p>
                      </div>
                    ) : (
                      <>
                        <div
                          aria-label={challengeCopy.selectPastRoundLabel}
                          className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                        >
                          {effectivePastRounds.map((round) => {
                            const isCurrent = selectedPastRound?.id === round.id
                            return (
                              <button
                                key={round.id}
                                type="button"
                                onClick={() => setSelectedArchiveId(round.id)}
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
                                  {challengeCopy.roundLabel} {round.roundNumber}
                                </span>
                                <span className="hidden sm:inline" aria-hidden="true">
                                  ·
                                </span>
                                <span className="w-full truncate sm:w-auto">{round.book.title}</span>
                              </button>
                            )
                          })}
                        </div>

                        {selectedPastRound && (
                          <div className="space-y-4">
                            <WeeklyBookCard round={selectedPastRound} labels={challengeCopy} compact />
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

          {/* Row 4: Interactive 7 Daily Medals & Reading Challenges Shelf */}
          <DailyMedalsShelf
            completedDays={localProgress.completedDays}
            categories={dayCategories}
            copy={challengeCopy.dailyChallenges}
            pageUnit={challengeCopy.pageUnit}
          />

          {/* Row 5: Season Milestone Badges Shelf */}
          <BadgesShelf shelf={challengeCopy.badgesShelf} />

          {/* Row 6: Scoring & participation rules */}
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
