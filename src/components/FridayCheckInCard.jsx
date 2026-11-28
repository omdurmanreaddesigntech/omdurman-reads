/**
 * FridayCheckInCard
 *
 * Purpose:
 * Renders the live Sudan-time (`Africa/Khartoum`, UTC+2) Friday Window banner
 * with a mechanical split-flap countdown (21st.dev FlipCountdown pattern),
 * and unlocks the interactive Check-In message builder on Fridays whenever an
 * active Round is published.
 *
 * Why it exists:
 * Enables weekly Reading Challenge participation in a 100% frontend-only SPA
 * while keeping strict L1 CSP (`form-action 'none'`, `connect-src 'self'`):
 * participants validate and preview their progress client-side, copy it in
 * one tap, or open WhatsApp cleanly for team verification.
 *
 * Used by:
 * ChallengePage.jsx
 */
import { useEffect, useId, useState } from 'react'
import { isWhatsappAvailable, siteConfig } from '../config/site'
import {
  buildCheckInMessage,
  buildWhatsAppShareUrl,
  getFridayWindowState,
  validateCheckInInput,
} from '../lib/fridayWindow'
import Icon from './icons'
import JoinButton from './JoinButton'

function padTwo(value) {
  return String(value).padStart(2, '0')
}

function SplitFlapCountdown({ countdown, units, caption }) {
  const cells = [
    { key: 'days', value: padTwo(countdown.days), label: units.days },
    { key: 'hours', value: padTwo(countdown.hours), label: units.hours },
    { key: 'minutes', value: padTwo(countdown.minutes), label: units.minutes },
    { key: 'seconds', value: padTwo(countdown.seconds), label: units.seconds },
  ]

  return (
    <div>
      <p className="text-xs font-bold text-muted-ink">{caption}</p>
      <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5" dir="ltr">
        {cells.map((cell) => (
          <div key={cell.key} className="flex flex-col items-center">
            <div className="flip-tile flex w-full items-center justify-center rounded-card border border-border-soft bg-muted-surface py-3.5 shadow-card">
              <span
                key={`${cell.key}-${cell.value}`}
                className="digit-tick block text-h2 font-bold leading-none tabular-nums text-heading"
              >
                {cell.value}
              </span>
            </div>
            <span className="mt-1.5 block text-xs font-bold text-muted-ink">{cell.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function FridayCheckInCard({ activeRound, labels }) {
  const { fridayWindow, checkIn } = labels
  const [windowState, setWindowState] = useState(() => getFridayWindowState())
  const [name, setName] = useState('')
  const [finished, setFinished] = useState(false)
  const [currentPage, setCurrentPage] = useState('')
  const [reflection, setReflection] = useState('')
  const [touched, setTouched] = useState(false)
  const [copyStatus, setCopyStatus] = useState('idle')

  const nameInputId = useId()
  const pageInputId = useId()
  const reflectionInputId = useId()
  const previewInputId = useId()

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWindowState(getFridayWindowState())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const totalPages = activeRound?.book?.totalPages ?? 0
  const validation = validateCheckInInput({ name, finished, currentPage, totalPages })
  const showErrors = touched && !validation.valid

  const formattedMessage =
    activeRound && validation.valid
      ? buildCheckInMessage({
          name,
          bookTitle: activeRound.book.title,
          roundNumber: activeRound.roundNumber,
          currentPage: validation.resolvedPage,
          totalPages,
          finished,
          reflection,
        })
      : ''

  const shareUrl = formattedMessage
    ? buildWhatsAppShareUrl(formattedMessage, siteConfig.challengeWhatsappPhone)
    : ''

  const handleStatusChange = (nextFinished) => {
    setFinished(nextFinished)
    setCopyStatus('idle')
    if (nextFinished && totalPages > 0) {
      setCurrentPage(String(totalPages))
    }
  }

  const handleCopy = async () => {
    setTouched(true)
    if (!validation.valid || !formattedMessage) return

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formattedMessage)
        setCopyStatus('copied')
      } else {
        setCopyStatus('fallback')
      }
    } catch {
      setCopyStatus('fallback')
    }
  }

  const canCheckIn = windowState.isOpen && Boolean(activeRound)

  return (
    <section
      aria-label={fridayWindow.heading}
      className="flex h-full flex-col justify-between rounded-card border border-border-soft bg-card p-6 shadow-card md:p-7"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-muted-surface text-primary">
              <Icon name="calendar" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-h3 font-bold text-heading">{fridayWindow.heading}</h2>
              <p className="text-xs text-muted-ink">{fridayWindow.timezoneNote}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-pill px-3 py-1 text-xs font-bold ${
              canCheckIn
                ? 'bg-primary text-background'
                : 'border border-border-soft bg-muted-surface text-foreground'
            }`}
          >
            {canCheckIn && (
              <span
                aria-hidden="true"
                className="live-dot inline-block h-2 w-2 rounded-pill bg-background"
              />
            )}
            {canCheckIn ? fridayWindow.openBadge : fridayWindow.closedBadge}
          </span>
        </div>

        <p className="mt-4 text-sm text-foreground/85">
          {!activeRound
            ? fridayWindow.upcomingRoundNote
            : windowState.isOpen
              ? fridayWindow.openSubtitle
              : fridayWindow.closedSubtitle}
        </p>

        <div className="mt-5">
          <SplitFlapCountdown
            countdown={windowState.countdown}
            units={fridayWindow.units}
            caption={
              windowState.isOpen ? fridayWindow.timeRemainingLabel : fridayWindow.countdownLabel
            }
          />
        </div>
      </div>

      {canCheckIn && (
        <form
          onSubmit={(event) => event.preventDefault()}
          noValidate
          className="mt-6 space-y-5 border-t border-border-soft pt-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={nameInputId} className="block text-sm font-bold text-foreground">
                {checkIn.nameLabel}
              </label>
              <input
                id={nameInputId}
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setCopyStatus('idle')
                }}
                placeholder={checkIn.namePlaceholder}
                aria-invalid={showErrors && Boolean(validation.errors.name)}
                aria-describedby={
                  showErrors && validation.errors.name ? `${nameInputId}-error` : undefined
                }
                className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
              {showErrors && validation.errors.name && (
                <p
                  id={`${nameInputId}-error`}
                  role="alert"
                  className="mt-1.5 text-xs font-bold text-primary"
                >
                  {checkIn.errors.invalidName}
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-bold text-foreground">
                {checkIn.statusLabel}
              </span>
              <div
                className="mt-2 grid grid-cols-2 gap-2"
                role="group"
                aria-label={checkIn.statusLabel}
              >
                <button
                  type="button"
                  aria-pressed={!finished}
                  onClick={() => handleStatusChange(false)}
                  className={`min-h-11 rounded-card border px-3 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    !finished
                      ? 'border-primary bg-primary text-background'
                      : 'border-border-soft bg-background text-foreground hover:border-accent/60'
                  }`}
                >
                  {checkIn.readingOption}
                </button>
                <button
                  type="button"
                  aria-pressed={finished}
                  onClick={() => handleStatusChange(true)}
                  className={`min-h-11 rounded-card border px-3 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    finished
                      ? 'border-primary bg-primary text-background'
                      : 'border-border-soft bg-background text-foreground hover:border-accent/60'
                  }`}
                >
                  {checkIn.finishedOption}
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={pageInputId} className="block text-sm font-bold text-foreground">
                {checkIn.pageLabel}
              </label>
              <input
                id={pageInputId}
                type="number"
                inputMode="numeric"
                min={1}
                max={totalPages}
                disabled={finished}
                value={finished ? String(totalPages) : currentPage}
                onChange={(event) => {
                  setCurrentPage(event.target.value)
                  setCopyStatus('idle')
                }}
                placeholder={`1 - ${totalPages}`}
                aria-invalid={showErrors && Boolean(validation.errors.page)}
                aria-describedby={`${pageInputId}-hint`}
                className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-ink/70 disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
              <p id={`${pageInputId}-hint`} className="mt-1.5 text-xs text-muted-ink">
                {checkIn.pageHintPrefix} {totalPages}
              </p>
              {showErrors && validation.errors.page && (
                <p role="alert" className="mt-1 text-xs font-bold text-primary">
                  {checkIn.errors.invalidPage}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={reflectionInputId}
                className="block text-sm font-bold text-foreground"
              >
                {checkIn.reflectionLabel}
              </label>
              <input
                id={reflectionInputId}
                type="text"
                maxLength={240}
                value={reflection}
                onChange={(event) => {
                  setReflection(event.target.value)
                  setCopyStatus('idle')
                }}
                placeholder={checkIn.reflectionPlaceholder}
                className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            </div>
          </div>

          {formattedMessage && (
            <div>
              <label htmlFor={previewInputId} className="block text-xs font-bold text-muted-ink">
                {checkIn.previewLabel}
              </label>
              <textarea
                id={previewInputId}
                readOnly
                rows={5}
                value={formattedMessage}
                className="mt-2 w-full rounded-card border border-border-soft bg-muted-surface p-3.5 text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button type="button" onClick={handleCopy} className="btn-primary w-full sm:w-auto">
              <Icon name={copyStatus === 'copied' ? 'check' : 'copy'} className="h-4 w-4" />
              {checkIn.copyButton}
            </button>

            {shareUrl ? (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full sm:w-auto"
              >
                {checkIn.shareWhatsAppButton}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setTouched(true)}
                className="btn-secondary w-full sm:w-auto"
              >
                {checkIn.shareWhatsAppButton}
              </button>
            )}

            {isWhatsappAvailable() && (
              <JoinButton
                label={checkIn.openCommunityButton}
                className="btn-secondary w-full sm:w-auto"
              />
            )}
          </div>

          {copyStatus === 'copied' && (
            <p
              role="status"
              className="rounded-card border border-accent/40 bg-muted-surface px-4 py-2.5 text-sm font-bold text-primary"
            >
              {checkIn.copiedMessage}
            </p>
          )}

          {copyStatus === 'fallback' && (
            <p
              role="status"
              className="rounded-card border border-border-soft bg-muted-surface px-4 py-2.5 text-sm text-foreground"
            >
              {checkIn.copyFallback}
            </p>
          )}
        </form>
      )}
    </section>
  )
}
