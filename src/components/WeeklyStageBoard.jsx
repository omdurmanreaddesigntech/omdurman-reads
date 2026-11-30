/**
 * WeeklyStageBoard
 *
 * Purpose:
 * Renders the celebratory medal banner, 7 balanced daily stage buttons
 * (`السبت` -> `الجمعة`), and honesty-guarded quick page-number form.
 * Tapping a cooldown-locked stage invokes `onLockedTap` to slide down the
 * iOS-style top CooldownToast notification cleanly.
 *
 * Reused In:
 * ReadingPaceCard.jsx
 */
import { useId } from 'react'
import { formatCooldownClock } from '../lib/readingPace'
import Icon from './icons'

export default function WeeklyStageBoard({
  categories,
  dailyMedals,
  effectiveCompletedDays,
  effectiveCurrentPage,
  maxAllowedPage,
  isComplete,
  cooldown,
  syncState,
  celebrationNotice,
  pageInput,
  inputError,
  onPageInputChange,
  onDayClick,
  onLockedTap,
  onPageSubmit,
  copy,
  syncCopy,
  pageUnit,
}) {
  const pageInputId = useId()

  return (
    <>
      {/* Celebration Toast Banner */}
      {celebrationNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-card border border-primary/35 bg-panel-deep px-4 py-3 text-xs font-bold text-on-panel-deep shadow-card"
        >
          <Icon name="spark" className="h-4 w-4 shrink-0" />
          <span>{celebrationNotice}</span>
        </div>
      )}

      {/* 7 Weekly Reading Categories (Saturday -> Friday) */}
      {categories.length > 0 && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-bold text-foreground">{copy.categoriesHeading}</span>
            <span className="text-xs text-muted-ink">{copy.categoriesHint}</span>
          </div>

          <div
            role="group"
            aria-label={copy.categoriesHeading}
            className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
          >
            {categories.map((category) => {
              const stageLabel =
                copy.categoryLabels?.[category.index] ?? `${copy.dayPrefix} ${category.dayNumber}`
              const medalTitle = dailyMedals[category.index]?.title ?? ''
              const isCompleted = category.status === 'completed'
              const isNextStep = category.dayNumber === effectiveCompletedDays + 1
              const isClickable = isNextStep && !cooldown.isLocked && syncState !== 'saving'
              const isCooldownLocked = isNextStep && cooldown.isLocked

              return (
                <button
                  key={category.id}
                  type="button"
                  disabled={!isClickable && !isCooldownLocked}
                  aria-disabled={isCooldownLocked ? 'true' : undefined}
                  aria-pressed={isCompleted}
                  onClick={() => {
                    if (isCooldownLocked) {
                      onLockedTap?.()
                      return
                    }
                    onDayClick(category)
                  }}
                  className={`flex min-h-24 flex-col items-start justify-between rounded-card border p-3 text-start shadow-card transition-[translate,border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isCompleted
                      ? 'border-primary bg-primary text-background'
                      : isClickable
                        ? 'cursor-pointer border-primary bg-card text-heading ring-1 ring-primary/40 hover:-translate-y-0.5 hover:bg-muted-surface'
                        : isCooldownLocked
                          ? 'cursor-pointer border-border-soft bg-card/85 text-muted-ink'
                          : 'cursor-not-allowed border-border-soft bg-card/70 text-muted-ink opacity-80'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="text-xs font-bold tabular-nums">
                      {stageLabel} · {category.targetPercent}%
                    </span>
                    {isCompleted ? (
                      <Icon name="check" className="h-4 w-4 shrink-0" />
                    ) : isClickable ? (
                      <Icon name="spark" className="h-3.5 w-3.5 shrink-0 text-primary" />
                    ) : (
                      <Icon name="lock" className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </div>

                  {medalTitle && (
                    <span
                      className={`mt-1 line-clamp-1 text-xs font-medium ${
                        isCompleted
                          ? 'text-background/90'
                          : isClickable
                            ? 'text-primary'
                            : 'text-muted-ink'
                      }`}
                    >
                      {medalTitle}
                    </span>
                  )}

                  <span
                    className={`mt-1.5 text-xs tabular-nums ${
                      isCompleted
                        ? 'font-bold text-background/90'
                        : isClickable
                          ? 'font-bold text-foreground'
                          : 'text-muted-ink'
                    }`}
                  >
                    {category.startPage} - {category.endPage} {pageUnit}
                  </span>

                  <span
                    className={`mt-1 text-xs font-bold ${
                      isCompleted
                        ? 'text-background/85'
                        : isClickable
                          ? 'text-primary'
                          : 'text-muted-ink'
                    }`}
                  >
                    {isCompleted
                      ? copy.categoryStatusDone
                      : isClickable
                        ? copy.categoryStatusCurrent
                        : isCooldownLocked
                          ? `${copy.cooldownUnlocksIn} ${formatCooldownClock(cooldown.countdown)}`
                          : copy.categoryStatusUpcoming}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Honesty-Guarded Quick Page Number Input */}
      {!isComplete && (
        <form
          onSubmit={onPageSubmit}
          noValidate
          className="rounded-card border border-border-soft bg-card p-4 shadow-card"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={pageInputId} className="text-xs font-bold text-foreground">
              {copy.quickPageLabel}
            </label>
            <span className="text-xs tabular-nums text-muted-ink">
              {copy.quickPageHintPrefix} {maxAllowedPage} {pageUnit}
            </span>
          </div>

          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              id={pageInputId}
              type="number"
              inputMode="numeric"
              min={Math.max(1, effectiveCurrentPage + 1)}
              max={maxAllowedPage}
              disabled={cooldown.isLocked || syncState === 'saving'}
              value={pageInput}
              onChange={(event) => onPageInputChange(event.target.value)}
              placeholder={`${copy.quickPagePlaceholder} ${maxAllowedPage}`}
              aria-invalid={Boolean(inputError)}
              className="min-h-11 flex-1 rounded-card border border-border-soft bg-background px-4 py-2 text-sm font-bold tabular-nums text-foreground placeholder:text-muted-ink/70 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <button
              type="submit"
              disabled={syncState === 'saving'}
              aria-disabled={cooldown.isLocked ? 'true' : undefined}
              onClick={(event) => {
                if (cooldown.isLocked) {
                  event.preventDefault()
                  onLockedTap?.()
                }
              }}
              className={`btn-primary w-full text-sm sm:w-auto ${
                cooldown.isLocked ? 'opacity-75' : 'disabled:opacity-60'
              }`}
            >
              {cooldown.isLocked ? (
                <>
                  <Icon name="lock" className="h-4 w-4 shrink-0" />
                  <span dir="ltr" className="tabular-nums">
                    {formatCooldownClock(cooldown.countdown)}
                  </span>
                </>
              ) : syncState === 'saving' ? (
                syncCopy.saving
              ) : (
                copy.quickPageButton
              )}
            </button>
          </div>

          {inputError && (
            <p role="alert" className="mt-2 text-xs font-bold text-primary">
              {inputError}
            </p>
          )}
        </form>
      )}
    </>
  )
}
