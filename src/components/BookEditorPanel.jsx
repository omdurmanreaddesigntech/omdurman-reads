/**
 * BookEditorPanel
 *
 * Purpose:
 * Restricted editor panel rendered on `/challenge` exclusively for the single
 * authorized Social Media Office email to update the active Weekly Book
 * (title, optional author, total pages), start a new Weekly Round, and
 * moderate (hide/restore) reader entries in the live leaderboard.
 *
 * Why it exists:
 * Lets the initiative's Social Media Office rotate the Weekly Book and keep
 * the public Top-10 leaderboard clean without touching code or deploying,
 * while Cloud Firestore Security Rules enforce the single-email authorization
 * strictly server-side.
 *
 * Used by:
 * ChallengePage.jsx
 */
import { useEffect, useId, useState } from 'react'
import { useAuth } from '../context/useAuth'
import challengeCopy from '../data/challenge.json'
import {
  getInitials,
  saveActiveBookConfig,
  setReaderHiddenStatus,
  subscribeRoundModerationEntries,
  validateBookConfigInput,
} from '../lib/challengeStore'
import Icon from './icons'

function BookEditorForm({ bookConfig, user, copy, pageUnit }) {
  const [bookTitle, setBookTitle] = useState(() => bookConfig?.bookTitle ?? '')
  const [bookAuthor, setBookAuthor] = useState(() => bookConfig?.bookAuthor ?? '')
  const [totalPages, setTotalPages] = useState(() =>
    bookConfig?.totalPages ? String(bookConfig.totalPages) : '180',
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [savingMode, setSavingMode] = useState(null)
  const [confirmNewRound, setConfirmNewRound] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const titleId = useId()
  const authorId = useId()
  const pagesId = useId()

  const handleSave = async (startNewRound) => {
    setStatusMessage('')
    setErrorMessage('')

    const parsedPages = Number.parseInt(totalPages, 10)
    const validation = validateBookConfigInput({
      bookTitle,
      bookAuthor,
      totalPages: parsedPages,
    })

    if (!validation.valid) {
      setFieldErrors(validation.errors)
      return
    }

    setFieldErrors({})
    setSavingMode(startNewRound ? 'new-round' : 'update')

    try {
      const result = await saveActiveBookConfig({
        bookTitle: validation.normalized.bookTitle,
        bookAuthor: validation.normalized.bookAuthor,
        totalPages: validation.normalized.totalPages,
        startNewRound,
        currentConfig: bookConfig,
        editorUid: user.uid,
      })

      if (!result.ok) {
        if (result.errors) {
          setFieldErrors(result.errors)
        } else {
          setErrorMessage(copy.saveError)
        }
        return
      }

      setConfirmNewRound(false)
      setStatusMessage(startNewRound ? copy.newRoundMessage : copy.savedMessage)
    } catch {
      setErrorMessage(copy.saveError)
    } finally {
      setSavingMode(null)
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        handleSave(false)
      }}
      noValidate
      className="mt-5 space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor={titleId} className="block text-sm font-bold text-foreground">
            {copy.bookTitleLabel}
          </label>
          <input
            id={titleId}
            type="text"
            maxLength={120}
            value={bookTitle}
            onChange={(event) => {
              setBookTitle(event.target.value)
              setStatusMessage('')
            }}
            placeholder={copy.bookTitlePlaceholder}
            aria-invalid={Boolean(fieldErrors.bookTitle)}
            className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          {fieldErrors.bookTitle && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-primary">
              {fieldErrors.bookTitle}
            </p>
          )}
        </div>

        <div className="md:col-span-4">
          <label htmlFor={authorId} className="block text-sm font-bold text-foreground">
            {copy.bookAuthorLabel}
          </label>
          <input
            id={authorId}
            type="text"
            maxLength={80}
            value={bookAuthor}
            onChange={(event) => {
              setBookAuthor(event.target.value)
              setStatusMessage('')
            }}
            placeholder={copy.bookAuthorPlaceholder}
            aria-invalid={Boolean(fieldErrors.bookAuthor)}
            className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          {fieldErrors.bookAuthor && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-primary">
              {fieldErrors.bookAuthor}
            </p>
          )}
        </div>

        <div className="md:col-span-3">
          <label htmlFor={pagesId} className="block text-sm font-bold text-foreground">
            {copy.totalPagesLabel}
          </label>
          <input
            id={pagesId}
            type="number"
            inputMode="numeric"
            min={10}
            max={2000}
            value={totalPages}
            onChange={(event) => {
              setTotalPages(event.target.value)
              setStatusMessage('')
            }}
            aria-invalid={Boolean(fieldErrors.totalPages)}
            className="mt-2 w-full min-h-11 rounded-card border border-border-soft bg-background px-4 py-2.5 text-center text-sm font-bold tabular-nums text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          {fieldErrors.totalPages && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-primary">
              {fieldErrors.totalPages}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="submit"
          disabled={Boolean(savingMode)}
          className="btn-primary w-full sm:w-auto"
        >
          {savingMode === 'update' ? copy.saving : copy.saveButton}
        </button>

        {!confirmNewRound ? (
          <button
            type="button"
            disabled={Boolean(savingMode)}
            onClick={() => {
              setStatusMessage('')
              setErrorMessage('')
              setConfirmNewRound(true)
            }}
            className="btn-secondary w-full sm:w-auto"
          >
            {copy.startRoundButton}
          </button>
        ) : null}
      </div>

      {confirmNewRound && (
        <div
          role="region"
          aria-label={copy.startRoundButton}
          className="flex flex-col gap-3 rounded-card border border-primary/40 bg-muted-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs font-bold leading-relaxed text-foreground">
            {copy.confirmNewRoundPrompt}
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(savingMode)}
              onClick={() => handleSave(true)}
              className="min-h-11 rounded-pill bg-primary px-4 py-2 text-xs font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {savingMode === 'new-round' ? copy.saving : copy.confirmNewRoundButton}
            </button>
            <button
              type="button"
              disabled={Boolean(savingMode)}
              onClick={() => setConfirmNewRound(false)}
              className="min-h-11 rounded-pill border border-border-soft bg-card px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copy.cancelNewRoundButton}
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <p
          role="status"
          className="rounded-card border border-accent/40 bg-muted-surface px-4 py-2.5 text-sm font-bold text-primary"
        >
          {statusMessage} ({bookTitle.trim()} - {totalPages} {pageUnit})
        </p>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-card border border-border-soft bg-muted-surface px-4 py-2.5 text-sm font-bold text-foreground"
        >
          {errorMessage}
        </p>
      )}
    </form>
  )
}

export default function BookEditorPanel({ bookConfig }) {
  const { user, isEditor } = useAuth()
  const [entries, setEntries] = useState([])
  const [busyUid, setBusyUid] = useState('')
  const [moderationError, setModerationError] = useState('')

  const copy = challengeCopy.bookEditor
  const activeRoundId = bookConfig?.activeRoundId ?? ''
  const totalPages = bookConfig?.totalPages ?? 0

  useEffect(() => {
    if (!isEditor || !activeRoundId) return undefined

    return subscribeRoundModerationEntries(
      activeRoundId,
      (nextEntries) => setEntries(nextEntries),
      () => setModerationError(copy.moderationError),
    )
  }, [isEditor, activeRoundId, copy.moderationError])

  if (!isEditor || !user) return null

  const formKey = `${activeRoundId || 'new'}-${bookConfig?.bookTitle ?? ''}-${bookConfig?.bookAuthor ?? ''}-${totalPages}`

  const handleToggleHidden = async (entry) => {
    setModerationError('')
    setBusyUid(entry.id)
    try {
      await setReaderHiddenStatus(activeRoundId, entry.id, !entry.hidden)
    } catch {
      setModerationError(copy.moderationError)
    } finally {
      setBusyUid('')
    }
  }

  return (
    <section
      aria-label={copy.heading}
      className="rounded-card border border-primary/40 bg-card p-6 shadow-card md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-muted-surface text-primary">
            <Icon name="pen" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-h3 font-bold text-heading">{copy.heading}</h2>
            <p className="text-xs text-muted-ink">{copy.subtitle}</p>
          </div>
        </div>

        {bookConfig?.roundNumber && (
          <span className="rounded-pill border border-border-soft bg-muted-surface px-3 py-1 text-xs font-bold tabular-nums text-primary">
            {challengeCopy.roundLabel} {bookConfig.roundNumber}
          </span>
        )}
      </div>

      <BookEditorForm
        key={formKey}
        bookConfig={bookConfig}
        user={user}
        copy={copy}
        pageUnit={challengeCopy.pageUnit}
      />

      {activeRoundId && (
        <div className="mt-8 border-t border-border-soft pt-6">
          <h3 className="text-sm font-bold text-heading">{copy.moderationHeading}</h3>

          {moderationError && (
            <p
              role="alert"
              className="mt-3 rounded-card border border-border-soft bg-muted-surface px-4 py-2 text-xs font-bold text-foreground"
            >
              {moderationError}
            </p>
          )}

          {entries.length === 0 ? (
            <p className="mt-3 text-xs text-muted-ink">{copy.noEntries}</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-soft bg-muted-surface/60 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-card text-xs font-bold text-primary"
                    >
                      {getInitials(entry.displayName)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-foreground">
                          {entry.displayName}
                        </span>
                        {entry.hidden && (
                          <span className="rounded-pill border border-border-soft bg-background px-2 py-0.5 text-xs font-bold text-muted-ink">
                            {copy.hiddenBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs tabular-nums text-muted-ink">
                        {entry.currentPage} / {totalPages} {challengeCopy.pageUnit}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyUid === entry.id}
                    onClick={() => handleToggleHidden(entry)}
                    className="min-h-11 rounded-pill border border-border-soft bg-card px-4 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-accent/60 hover:text-primary disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {entry.hidden ? copy.restoreButton : copy.hideButton}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
