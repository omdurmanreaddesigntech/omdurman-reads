/**
 * ReaderAvatar
 *
 * Purpose:
 * Renders a circular reader/user profile avatar using their Google Auth profile
 * photo (`photoURL` from `*.googleusercontent.com` with `referrerPolicy="no-referrer"`)
 * and gracefully falls back to 1-2 Arabic/Latin initials if absent or on load error.
 *
 * Reused In:
 * AuthButton.jsx, LandingLeaderboard.jsx, LeaderboardPodium.jsx,
 * LeaderboardTable.jsx, BookEditorPanel.jsx
 *
 * Key Props:
 * `name` (string), `photoURL` (string), `className` (string)
 */
import { useState } from 'react'
import { getInitials } from '../lib/challengeStore'
import { sanitizeGooglePhotoUrl } from '../lib/googleAvatar'

export default function ReaderAvatar({ name = '', photoURL = '', className = '' }) {
  const safeUrl = sanitizeGooglePhotoUrl(photoURL)
  const [failedUrl, setFailedUrl] = useState('')
  const showImage = Boolean(safeUrl && failedUrl !== safeUrl)

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill font-bold ${className}`}
    >
      {showImage ? (
        <img
          src={safeUrl}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(safeUrl)}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  )
}
