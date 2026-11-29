/**
 * AuthButton
 *
 * Purpose:
 * Renders the compact Google Sign-In trigger for guests or an Arabic initials
 * user chip with Sign-Out control for signed-in readers and the Book Editor.
 *
 * Why it exists:
 * Shared by Navbar (desktop bar and mobile drawer) and ReadingPaceCard so
 * sign-in/sign-out affordances, loading skeletons, and inline Arabic error
 * alerts stay consistent across both Navy and Paper-White themes.
 *
 * Used by:
 * Navbar.jsx, ReadingPaceCard.jsx
 */
import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import challengeCopy from '../data/challenge.json'
import { getInitials } from '../lib/challengeStore'
import Icon from './icons'

function GoogleMark({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-1 2.3-2 3v2.5h3.3c1.9-1.8 3-4.4 3-7.4z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.3-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.8v2.6C4.5 19.7 8 22 12 22z"
        fill="currentColor"
        opacity="0.82"
      />
      <path
        d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.7H2.8C2.1 9 1.7 10.5 1.7 12s.4 3 1.1 4.3l3.4-2.6z"
        fill="currentColor"
        opacity="0.68"
      />
      <path
        d="M12 6c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17.1 3 14.8 2 12 2 8 2 4.5 4.3 2.8 7.7l3.4 2.6C7 7.8 9.3 6 12 6z"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  )
}

export default function AuthButton({
  compact = false,
  fullWidth = false,
  showError = true,
  onAction,
}) {
  const { user, loading, isEditor, authError, signInWithGoogle, signOutUser, clearAuthError } =
    useAuth()
  const [busy, setBusy] = useState(false)
  const copy = challengeCopy.auth

  const handleSignIn = async () => {
    setBusy(true)
    try {
      await signInWithGoogle()
      if (typeof onAction === 'function') onAction()
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    setBusy(true)
    try {
      await signOutUser()
      if (typeof onAction === 'function') onAction()
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block h-11 animate-pulse rounded-pill bg-muted-surface ${
          fullWidth ? 'w-full' : 'w-32'
        }`}
      />
    )
  }

  const displayName = user?.displayName?.trim() || copy.readerBadge
  const initials = getInitials(displayName)

  return (
    <div className={fullWidth ? 'w-full space-y-2' : 'relative inline-flex flex-col items-end'}>
      {user ? (
        <div
          className={`inline-flex min-h-11 items-center gap-2 rounded-pill border border-border-soft bg-card ps-1.5 pe-2 shadow-card ${
            fullWidth ? 'w-full justify-between' : ''
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-primary text-xs font-bold text-background"
            >
              {initials}
            </span>
            <div className="min-w-0 text-start">
              <p className="max-w-[9rem] truncate text-xs font-bold text-heading">{displayName}</p>
              {isEditor && (
                <span className="block truncate text-xs font-medium text-primary">
                  {copy.editorBadge}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="min-h-9 shrink-0 rounded-pill border border-border-soft bg-muted-surface px-3 py-1 text-xs font-bold text-foreground transition-colors hover:border-accent/60 hover:text-primary disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {copy.signOutButton}
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={handleSignIn}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-pill border border-border-soft bg-card px-4 py-2 text-xs font-bold text-foreground shadow-card transition-colors hover:border-accent/60 hover:text-primary disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
            fullWidth ? 'w-full text-sm' : compact ? '' : 'text-sm'
          }`}
        >
          <GoogleMark className="h-4 w-4 shrink-0" />
          <span>{busy ? copy.signingIn : copy.signInButton}</span>
        </button>
      )}

      {showError && authError && (
        <div
          role="alert"
          className={`flex items-start justify-between gap-2 rounded-card border border-border-soft bg-card px-3 py-2 text-start text-xs text-foreground shadow-card ${
            fullWidth ? 'w-full' : 'absolute end-0 top-full z-50 mt-2 w-72'
          }`}
        >
          <p className="leading-relaxed">{authError}</p>
          <button
            type="button"
            onClick={clearAuthError}
            aria-label={copy.dismissError}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-card text-muted-ink transition-colors hover:bg-muted-surface hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
