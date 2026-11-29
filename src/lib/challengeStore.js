/**
 * Reading Challenge domain helpers and Firestore operations.
 *
 * Purpose:
 * Owns display initials, weekly book validation, round IDs, public progress
 * normalization, leaderboard ordering, and the exact Firestore reads/writes
 * used by the live challenge.
 *
 * Why it exists:
 * Firestore rules enforce a strict schema with zero PII and no extraneous
 * keys. Keeping normalization and payload construction here makes that
 * contract testable without a live database and stops the reader form, the
 * editor panel, and the leaderboard from drifting apart.
 *
 * Used by:
 * src/context/AuthContext.jsx, the challenge UI,
 * tests/unit/challengeStore.test.js
 */
import { collection, doc, getDoc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { getFirebaseServices } from './firebase'

const FALLBACK_INITIAL = 'ق'
const FALLBACK_READER_NAME = 'قارئ أمدرمان'
const MAX_REFLECTION_LENGTH = 240
const MAX_DISPLAY_NAME_LENGTH = 60
const noop = () => {}

function toSafeInt(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function timestampToMs(value) {
  if (!value) return 0
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (value instanceof Date) return value.getTime()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  return 0
}

function safeDisplayName(value) {
  const trimmed = String(value ?? '').trim()
  return trimmed.length >= 2 ? trimmed.slice(0, MAX_DISPLAY_NAME_LENGTH) : FALLBACK_READER_NAME
}

function toPublicProgress(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  return {
    displayName: safeDisplayName(source.displayName),
    currentPage: Math.max(0, toSafeInt(source.currentPage, 0)),
    finished: Boolean(source.finished),
    reflection: String(source.reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: Boolean(source.hidden),
    updatedAtMs: timestampToMs(source.updatedAt),
  }
}

/** Builds 1-2 initials from a display name, or 'ق' when none is found. */
export function getInitials(displayName) {
  const words = String(displayName ?? '').trim().split(/\s+/).filter(Boolean)
  const initials = []
  for (const word of words) {
    const letter = Array.from(word).find((char) => /\p{L}/u.test(char))
    if (letter) initials.push(letter.toUpperCase())
    if (initials.length === 2) break
  }
  return initials.length > 0 ? initials.join('').slice(0, 2) : FALLBACK_INITIAL
}

/** Validates and normalizes the weekly book form. */
export function validateBookConfigInput({ bookTitle = '', bookAuthor = '', totalPages = 0 } = {}) {
  const errors = {}
  const normalizedTitle = String(bookTitle ?? '').trim()
  const normalizedAuthor = String(bookAuthor ?? '').trim()
  const parsedPages = Number(totalPages)

  if (normalizedTitle.length < 2 || normalizedTitle.length > 120) {
    errors.bookTitle = 'عنوان الكتاب يجب أن يكون بين حرفين و120 حرفاً.'
  }
  if (normalizedAuthor.length > 80) {
    errors.bookAuthor = 'اسم المؤلف يجب ألا يتجاوز 80 حرفاً.'
  }
  if (!Number.isInteger(parsedPages) || parsedPages < 10 || parsedPages > 2000) {
    errors.totalPages = 'عدد الصفحات يجب أن يكون رقماً صحيحاً بين 10 و2000.'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      bookTitle: normalizedTitle,
      bookAuthor: normalizedAuthor,
      totalPages: Number.isInteger(parsedPages) ? parsedPages : 0,
    },
  }
}

/** Builds a deterministic round ID: `YYYY-MM-DD-round-NN` (UTC date). */
export function buildRoundId(roundNumber, date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date()
  const parsedRound = Number(roundNumber)
  const safeRound = Number.isFinite(parsedRound) ? Math.max(1, Math.trunc(parsedRound)) : 1
  const year = safeDate.getUTCFullYear()
  const month = String(safeDate.getUTCMonth() + 1).padStart(2, '0')
  const day = String(safeDate.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}-round-${String(safeRound).padStart(2, '0')}`
}

/** Converts a raw progress document into a public, PII-free record. */
export function normalizeProgressRecord(raw, totalPages) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const safeTotalPages = Math.max(0, toSafeInt(totalPages, 0))
  const currentPage = clamp(toSafeInt(source.currentPage, 0), 0, safeTotalPages)
  const progressPercent = safeTotalPages > 0 ? Math.round((currentPage / safeTotalPages) * 100) : 0

  return {
    displayName: safeDisplayName(source.displayName),
    currentPage,
    totalPages: safeTotalPages,
    progressPercent,
    finished: safeTotalPages > 0 && currentPage >= safeTotalPages,
    reflection: String(source.reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: Boolean(source.hidden),
    updatedAtMs: timestampToMs(source.updatedAt),
  }
}

/**
 * Filters hidden entries and ranks the public leaderboard: pages descending,
 * earliest update first, then Arabic display name. Adds a 1-based `rank`.
 */
export function sortLiveLeaderboard(entries) {
  const visible = Array.isArray(entries) ? entries.filter((entry) => entry && entry.hidden !== true) : []

  return visible
    .slice()
    .sort((a, b) => {
      const pageDiff = toSafeInt(b.currentPage, 0) - toSafeInt(a.currentPage, 0)
      if (pageDiff !== 0) return pageDiff
      const timeDiff = toSafeInt(a.updatedAtMs, 0) - toSafeInt(b.updatedAtMs, 0)
      if (timeDiff !== 0) return timeDiff
      return String(a.displayName || '').localeCompare(String(b.displayName || ''), 'ar')
    })
    .map((entry, index) => ({ ...entry, rank: index + 1 }))
}

/** Subscribes to the singleton active book/round configuration. */
export function subscribeActiveBookConfig(onData, onError) {
  const services = getFirebaseServices()
  if (!services) return noop

  return onSnapshot(
    doc(services.db, 'challengeConfig', 'current'),
    (snapshot) => onData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null),
    typeof onError === 'function' ? onError : noop,
  )
}

/** Saves the active book config, starting a new round when requested. */
export async function saveActiveBookConfig({
  bookTitle,
  bookAuthor,
  totalPages,
  startNewRound = false,
  currentConfig = null,
  editorUid = '',
} = {}) {
  const validation = validateBookConfigInput({ bookTitle, bookAuthor, totalPages })
  if (!validation.valid) return { ok: false, errors: validation.errors }

  const services = getFirebaseServices()
  if (!services) return { ok: false, reason: 'firebase-unconfigured' }

  const existingRoundNumber = toSafeInt(currentConfig?.roundNumber, 0)
  const shouldStartNew = Boolean(startNewRound) || !currentConfig?.activeRoundId
  const roundNumber = shouldStartNew ? Math.max(1, existingRoundNumber + 1) : Math.max(1, existingRoundNumber)
  const activeRoundId = shouldStartNew ? buildRoundId(roundNumber) : String(currentConfig.activeRoundId)

  await setDoc(doc(services.db, 'challengeConfig', 'current'), {
    activeRoundId,
    roundNumber,
    bookTitle: validation.normalized.bookTitle,
    bookAuthor: validation.normalized.bookAuthor,
    totalPages: validation.normalized.totalPages,
    updatedAt: serverTimestamp(),
    updatedByUid: editorUid,
  })

  return { ok: true, activeRoundId, roundNumber }
}

/** Creates or refreshes the signed-in user's private profile document. */
export async function upsertPrivateUserProfile({ uid, email = '', displayName = '' } = {}) {
  const services = getFirebaseServices()
  if (!services || !uid) return null

  const profileRef = doc(services.db, 'userProfiles', uid)
  const snapshot = await getDoc(profileRef)
  const safeName = String(displayName ?? '').trim().slice(0, 80)

  if (snapshot.exists()) {
    await updateDoc(profileRef, { email, displayName: safeName, lastSeenAt: serverTimestamp() })
    return { created: false }
  }

  await setDoc(profileRef, {
    email,
    displayName: safeName,
    createdAt: serverTimestamp(),
    lastSeenAt: serverTimestamp(),
  })
  return { created: true }
}

/** Reads one reader's progress document for the active round. */
export async function fetchReaderProgress(roundId, uid) {
  const services = getFirebaseServices()
  if (!services || !roundId || !uid) return null
  const snapshot = await getDoc(doc(services.db, 'rounds', roundId, 'progress', uid))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

/** Writes the reader's public progress using the exact rules-allowed keys. */
export async function upsertReaderProgress({
  roundId,
  uid,
  displayName,
  currentPage,
  totalPages,
  reflection = '',
} = {}) {
  const services = getFirebaseServices()
  if (!services || !roundId || !uid) return null

  const safeTotalPages = clamp(toSafeInt(totalPages, 10), 10, 2000)
  const clampedPage = clamp(toSafeInt(currentPage, 0), 0, safeTotalPages)

  await setDoc(doc(services.db, 'rounds', roundId, 'progress', uid), {
    displayName: safeDisplayName(displayName),
    currentPage: clampedPage,
    finished: clampedPage >= safeTotalPages,
    reflection: String(reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: false,
    updatedAt: serverTimestamp(),
  })

  return { currentPage: clampedPage, finished: clampedPage >= safeTotalPages }
}

/** Subscribes to the public Top-N leaderboard for a round. */
export function subscribeTopReaders(roundId, maxCount, onData, onError) {
  const services = getFirebaseServices()
  if (!services || !roundId) return noop

  const safeLimit = clamp(toSafeInt(maxCount, 10), 1, 50)
  const progress = collection(services.db, 'rounds', roundId, 'progress')
  const topQuery = query(
    progress,
    where('hidden', '==', false),
    orderBy('currentPage', 'desc'),
    orderBy('updatedAt', 'asc'),
    limit(safeLimit),
  )

  return onSnapshot(
    topQuery,
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...toPublicProgress(item.data()) }))),
    typeof onError === 'function' ? onError : noop,
  )
}

/** Subscribes to up to 100 entries for the editor moderation panel. */
export function subscribeRoundModerationEntries(roundId, onData, onError) {
  const services = getFirebaseServices()
  if (!services || !roundId) return noop

  const progress = collection(services.db, 'rounds', roundId, 'progress')
  const moderationQuery = query(progress, orderBy('currentPage', 'desc'), limit(100))

  return onSnapshot(
    moderationQuery,
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...toPublicProgress(item.data()) }))),
    typeof onError === 'function' ? onError : noop,
  )
}

/** Toggles an entry's hidden flag; the only update the editor may make. */
export async function setReaderHiddenStatus(roundId, uid, hidden) {
  const services = getFirebaseServices()
  if (!services || !roundId || !uid) return null

  const safeHidden = Boolean(hidden)
  await updateDoc(doc(services.db, 'rounds', roundId, 'progress', uid), {
    hidden: safeHidden,
    updatedAt: serverTimestamp(),
  })

  return { hidden: safeHidden }
}
