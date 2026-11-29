/**
 * ReadingPaceCard
 *
 * Purpose:
 * Interactive reading pace calculator with a Weekly Book identity block above
 * an animated SVG progress ring, 4 interactive reading-quarter categories, a
 * page slider, live daily targets until Friday (`Africa/Khartoum`, UTC+2), and
 * optional Google-authenticated cloud sync to the live Top-10 leaderboard.
 *
 * Why it exists:
 * Gives visitors an immediate, tactile reason to plan their weekly reading on
 * `/challenge` as guests (persisted in localStorage) while letting signed-in
 * Google readers publish and update their progress on the public leaderboard.
 *
 * Used by:
 * ChallengePage.jsx
 */
import { useEffect, useId, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { fetchReaderProgress, upsertReaderProgress } from '../lib/challengeStore'
import { getFridayWindowState } from '../lib/fridayWindow'
import {
  buildPageCategories,
  calculateReadingPace,
  readSavedPace,
  writeSavedPace,
} from '../lib/readingPace'
import AuthButton from './AuthButton'
import Icon from './icons'
import SpotlightCard from './SpotlightCard'

const BOOK_PAGE_PRESETS = [120, 180, 250, 350]
const RING_RADIUS = 52
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export default function ReadingPaceCard({
  activeRound,
  labels,
  windowState: externalWindowState,
  liveRoundId = '',
}) {
  const { user } = useAuth()
  const copy = labels.paceCalculator
  const syncCopy = labels.liveSync
  const lockedPages = activeRound?.book?.totalPages ?? 0
  const officialBookTitle = activeRound?.book?.title?.trim() ?? ''
  const officialBookAuthor = activeRound?.book?.author?.trim() ?? ''

  const [saved] = useState(() => readSavedPace())
  const [customBookTitle, setCustomBookTitle] = useState(() => saved?.bookTitle ?? '')
  const [totalPages, setTotalPages] = useState(
    () => (lockedPages > 0 ? lockedPages : saved?.totalPages ?? 180),
  )
  const [currentPage, setCurrentPage] = useState(() => {
    const initialTotal = lockedPages > 0 ? lockedPages : saved?.totalPages ?? 180
    return Math.min(saved?.currentPage ?? 0, initialTotal)
  })
  const [internalWindowState] = useState(() => getFridayWindowState())
  const [syncState, setSyncState] = useState('idle')
  const windowState = externalWindowState ?? internalWindowState

  const bookTitleInputId = useId()
  const pagesInputId = useId()
  const sliderId = useId()

  useEffect(() => {
    writeSavedPace({
      bookTitle: officialBookTitle || customBookTitle.trim(),
      totalPages: lockedPages > 0 ? lockedPages : totalPages,
      currentPage,
    })
  }, [officialBookTitle, customBookTitle, lockedPages, totalPages, currentPage])

  useEffect(() => {
    if (!user?.uid || !liveRoundId || lockedPages <= 0) return undefined
    let active = true

    fetchReaderProgress(liveRoundId, user.uid)
      .then((record) => {
        if (!active || !record) return
        const restored = Math.max(0, Math.min(lockedPages, Number(record.currentPage) || 0))
        setCurrentPage(restored)
        setSyncState('saved')
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [user?.uid, liveRoundId, lockedPages])

  const effectiveTotal = lockedPages > 0 ? lockedPages : totalPages
  const pace = calculateReadingPace({
    currentPage,
    totalPages: effectiveTotal,
    msUntilFriday: windowState.msUntilChange,
    isFridayOpen: windowState.isOpen,
  })
  const categories = buildPageCategories(pace.safeTotalPages, pace.safeCurrentPage)

  const strokeOffset =
    RING_CIRCUMFERENCE - (pace.progressPercent / 100) * RING_CIRCUMFERENCE

  const trimmedCustomTitle = customBookTitle.trim()
  const displayBookBadge = officialBookTitle
    ? copy.bookBadge
    : trimmedCustomTitle
      ? copy.customBookBadge
      : copy.bookBadge
  const displayBookTitle = officialBookTitle || trimmedCustomTitle || copy.bookPendingTitle
  const canCloudSync = Boolean(user && liveRoundId && lockedPages > 0)

  const updateCurrentPage = (nextPage) => {
    setCurrentPage(nextPage)
    if (syncState !== 'idle') setSyncState('idle')
  }

  const handleTotalChange = (nextTotal) => {
    const clamped = Math.max(10, Math.min(2000, Number.parseInt(nextTotal, 10) || 10))
    setTotalPages(clamped)
    setCurrentPage((prev) => Math.min(prev, clamped))
  }

  const handleCloudSave = async () => {
    if (!canCloudSync) return
    setSyncState('saving')
    try {
      await upsertReaderProgress({
        roundId: liveRoundId,
        uid: user.uid,
        displayName: user.displayName || labels.auth.readerBadge,
        currentPage: pace.safeCurrentPage,
        totalPages: pace.safeTotalPages,
      })
      setSyncState('saved')
    } catch {
      setSyncState('error')
    }
  }

  return (
    <SpotlightCard
      as="section"
      aria-label={copy.heading}
      className="rounded-card border border-border-soft bg-card p-6 shadow-card md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-h3 font-bold text-heading">{copy.heading}</h2>
          <p className="mt-1.5 text-sm text-muted-ink">{copy.subtitle}</p>
        </div>
        {pace.safeCurrentPage > 0 && (
          <button
            type="button"
            onClick={() => updateCurrentPage(0)}
            className="min-h-11 rounded-pill border border-border-soft bg-muted-surface px-4 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-accent/60 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copy.resetButton}
          </button>
        )}
      </div>

      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        {/* Weekly Book Identity + Animated SVG Circular Progress Ring */}
        <div className="flex flex-col items-center justify-center text-center lg:col-span-4">
          <div className="mb-5 w-full max-w-xs rounded-card border border-border-soft bg-muted-surface/70 px-4 py-3 text-center">
            <span className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-primary">
              <Icon name="book" className="h-3.5 w-3.5" />
              {displayBookBadge}
            </span>
            <p className="mt-1 truncate text-base font-bold text-heading" title={displayBookTitle}>
              {displayBookTitle}
            </p>
            {officialBookAuthor && (
              <p className="mt-0.5 truncate text-xs text-muted-ink">{officialBookAuthor}</p>
            )}
          </div>

          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="10"
                className="stroke-muted-surface"
              />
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
              <span className="text-h2 font-bold tabular-nums text-heading">
                {pace.progressPercent}%
              </span>
              <span className="text-xs font-medium text-muted-ink">
                {pace.safeCurrentPage} / {pace.safeTotalPages}
              </span>
            </div>
          </div>

          {pace.isComplete && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-primary px-3 py-1 text-xs font-bold text-background">
              <Icon name="check" className="h-3.5 w-3.5" />
              {copy.completeBadge}
            </span>
          )}
        </div>

        {/* Interactive Controls + 4 Page Categories + Live Daily Goal Stats */}
        <div className="space-y-5 lg:col-span-8">
          {lockedPages === 0 && (
            <div className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={bookTitleInputId}
                    className="block text-xs font-bold text-muted-ink"
                  >
                    {copy.bookTitleLabel}
                  </label>
                  <input
                    id={bookTitleInputId}
                    type="text"
                    maxLength={80}
                    value={customBookTitle}
                    onChange={(event) => setCustomBookTitle(event.target.value)}
                    placeholder={copy.bookTitlePlaceholder}
                    className="mt-1.5 w-full min-h-11 rounded-card border border-border-soft bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
                  <label htmlFor={pagesInputId} className="text-xs font-bold text-muted-ink">
                    {copy.bookPagesLabel}
                  </label>
                  <input
                    id={pagesInputId}
                    type="number"
                    inputMode="numeric"
                    min={10}
                    max={2000}
                    value={totalPages}
                    onChange={(event) => handleTotalChange(event.target.value)}
                    className="w-28 min-h-11 rounded-card border border-border-soft bg-background px-3 py-2 text-center text-sm font-bold tabular-nums text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                </div>
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={copy.presetLabel}
              >
                <span className="text-xs font-bold text-muted-ink">{copy.presetLabel}:</span>
                {BOOK_PAGE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={totalPages === preset}
                    onClick={() => handleTotalChange(preset)}
                    className={`min-h-9 rounded-pill px-3 py-1 text-xs font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      totalPages === preset
                        ? 'bg-primary text-background'
                        : 'border border-border-soft bg-muted-surface text-foreground hover:border-accent/60'
                    }`}
                  >
                    {preset} {labels.pageUnit}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4 Reading Quarters / Book Page Categories */}
          {categories.length > 0 && (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-foreground">{copy.categoriesHeading}</span>
                <span className="text-xs text-muted-ink">{copy.categoriesHint}</span>
              </div>

              <div
                role="group"
                aria-label={copy.categoriesHeading}
                className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {categories.map((category) => {
                  const categoryLabel =
                    copy.categoryLabels?.[category.index] ?? `${category.targetPercent}%`
                  const isCompleted = category.status === 'completed'
                  const isCurrent = category.status === 'current'

                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={isCompleted}
                      onClick={() => updateCurrentPage(category.endPage)}
                      className={`flex min-h-11 flex-col items-start justify-between rounded-card border p-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        isCompleted
                          ? 'border-primary bg-primary text-background shadow-card'
                          : isCurrent
                            ? 'border-primary bg-muted-surface text-heading ring-1 ring-primary/40'
                            : 'border-border-soft bg-muted-surface/60 text-foreground hover:border-accent/60'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span className="text-xs font-bold">{categoryLabel}</span>
                        {isCompleted ? (
                          <Icon name="check" className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              isCurrent ? 'text-primary' : 'text-muted-ink'
                            }`}
                          >
                            {category.targetPercent}%
                          </span>
                        )}
                      </div>

                      <span
                        className={`mt-1.5 text-xs tabular-nums ${
                          isCompleted
                            ? 'text-background/90'
                            : isCurrent
                              ? 'font-bold text-foreground'
                              : 'text-muted-ink'
                        }`}
                      >
                        {category.startPage} - {category.endPage} {labels.pageUnit}
                      </span>

                      {isCurrent && (
                        <span className="mt-1 text-xs font-bold text-primary">
                          {copy.categoryStatusCurrent}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Page Slider */}
          <div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <label htmlFor={sliderId} className="font-bold text-foreground">
                {copy.currentPageLabel}
              </label>
              <span className="font-bold tabular-nums text-primary">
                {labels.pageUnit} {pace.safeCurrentPage} {labels.ofLabel} {pace.safeTotalPages}
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={pace.safeTotalPages}
              value={pace.safeCurrentPage}
              onChange={(event) => updateCurrentPage(Number.parseInt(event.target.value, 10) || 0)}
              className="mt-3 h-2.5 w-full cursor-pointer accent-primary"
            />
          </div>

          {/* 3 Live Metric Tiles */}
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-card border border-border-soft bg-muted-surface p-3.5 text-center">
              <dt className="text-xs font-medium text-muted-ink">{copy.dailyGoalLabel}</dt>
              <dd className="mt-1 text-h3 font-bold tabular-nums text-heading">
                {pace.pagesPerDay}
                <span className="ms-1 text-xs font-medium text-muted-ink">{copy.dailyUnit}</span>
              </dd>
            </div>
            <div className="rounded-card border border-border-soft bg-muted-surface p-3.5 text-center">
              <dt className="text-xs font-medium text-muted-ink">{copy.remainingLabel}</dt>
              <dd className="mt-1 text-h3 font-bold tabular-nums text-heading">
                {pace.remainingPages}
                <span className="ms-1 text-xs font-medium text-muted-ink">{labels.pageUnit}</span>
              </dd>
            </div>
            <div className="rounded-card border border-border-soft bg-muted-surface p-3.5 text-center">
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

          {/* Cloud Leaderboard Sync Bar (signed-in) or Google Sign-In invite (guest) */}
          {canCloudSync ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-soft bg-muted-surface/70 p-3.5">
              <button
                type="button"
                disabled={syncState === 'saving'}
                onClick={handleCloudSave}
                className="btn-primary w-full text-sm sm:w-auto"
              >
                {syncState === 'saving' ? syncCopy.saving : syncCopy.saveButton}
              </button>

              {syncState === 'saved' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary"
                >
                  <Icon name="check" className="h-4 w-4" />
                  {syncCopy.syncedBadge}
                </span>
              )}

              {syncState === 'error' && (
                <p role="alert" className="text-xs font-bold text-foreground">
                  {syncCopy.syncError}
                </p>
              )}
            </div>
          ) : !user ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-soft bg-muted-surface/60 p-3.5">
              <p className="text-xs leading-relaxed text-muted-ink">{syncCopy.signInPrompt}</p>
              <AuthButton compact showError={false} />
            </div>
          ) : null}

          <p className="text-xs text-muted-ink">{copy.localNote}</p>
        </div>
      </div>
    </SpotlightCard>
  )
}
