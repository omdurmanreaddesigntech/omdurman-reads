/**
 * ReadingPaceCard
 *
 * Purpose:
 * Interactive on-device reading pace calculator with an animated SVG progress
 * ring showing how many pages per day a visitor needs to read before Friday
 * (`Africa/Khartoum`, UTC+2).
 *
 * Why it exists:
 * Gives visitors an immediate, tactile reason to interact and return to
 * `/challenge` even before official round results are published. Progress
 * persists only in localStorage on the visitor's device and is clearly
 * labeled as personal helper state, never mixed with the verified Leaderboard.
 *
 * Used by:
 * ChallengePage.jsx
 */
import { useEffect, useId, useState } from 'react'
import { getFridayWindowState } from '../lib/fridayWindow'
import {
  calculateReadingPace,
  readSavedPace,
  writeSavedPace,
} from '../lib/readingPace'
import Icon from './icons'
import SpotlightCard from './SpotlightCard'

const BOOK_PAGE_PRESETS = [120, 180, 250, 350]
const RING_RADIUS = 52
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export default function ReadingPaceCard({ activeRound, labels }) {
  const copy = labels.paceCalculator
  const lockedPages = activeRound?.book?.totalPages ?? 0
  const [saved] = useState(() => readSavedPace())
  const [totalPages, setTotalPages] = useState(
    () => (lockedPages > 0 ? lockedPages : saved?.totalPages ?? 180),
  )
  const [currentPage, setCurrentPage] = useState(() => {
    const initialTotal = lockedPages > 0 ? lockedPages : saved?.totalPages ?? 180
    return Math.min(saved?.currentPage ?? 0, initialTotal)
  })
  const [windowState] = useState(() => getFridayWindowState())

  const pagesInputId = useId()
  const sliderId = useId()

  useEffect(() => {
    writeSavedPace({
      bookTitle: activeRound?.book?.title ?? '',
      totalPages,
      currentPage,
    })
  }, [activeRound?.book?.title, totalPages, currentPage])

  const effectiveTotal = lockedPages > 0 ? lockedPages : totalPages
  const pace = calculateReadingPace({
    currentPage,
    totalPages: effectiveTotal,
    msUntilFriday: windowState.msUntilChange,
    isFridayOpen: windowState.isOpen,
  })

  const strokeOffset =
    RING_CIRCUMFERENCE - (pace.progressPercent / 100) * RING_CIRCUMFERENCE

  const handleTotalChange = (nextTotal) => {
    const clamped = Math.max(10, Math.min(2000, Number.parseInt(nextTotal, 10) || 10))
    setTotalPages(clamped)
    setCurrentPage((prev) => Math.min(prev, clamped))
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
            onClick={() => setCurrentPage(0)}
            className="min-h-11 rounded-pill border border-border-soft bg-muted-surface px-4 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-accent/60 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copy.resetButton}
          </button>
        )}
      </div>

      <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
        {/* Animated SVG Circular Progress Ring */}
        <div className="flex flex-col items-center justify-center lg:col-span-4">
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

        {/* Interactive Controls + Live Daily Goal Stats */}
        <div className="space-y-5 lg:col-span-8">
          {lockedPages === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label={copy.presetLabel}>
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

              <div className="flex items-center gap-2">
                <label htmlFor={pagesInputId} className="text-xs font-bold text-muted-ink">
                  {copy.bookPagesLabel}:
                </label>
                <input
                  id={pagesInputId}
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={2000}
                  value={totalPages}
                  onChange={(event) => handleTotalChange(event.target.value)}
                  className="w-24 min-h-9 rounded-card border border-border-soft bg-background px-3 py-1 text-center text-sm font-bold tabular-nums text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                />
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
              onChange={(event) => setCurrentPage(Number.parseInt(event.target.value, 10) || 0)}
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

          <p className="text-xs text-muted-ink">{copy.localNote}</p>
        </div>
      </div>
    </SpotlightCard>
  )
}
