/**
 * ReadingPaceCard
 *
 * Purpose: Boxless 7-day Weekly Reading Plan (`السبت` -> `الجمعة`) with Weekly
 * Book Spotlight, circular SVG ring, swipeable iOS CooldownToast, CelebrationConfetti,
 * and live rank reporting (including ranks outside Top 10).
 * Reused In: ChallengePage.jsx
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { resolveUserPhotoUrl, upsertReaderProgress } from '../lib/challengeStore'
import { getFridayWindowState } from '../lib/fridayWindow'
import {
  buildPageCategories, calculateReadingPace, formatCooldownClock, getHonestyCooldownState,
  getMaxAllowedPageForNextStep, getStageEndPage, inferCompletedDaysFromPage,
  readSavedPace, resolveAnchoredProgress, TOTAL_READING_DAYS, writeSavedPace,
} from '../lib/readingPace'
import AuthButton from './AuthButton'
import CelebrationConfetti from './CelebrationConfetti'
import CooldownToast from './CooldownToast'
import Icon from './icons'
import WeeklyStageBoard from './WeeklyStageBoard'

const RING_RADIUS = 52
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const readNowMs = () => Date.now()

export default function ReadingPaceCard({
  activeRound,
  labels,
  windowState: externalWindowState,
  liveRoundId = '',
  userRank = null,
  readerRecord = null,
  onLocalProgressChange,
}) {
  const { user } = useAuth()
  const copy = labels.paceCalculator
  const syncCopy = labels.liveSync
  const dailyMedals = labels.dailyChallenges?.items ?? []

  const effectiveTotal = activeRound?.book?.totalPages ?? 170
  const officialBookTitle = activeRound?.book?.title?.trim() ?? ''
  const officialBookAuthor = activeRound?.book?.author?.trim() ?? ''
  const roundEntries = activeRound?.entries ?? []
  const readerCount = roundEntries.length
  const finishedCount = roundEntries.filter((entry) => entry.status === 'finished').length
  const effectiveRoundKey = liveRoundId || activeRound?.id || 'local'

  const [saved] = useState(() => readSavedPace())
  const isSameSavedRound = saved && (!saved.roundId || saved.roundId === effectiveRoundKey)

  const [localProgress, setLocalProgress] = useState(() => ({
    completedDays: isSameSavedRound ? saved.completedDays ?? 0 : 0,
    currentPage: isSameSavedRound ? Math.min(saved.currentPage ?? 0, effectiveTotal) : 0,
    lastProgressAtMs: isSameSavedRound ? saved.lastProgressAtMs ?? 0 : 0,
  }))

  const [pageInput, setPageInput] = useState('')
  const [inputError, setInputError] = useState('')
  const [syncState, setSyncState] = useState('idle')
  const [celebrationKey, setCelebrationKey] = useState(0)
  const [celebratedMedal, setCelebratedMedal] = useState(null)
  const [toastOpen, setToastOpen] = useState(false)
  const [nowMs, setNowMs] = useState(readNowMs)
  const [internalWindowState] = useState(() => getFridayWindowState())

  const autoSyncedUidRef = useRef('')
  const windowState = externalWindowState ?? internalWindowState

  const canCloudSync = Boolean(user && liveRoundId && activeRound?.book?.totalPages > 0)
  const useCloudRecord = canCloudSync && Boolean(readerRecord)

  const resolvedProgress = resolveAnchoredProgress({
    completedDays: useCloudRecord ? readerRecord.completedDays : localProgress.completedDays,
    currentPage: useCloudRecord ? readerRecord.currentPage : localProgress.currentPage,
    totalPages: effectiveTotal,
  })

  const effectiveCompletedDays = resolvedProgress.completedDays
  const effectiveCurrentPage = resolvedProgress.currentPage
  const effectiveLastProgressAtMs = useCloudRecord
    ? Math.max(readerRecord.lastProgressAtMs || 0, localProgress.lastProgressAtMs || 0)
    : localProgress.lastProgressAtMs

  const cooldown = getHonestyCooldownState({
    lastProgressAtMs: effectiveLastProgressAtMs,
    completedDays: effectiveCompletedDays,
    currentPage: effectiveCurrentPage,
    nowMs,
  })

  useEffect(() => {
    if (typeof onLocalProgressChange === 'function') {
      onLocalProgressChange({
        completedDays: effectiveCompletedDays,
        currentPage: effectiveCurrentPage,
        lastProgressAtMs: effectiveLastProgressAtMs,
      })
    }
  }, [effectiveCompletedDays, effectiveCurrentPage, effectiveLastProgressAtMs, onLocalProgressChange])

  useEffect(() => {
    writeSavedPace({
      roundId: effectiveRoundKey,
      bookTitle: officialBookTitle,
      totalPages: effectiveTotal,
      currentPage: effectiveCurrentPage,
      completedDays: effectiveCompletedDays,
      lastProgressAtMs: effectiveLastProgressAtMs,
    })
  }, [
    effectiveRoundKey,
    officialBookTitle,
    effectiveTotal,
    effectiveCurrentPage,
    effectiveCompletedDays,
    effectiveLastProgressAtMs,
  ])

  useEffect(() => {
    if (!cooldown.isLocked) return undefined
    const timer = window.setInterval(() => setNowMs(readNowMs()), 1000)
    return () => window.clearInterval(timer)
  }, [cooldown.isLocked])

  useEffect(() => {
    const hasCloudProgress = Boolean(readerRecord && (readerRecord.completedDays > 0 || readerRecord.currentPage > 0))
    if (!canCloudSync || !user?.uid || hasCloudProgress) return
    const syncKey = `${user.uid}:${liveRoundId}`
    if (autoSyncedUidRef.current === syncKey) return
    if (localProgress.completedDays <= 0 && localProgress.currentPage <= 0) return

    autoSyncedUidRef.current = syncKey
    const firstStageDays = Math.min(1, localProgress.completedDays)
    const firstStageCap = getStageEndPage(1, effectiveTotal)
    const firstStagePage = firstStageDays === 1 ? firstStageCap : Math.min(localProgress.currentPage, firstStageCap)

    upsertReaderProgress({
      roundId: liveRoundId,
      uid: user.uid,
      displayName: user.displayName || labels.auth.readerBadge,
      photoURL: resolveUserPhotoUrl(user),
      currentPage: firstStagePage,
      completedDays: firstStageDays,
      totalPages: effectiveTotal,
      previousRecord: readerRecord,
    })
      .then(() => setSyncState('saved'))
      .catch(() => {})
  }, [canCloudSync, user, readerRecord, liveRoundId, localProgress.completedDays, localProgress.currentPage, effectiveTotal, labels.auth.readerBadge])

  const pace = calculateReadingPace({
    currentPage: effectiveCurrentPage,
    totalPages: effectiveTotal,
    msUntilFriday: windowState.msUntilChange,
    isFridayOpen: windowState.isOpen,
  })
  const categories = buildPageCategories(
    pace.safeTotalPages,
    pace.safeCurrentPage,
    effectiveCompletedDays,
  )
  const maxAllowedPage = getMaxAllowedPageForNextStep(effectiveCompletedDays, pace.safeTotalPages)
  const strokeOffset = RING_CIRCUMFERENCE - (pace.progressPercent / 100) * RING_CIRCUMFERENCE

  const commitProgressAdvance = useCallback(
    async ({ nextDays, nextPage, earnedMedalTitle, timestampNow }) => {
      setInputError('')
      setNowMs(timestampNow)
      setLocalProgress({
        completedDays: nextDays,
        currentPage: nextPage,
        lastProgressAtMs: timestampNow,
      })
      setCelebrationKey((prev) => prev + 1)
      setPageInput('')
      setCelebratedMedal({ title: earnedMedalTitle || '' })
      if (nextDays < TOTAL_READING_DAYS) {
        setToastOpen(true)
      }

      if (!canCloudSync) return

      setSyncState('saving')
      try {
        await upsertReaderProgress({
          roundId: liveRoundId,
          uid: user.uid,
          displayName: user.displayName || labels.auth.readerBadge,
          photoURL: resolveUserPhotoUrl(user),
          currentPage: nextPage,
          completedDays: nextDays,
          totalPages: pace.safeTotalPages,
          reflection: readerRecord?.reflection ?? '',
          previousRecord: readerRecord,
        })
        setSyncState('saved')
      } catch {
        setSyncState('error')
        if (readerRecord) {
          setLocalProgress({
            completedDays: readerRecord.completedDays ?? 0,
            currentPage: readerRecord.currentPage ?? 0,
            lastProgressAtMs: readerRecord.lastProgressAtMs ?? 0,
          })
        }
      }
    },
    [canCloudSync, labels.auth.readerBadge, liveRoundId, pace.safeTotalPages, readerRecord, user],
  )

  // Derive live rank (or estimated rank for guests) so the celebration banner
  // ALWAYS shows the reader's real rank — even when outside Top 10 (e.g. #20).
  const estimatedRank =
    !userRank && (effectiveCompletedDays > 0 || effectiveCurrentPage > 0)
      ? roundEntries.filter(
          (entry) =>
            (entry.completedDays ?? 0) > effectiveCompletedDays ||
            ((entry.completedDays ?? 0) === effectiveCompletedDays &&
              (entry.currentPage ?? 0) > effectiveCurrentPage),
        ).length + 1
      : null

  const activeRank = userRank ?? estimatedRank

  const celebrationNotice = (() => {
    if (!celebratedMedal) return ''
    if (!celebratedMedal.title) {
      return activeRank
        ? `${copy.celebrationPageOnly} (${copy.liveRankLabel}: #${activeRank})`
        : copy.celebrationPageOnly
    }
    const prefix = `${copy.celebrationBannerPrefix} «${celebratedMedal.title}»`
    if (canCloudSync) {
      if (userRank && userRank > 10) {
        return `${prefix} - ${copy.celebrationTop10Prefix} #${userRank} ${copy.celebrationOutsideTop10Suffix}`
      }
      if (userRank) {
        return `${prefix} - ${copy.celebrationTop10Prefix} #${userRank} ${copy.celebrationTop10Suffix}`
      }
      return `${prefix} - ${copy.celebrationSavedSuffix}`
    }
    if (estimatedRank) {
      return `${prefix} (${copy.celebrationLocalRankHint}: #${estimatedRank}) - ${copy.celebrationLocalSuffix}`
    }
    return `${prefix} - ${copy.celebrationLocalSuffix}`
  })()

  const handleDayClick = (category) => {
    if (syncState === 'saving' || cooldown.isLocked) return
    if (category.dayNumber !== effectiveCompletedDays + 1) return
    commitProgressAdvance({
      nextDays: category.dayNumber,
      nextPage: category.endPage,
      earnedMedalTitle: dailyMedals[category.index]?.title ?? '',
      timestampNow: readNowMs(),
    })
  }

  const handlePageSubmit = (event) => {
    event.preventDefault()
    if (syncState === 'saving' || cooldown.isLocked || pace.isComplete) return

    const parsed = Number.parseInt(pageInput.trim(), 10)
    if (!Number.isInteger(parsed) || parsed <= effectiveCurrentPage || parsed < 1) {
      setInputError(copy.quickPageInvalid)
      return
    }
    if (parsed > maxAllowedPage) {
      setInputError(`${copy.quickPageHonestyExceed} ${maxAllowedPage} ${labels.pageUnit}).`)
      return
    }

    const inferredDays = inferCompletedDaysFromPage(parsed, pace.safeTotalPages)
    const nextDays = Math.min(effectiveCompletedDays + 1, Math.max(effectiveCompletedDays, inferredDays))
    commitProgressAdvance({
      nextDays,
      nextPage: parsed,
      earnedMedalTitle: nextDays > effectiveCompletedDays ? dailyMedals[nextDays - 1]?.title ?? '' : '',
      timestampNow: readNowMs(),
    })
  }

  return (
    <>
      <CelebrationConfetti triggerKey={celebrationKey} />
      <CooldownToast
        open={toastOpen && cooldown.isLocked}
        label={copy.cooldownSimplePrefix}
        timerText={formatCooldownClock(cooldown.countdown)}
        dismissLabel={copy.dismissNotification}
        onDismiss={() => setToastOpen(false)}
      />

      <section aria-label={copy.heading}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-h3 font-bold text-heading">{copy.heading}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-border-soft bg-card px-3.5 py-1.5 text-xs font-bold tabular-nums text-primary shadow-card">
              <Icon name="medal" className="h-4 w-4 shrink-0" />
              <span>
                {effectiveCompletedDays} / {TOTAL_READING_DAYS} {copy.medalsEarnedLabel}
              </span>
            </span>

            {activeRank && (
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-primary px-3.5 py-1.5 text-xs font-bold tabular-nums text-background">
                <Icon name="trophy" className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {copy.liveRankLabel}: #{activeRank}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
          {/* Weekly Book Spotlight (Book Name, Author, Pages, Readers & Finished) + Circular Ring */}
          <div className="flex flex-col items-center justify-center text-center lg:col-span-4 lg:mt-8">
            <div
              data-testid="weekly-book-spotlight"
              className="mb-5 w-full rounded-card bg-panel-deep p-5 text-start text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-on-panel-deep/80">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="book" className="h-3.5 w-3.5" />
                  {copy.bookBadge}
                </span>
                {activeRound?.roundNumber && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Icon name="calendar" className="h-3.5 w-3.5" />
                    {labels.roundLabel} {activeRound.roundNumber}
                  </span>
                )}
              </div>

              <h3
                className="mt-3 text-h3 font-bold text-on-panel-deep"
                title={officialBookTitle || copy.bookPendingTitle}
              >
                {officialBookTitle || copy.bookPendingTitle}
              </h3>

              <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-on-panel-deep/85">
                {officialBookAuthor && (
                  <div className="flex items-center gap-1">
                    <dt className="text-on-panel-deep/70">{labels.authorLabel}:</dt>
                    <dd className="font-bold">{officialBookAuthor}</dd>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <dt className="text-on-panel-deep/70">{labels.pagesLabel}:</dt>
                  <dd className="font-bold tabular-nums">
                    {pace.safeTotalPages} {labels.pageUnit}
                  </dd>
                </div>
              </dl>

              {readerCount > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t border-on-panel-deep/15 pt-3 text-xs font-bold tabular-nums text-on-panel-deep/90">
                  <span>
                    {readerCount} {labels.readerUnit ?? labels.tableHeaders.participant}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {finishedCount} {labels.statusLabels.finished}
                  </span>
                </div>
              )}
            </div>

            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="64" cy="64" r={RING_RADIUS} fill="none" strokeWidth="10" className="stroke-muted-surface" />
                <circle
                  cx="64"
                  cy="64"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeOffset}
                  className="stroke-primary transition-[stroke-dashoffset] duration-300 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-h2 font-bold tabular-nums text-heading">{pace.progressPercent}%</span>
                <span className="text-xs font-medium tabular-nums text-muted-ink">
                  {pace.safeCurrentPage} / {pace.safeTotalPages}
                </span>
              </div>
            </div>

            {pace.isComplete && (
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-primary px-3 py-1 text-xs font-bold text-background">
                <Icon name="trophy" className="h-3.5 w-3.5" />
                {copy.completeBadge}
              </span>
            )}
          </div>

          {/* 7 Daily Stages + Cooldown + Quick Page Input + Metric Tiles + Cloud Status */}
          <div className="space-y-5 lg:col-span-8">
            <WeeklyStageBoard
              categories={categories}
              dailyMedals={dailyMedals}
              effectiveCompletedDays={effectiveCompletedDays}
              effectiveCurrentPage={effectiveCurrentPage}
              maxAllowedPage={maxAllowedPage}
              isComplete={pace.isComplete}
              cooldown={cooldown}
              syncState={syncState}
              celebrationNotice={celebrationNotice}
              pageInput={pageInput}
              inputError={inputError}
              onPageInputChange={(val) => {
                setPageInput(val)
                if (inputError) setInputError('')
              }}
              onDayClick={handleDayClick}
              onLockedTap={() => setToastOpen(true)}
              onPageSubmit={handlePageSubmit}
              copy={copy}
              syncCopy={syncCopy}
              pageUnit={labels.pageUnit}
            />

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-card border border-border-soft bg-card p-3.5 text-center shadow-card">
                <dt className="text-xs font-medium text-muted-ink">{copy.dailyGoalLabel}</dt>
                <dd className="mt-1 text-h3 font-bold tabular-nums text-heading">
                  {pace.pagesPerDay}
                  <span className="ms-1 text-xs font-medium text-muted-ink">{copy.dailyUnit}</span>
                </dd>
              </div>
              <div className="rounded-card border border-border-soft bg-card p-3.5 text-center shadow-card">
                <dt className="text-xs font-medium text-muted-ink">{copy.remainingLabel}</dt>
                <dd className="mt-1 text-h3 font-bold tabular-nums text-heading">
                  {pace.remainingPages}
                  <span className="ms-1 text-xs font-medium text-muted-ink">{labels.pageUnit}</span>
                </dd>
              </div>
              <div className="hidden rounded-card border border-border-soft bg-card p-3.5 text-center shadow-card sm:block">
                <dt className="text-xs font-medium text-muted-ink">{copy.daysLeftLabel}</dt>
                <dd className="mt-1 text-h3 font-bold tabular-nums text-heading">
                  {windowState.isOpen ? (
                    <span className="text-sm font-bold text-primary">{copy.todayLabel}</span>
                  ) : (
                    <>
                      {pace.daysLeft}
                      <span className="ms-1 text-xs font-medium text-muted-ink">{copy.dayUnit}</span>
                    </>
                  )}
                </dd>
              </div>
            </dl>

            {canCloudSync ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                {syncState === 'saved' && (
                  <span role="status" className="inline-flex items-center gap-1.5 font-bold text-primary">
                    <Icon name="check" className="h-4 w-4" />
                    {syncCopy.syncedBadge}
                  </span>
                )}
                {syncState === 'error' && (
                  <p role="alert" className="font-bold text-foreground">
                    {syncCopy.syncError}
                  </p>
                )}
                <p className="text-muted-ink">{copy.localNote}</p>
              </div>
            ) : !user ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-soft bg-card p-3.5 shadow-card">
                <p className="text-xs leading-relaxed text-muted-ink">{syncCopy.signInPrompt}</p>
                <AuthButton compact showError={false} />
              </div>
            ) : (
              <p className="text-xs text-muted-ink">{copy.localNote}</p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
