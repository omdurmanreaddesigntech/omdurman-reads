/**
 * Google Auth avatar URL sanitization, extraction, and Firestore sync.
 *
 * Purpose: Extracts the signed-in user's Google profile photo from Firebase Auth
 * (`user.photoURL` or `providerData`), restricts URLs strictly to HTTPS Google
 * avatar hosts (`*.googleusercontent.com`, `*.ggpht.com`) matching
 * `firestore.rules` and `public/_headers`, persists the verified Book Editor's
 * public avatar to `challengeConfig/ownerAvatar`, and keeps signed-in readers'
 * active leaderboard avatars synced without tripping the 4-hour cooldown.
 *
 * Reused In: challengeStore.js, AuthContext.jsx, AuthButton.jsx,
 * ReaderAvatar.jsx, LandingLeaderboard.jsx, ChallengePage.jsx,
 * ReadingPaceCard.jsx, FridayCheckInCard.jsx
 */
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { getFirebaseServices } from './firebase'
import { inferCompletedDaysFromPage, TOTAL_READING_DAYS } from './readingPace'

const GOOGLE_PHOTO_URL_RE =
  /^https:\/\/([a-zA-Z0-9-]+\.)+(googleusercontent\.com|ggpht\.com)\/[^\s]{1,460}$/
const FALLBACK_READER_NAME = 'قارئ أمدرمان'
const noop = () => {}

/** Allows only verified Google Auth avatar URLs (`*.googleusercontent.com`, `*.ggpht.com`). */
export function sanitizeGooglePhotoUrl(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed || trimmed.length > 512) return ''
  return GOOGLE_PHOTO_URL_RE.test(trimmed) ? trimmed : ''
}

/** Extracts a verified Google profile photo URL from a Firebase Auth user object. */
export function resolveUserPhotoUrl(user) {
  if (!user || typeof user !== 'object') return ''
  const direct = sanitizeGooglePhotoUrl(user.photoURL)
  if (direct) return direct

  if (Array.isArray(user.providerData)) {
    for (const provider of user.providerData) {
      const candidate = sanitizeGooglePhotoUrl(provider?.photoURL)
      if (candidate) return candidate
    }
  }
  return ''
}

/** Subscribes in real time to the verified owner's public Google avatar URL. */
export function subscribeOwnerAvatar(onData, onError) {
  const services = getFirebaseServices()
  if (!services) return noop

  return onSnapshot(
    doc(services.db, 'challengeConfig', 'ownerAvatar'),
    (snapshot) => {
      const url = snapshot.exists() ? sanitizeGooglePhotoUrl(snapshot.data()?.photoURL) : ''
      onData(url)
    },
    typeof onError === 'function' ? onError : noop,
  )
}

/** Persists the verified Book Editor's Google avatar so all visitors see it on the leaderboard. */
export async function saveOwnerAvatar(photoURL) {
  const cleanUrl = sanitizeGooglePhotoUrl(photoURL)
  const services = getFirebaseServices()
  if (!services || !cleanUrl) return null

  const avatarRef = doc(services.db, 'challengeConfig', 'ownerAvatar')
  const existing = await getDoc(avatarRef)
  if (existing.exists() && sanitizeGooglePhotoUrl(existing.data()?.photoURL) === cleanUrl) {
    return { skipped: true, photoURL: cleanUrl }
  }

  await setDoc(avatarRef, {
    photoURL: cleanUrl,
    updatedAt: serverTimestamp(),
  })
  return { skipped: false, photoURL: cleanUrl }
}

/**
 * Syncs a signed-in reader's Google profile photo onto the active round's
 * public leaderboard (`rounds/{activeRoundId}/progress/{uid}`):
 * - Existing entry: updates `photoURL` with a strictly non-advancing write
 *   (preserves completedDays, currentPage, and lastProgressAt so the 4h
 *   cooldown is unaffected).
 * - New signed-up reader (`autoRegister === true`): creates an initial 0-page
 *   public entry (`lastProgressAt: null`, so Phase 1 stays unlocked immediately)
 *   so other users see their name and Google photo on the leaderboard right away.
 */
export async function syncReaderProfileToActiveRound({
  uid,
  displayName = '',
  photoURL = '',
  autoRegister = false,
} = {}) {
  const cleanPhotoURL = sanitizeGooglePhotoUrl(photoURL)
  const services = getFirebaseServices()
  if (!services || !uid) return null
  if (!cleanPhotoURL && !autoRegister) return null

  const configSnap = await getDoc(doc(services.db, 'challengeConfig', 'current'))
  if (!configSnap.exists()) return null

  const config = configSnap.data()
  const activeRoundId = String(config?.activeRoundId ?? '').trim()
  const parsedPages = Number(config?.totalPages)
  if (!activeRoundId || !Number.isInteger(parsedPages) || parsedPages < 10 || parsedPages > 2000) {
    return null
  }

  const progressRef = doc(services.db, 'rounds', activeRoundId, 'progress', uid)
  const progressSnap = await getDoc(progressRef)

  const fallbackName = String(displayName ?? '').trim()
  const safeFallbackName =
    fallbackName.length >= 2 ? fallbackName.slice(0, 60) : FALLBACK_READER_NAME

  if (!progressSnap.exists()) {
    if (!autoRegister) return null

    await setDoc(progressRef, {
      displayName: safeFallbackName,
      photoURL: cleanPhotoURL,
      currentPage: 0,
      completedDays: 0,
      finished: false,
      reflection: '',
      hidden: false,
      lastProgressAt: null,
      updatedAt: serverTimestamp(),
    })

    return { created: true, roundId: activeRoundId, photoURL: cleanPhotoURL }
  }

  if (!cleanPhotoURL) return null

  const existing = progressSnap.data()
  if (existing?.hidden === true) return null
  if (sanitizeGooglePhotoUrl(existing?.photoURL) === cleanPhotoURL) {
    return { skipped: true }
  }

  const oldPage =
    Number.isInteger(existing?.currentPage) && existing.currentPage >= 0 ? existing.currentPage : 0
  const effectiveOldPage = Math.min(oldPage, parsedPages)
  const oldDays =
    Number.isInteger(existing?.completedDays) &&
    existing.completedDays >= 0 &&
    existing.completedDays <= TOTAL_READING_DAYS
      ? existing.completedDays
      : inferCompletedDaysFromPage(oldPage, parsedPages)

  const hasLastProgress = 'lastProgressAt' in existing
  const preservedLastProgressAt = hasLastProgress
    ? existing.lastProgressAt
    : oldDays > 0 || oldPage > 0
      ? existing.updatedAt ?? null
      : null

  if ((oldDays > 0 || effectiveOldPage > 0) && !preservedLastProgressAt) {
    return null
  }

  const existingName = String(existing?.displayName ?? '').trim()
  const safeName = existingName.length >= 2 ? existingName.slice(0, 60) : safeFallbackName

  await setDoc(progressRef, {
    displayName: safeName,
    photoURL: cleanPhotoURL,
    currentPage: effectiveOldPage,
    completedDays: oldDays,
    finished: oldDays >= TOTAL_READING_DAYS || effectiveOldPage >= parsedPages,
    reflection: String(existing?.reflection ?? '').trim().slice(0, 240),
    hidden: false,
    lastProgressAt: preservedLastProgressAt,
    updatedAt: serverTimestamp(),
  })

  return { synced: true, roundId: activeRoundId, photoURL: cleanPhotoURL }
}

/** Creates or refreshes the signed-in user's private profile document (with Google photoURL). */
export async function upsertPrivateUserProfile({
  uid,
  email = '',
  displayName = '',
  photoURL = '',
} = {}) {
  const services = getFirebaseServices()
  if (!services || !uid) return null

  const profileRef = doc(services.db, 'userProfiles', uid)
  const snapshot = await getDoc(profileRef)
  const safeName = String(displayName ?? '').trim().slice(0, 80)
  const safePhotoURL = sanitizeGooglePhotoUrl(photoURL)

  if (snapshot.exists()) {
    await updateDoc(profileRef, {
      email,
      displayName: safeName,
      photoURL: safePhotoURL,
      lastSeenAt: serverTimestamp(),
    })
    return { created: false }
  }

  await setDoc(profileRef, {
    email,
    displayName: safeName,
    photoURL: safePhotoURL,
    createdAt: serverTimestamp(),
    lastSeenAt: serverTimestamp(),
  })
  return { created: true }
}
