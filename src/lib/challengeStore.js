/**
 * Reading Challenge domain helpers and Firestore operations.
 *
 * Purpose: Owns initials, weekly book & week-number validation, round IDs,
 * 7-day anchored progress normalization, live+mock leaderboard merging, and
 * the exact Firestore reads/writes locked in sync with `firestore.rules`.
 *
 * Reused In: AuthContext.jsx, LandingLeaderboard.jsx, ChallengePage.jsx,
 * ReadingPaceCard.jsx, BookEditorPanel.jsx, FridayCheckInCard.jsx
 */
import {
  collection, doc, getCountFromServer, getDoc, limit, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore'
import { getFirebaseServices } from './firebase'
import {
  getStageEndPage, inferCompletedDaysFromPage, resolveAnchoredProgress, TOTAL_READING_DAYS,
} from './readingPace'

const FALLBACK_INITIAL = 'ق'
const FALLBACK_READER_NAME = 'قارئ أمدرمان'
const MAX_REFLECTION_LENGTH = 240
const MAX_DISPLAY_NAME_LENGTH = 60
const MAX_LEADERBOARD_FETCH = 50
const GOOGLE_PHOTO_URL_RE = /^https:\/\/[a-zA-Z0-9-]+\.googleusercontent\.com\/[^\s]{1,460}$/
const noop = () => {}

/** Allows only verified Google Auth avatar URLs (`*.googleusercontent.com`). */
export function sanitizeGooglePhotoUrl(value) {
  const trimmed = String(value ?? '').trim()
  if (!trimmed || trimmed.length > 512) return ''
  return GOOGLE_PHOTO_URL_RE.test(trimmed) ? trimmed : ''
}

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
  const updatedAtMs = timestampToMs(source.updatedAt)
  const lastProgressAtMs =
    'lastProgressAt' in source
      ? timestampToMs(source.lastProgressAt)
      : toSafeInt(source.currentPage, 0) > 0
        ? updatedAtMs
        : 0
  return {
    displayName: safeDisplayName(source.displayName),
    photoURL: sanitizeGooglePhotoUrl(source.photoURL),
    currentPage: Math.max(0, toSafeInt(source.currentPage, 0)),
    completedDays:
      'completedDays' in source && Number.isFinite(Number(source.completedDays))
        ? clamp(toSafeInt(source.completedDays, 0), 0, TOTAL_READING_DAYS)
        : null,
    finished: Boolean(source.finished),
    reflection: String(source.reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: Boolean(source.hidden),
    lastProgressAt: source.lastProgressAt ?? null,
    lastProgressAtMs,
    updatedAt: source.updatedAt ?? null,
    updatedAtMs,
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

/** Validates and normalizes the weekly book & optional week-number editor form. */
export function validateBookConfigInput({
  bookTitle = '',
  bookAuthor = '',
  totalPages = 0,
  roundNumber,
} = {}) {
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

  let normalizedRoundNumber
  if (roundNumber !== undefined && roundNumber !== null && String(roundNumber).trim() !== '') {
    const parsedRound = Number(roundNumber)
    if (!Number.isInteger(parsedRound) || parsedRound < 1 || parsedRound > 1000) {
      errors.roundNumber = 'رقم الأسبوع يجب أن يكون رقماً صحيحاً بين 1 و1000.'
    } else {
      normalizedRoundNumber = parsedRound
    }
  }

  const normalized = {
    bookTitle: normalizedTitle,
    bookAuthor: normalizedAuthor,
    totalPages: Number.isInteger(parsedPages) ? parsedPages : 0,
  }
  if (normalizedRoundNumber !== undefined) {
    normalized.roundNumber = normalizedRoundNumber
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized,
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

/**
 * Converts a raw progress document into a public, PII-free record anchored to
 * `completedDays` so editing the Weekly Book's pages preserves user stages.
 */
export function normalizeProgressRecord(raw, totalPages) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const safeTotalPages = Math.max(0, toSafeInt(totalPages, 0))
  const explicitDays =
    'completedDays' in source &&
    source.completedDays !== null &&
    source.completedDays !== undefined &&
    Number.isFinite(Number(source.completedDays))
      ? clamp(toSafeInt(source.completedDays, 0), 0, TOTAL_READING_DAYS)
      : null

  const resolved = resolveAnchoredProgress({
    completedDays: explicitDays,
    currentPage: toSafeInt(source.currentPage, 0),
    totalPages: safeTotalPages,
  })

  const updatedAtMs = timestampToMs(source.updatedAt ?? source.updatedAtMs)
  const lastProgressAtMs =
    'lastProgressAt' in source
      ? timestampToMs(source.lastProgressAt)
      : typeof source.lastProgressAtMs === 'number'
        ? source.lastProgressAtMs
        : resolved.completedDays > 0 || resolved.currentPage > 0
          ? updatedAtMs
          : 0

  return {
    displayName: safeDisplayName(source.displayName),
    photoURL: sanitizeGooglePhotoUrl(source.photoURL),
    currentPage: resolved.currentPage,
    completedDays: resolved.completedDays,
    totalPages: safeTotalPages,
    progressPercent: resolved.progressPercent,
    finished: resolved.finished,
    reflection: String(source.reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: Boolean(source.hidden),
    lastProgressAtMs,
    updatedAtMs,
  }
}

/**
 * Filters hidden entries and ranks the public leaderboard:
 * completed days desc -> progress percent desc -> pages desc -> real readers
 * before mock fillers on ties -> earliest update first -> Arabic name.
 * Adds a 1-based `rank`.
 */
export function sortLiveLeaderboard(entries) {
  const visible = Array.isArray(entries)
    ? entries.filter((entry) => entry && entry.hidden !== true)
    : []

  return visible
    .slice()
    .sort((a, b) => {
      const aDays = Number.isFinite(Number(a.completedDays))
        ? toSafeInt(a.completedDays, 0)
        : 0
      const bDays = Number.isFinite(Number(b.completedDays))
        ? toSafeInt(b.completedDays, 0)
        : 0
      if (bDays !== aDays) return bDays - aDays

      const pageDiff = toSafeInt(b.currentPage, 0) - toSafeInt(a.currentPage, 0)
      if (pageDiff !== 0) return pageDiff

      const mockDiff = Number(Boolean(a.isMock)) - Number(Boolean(b.isMock))
      if (mockDiff !== 0) return mockDiff

      const timeDiff = toSafeInt(a.updatedAtMs, 0) - toSafeInt(b.updatedAtMs, 0)
      if (timeDiff !== 0) return timeDiff

      return String(a.displayName || '').localeCompare(String(b.displayName || ''), 'ar')
    })
    .map((entry, index) => ({ ...entry, rank: index + 1 }))
}

/**
 * Dynamically merges live Firestore readers with scaled mock fillers so real
 * signed-in readers rank immediately in real time and naturally displace mock
 * entries until `maxCount` real readers fill the board.
 */
export function mergeLiveAndMockLeaderboard(liveEntries = [], mockEntries = [], maxCount = 10) {
  const safeLimit = clamp(toSafeInt(maxCount, 10), 1, 50)
  const rankedLive = sortLiveLeaderboard(
    (Array.isArray(liveEntries) ? liveEntries : []).map((entry) => ({
      ...entry,
      isMock: false,
    })),
  )

  if (rankedLive.length >= safeLimit || !Array.isArray(mockEntries) || mockEntries.length === 0) {
    return rankedLive.slice(0, safeLimit)
  }

  const liveIds = new Set(rankedLive.map((entry) => entry.id))
  const remainingSlots = safeLimit - rankedLive.length
  const selectedMocks = mockEntries
    .filter((entry) => entry && !liveIds.has(entry.id))
    .slice(0, remainingSlots)
    .map((entry) => ({ ...entry, isMock: true }))

  return sortLiveLeaderboard([...rankedLive, ...selectedMocks]).slice(0, safeLimit)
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

/**
 * Saves the active book config on any day of the week.
 * When `startNewRound` is false (default), updates title, author, totalPages,
 * AND roundNumber in place while keeping `activeRoundId` identical so every
 * reader's progress and earned medals stay intact.
 */
export async function saveActiveBookConfig({
  bookTitle,
  bookAuthor,
  totalPages,
  roundNumber: requestedRoundNumber,
  startNewRound = false,
  currentConfig = null,
  editorUid = '',
} = {}) {
  const validation = validateBookConfigInput({
    bookTitle,
    bookAuthor,
    totalPages,
    roundNumber: requestedRoundNumber,
  })
  if (!validation.valid) return { ok: false, errors: validation.errors }

  const services = getFirebaseServices()
  if (!services) return { ok: false, reason: 'firebase-unconfigured' }

  const existingRoundNumber = toSafeInt(currentConfig?.roundNumber, 0)
  const shouldStartNew = Boolean(startNewRound) || !currentConfig?.activeRoundId
  const explicitRound = validation.normalized.roundNumber

  const roundNumber = shouldStartNew
    ? explicitRound && explicitRound > existingRoundNumber
      ? explicitRound
      : Math.max(1, existingRoundNumber + 1)
    : explicitRound ?? Math.max(1, existingRoundNumber)

  const activeRoundId = shouldStartNew
    ? buildRoundId(roundNumber)
    : String(currentConfig.activeRoundId)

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
  return snapshot.exists() ? { id: snapshot.id, ...toPublicProgress(snapshot.data()) } : null
}

/** Subscribes in real time to one reader's progress document for the active round. */
export function subscribeReaderProgress(roundId, uid, onData, onError) {
  const services = getFirebaseServices()
  if (!services || !roundId || !uid) return noop

  return onSnapshot(
    doc(services.db, 'rounds', roundId, 'progress', uid),
    (snapshot) => {
      onData(snapshot.exists() ? { id: snapshot.id, ...toPublicProgress(snapshot.data()) } : null)
    },
    typeof onError === 'function' ? onError : noop,
  )
}

/**
 * Writes the reader's public progress using the exact 8 Firestore-Rules-allowed
 * keys (`displayName`, `currentPage`, `completedDays`, `finished`, `reflection`,
 * `hidden`, `lastProgressAt`, `updatedAt`).
 */
export async function upsertReaderProgress({
  roundId,
  uid,
  displayName,
  photoURL = '',
  currentPage,
  completedDays,
  totalPages,
  reflection = '',
  previousRecord = null,
} = {}) {
  const services = getFirebaseServices()
  if (!services || !roundId || !uid) return null

  const safeTotalPages = clamp(toSafeInt(totalPages, 10), 10, 2000)
  const prevDays =
    previousRecord && Number.isFinite(Number(previousRecord.completedDays))
      ? clamp(toSafeInt(previousRecord.completedDays, 0), 0, TOTAL_READING_DAYS)
      : previousRecord
        ? inferCompletedDaysFromPage(toSafeInt(previousRecord.currentPage, 0), safeTotalPages)
        : 0
  const prevPage = previousRecord
    ? clamp(toSafeInt(previousRecord.currentPage, 0), 0, safeTotalPages)
    : 0

  const maxAllowedStage = Math.min(TOTAL_READING_DAYS, prevDays + 1)
  const maxAllowedPage = getStageEndPage(maxAllowedStage, safeTotalPages)
  const clampedPage = clamp(toSafeInt(currentPage, 0), 0, maxAllowedPage)
  const inferredDays = inferCompletedDaysFromPage(clampedPage, safeTotalPages)
  const requestedDays =
    completedDays !== undefined && completedDays !== null && Number.isFinite(Number(completedDays))
      ? clamp(toSafeInt(completedDays, inferredDays), 0, maxAllowedStage)
      : Math.min(maxAllowedStage, inferredDays)

  const stageFloor = getStageEndPage(requestedDays, safeTotalPages)
  const finalPage = clamp(
    requestedDays >= TOTAL_READING_DAYS ? safeTotalPages : Math.max(clampedPage, stageFloor),
    0,
    maxAllowedPage,
  )
  const finished = requestedDays >= TOTAL_READING_DAYS || finalPage >= safeTotalPages
  const finalCompletedDays = finished ? TOTAL_READING_DAYS : requestedDays

  const isAdvancing = previousRecord
    ? finalCompletedDays > prevDays || finalPage > prevPage
    : finalCompletedDays > 0 || finalPage > 0

  let lastProgressAtPayload = null
  if (isAdvancing) {
    lastProgressAtPayload = serverTimestamp()
  } else if (previousRecord?.lastProgressAt) {
    lastProgressAtPayload = previousRecord.lastProgressAt
  } else if (previousRecord && (prevDays > 0 || prevPage > 0) && previousRecord.updatedAt) {
    lastProgressAtPayload = previousRecord.updatedAt
  }

  await setDoc(doc(services.db, 'rounds', roundId, 'progress', uid), {
    displayName: safeDisplayName(displayName),
    photoURL: sanitizeGooglePhotoUrl(photoURL || previousRecord?.photoURL || ''),
    currentPage: finalPage,
    completedDays: finalCompletedDays,
    finished,
    reflection: String(reflection ?? '').trim().slice(0, MAX_REFLECTION_LENGTH),
    hidden: false,
    lastProgressAt: lastProgressAtPayload,
    updatedAt: serverTimestamp(),
  })

  return { currentPage: finalPage, completedDays: finalCompletedDays, finished, isAdvancing }
}

/** Subscribes to the public Top-N leaderboard for a round (live, zero refresh). */
export function subscribeTopReaders(roundId, maxCount, onData, onError) {
  const services = getFirebaseServices()
  if (!services || !roundId) return noop
  const safeLimit = clamp(Math.max(toSafeInt(maxCount, 10), MAX_LEADERBOARD_FETCH), 1, MAX_LEADERBOARD_FETCH)
  const topQuery = query(
    collection(services.db, 'rounds', roundId, 'progress'),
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
  const moderationQuery = query(
    collection(services.db, 'rounds', roundId, 'progress'),
    orderBy('currentPage', 'desc'),
    limit(100),
  )
  return onSnapshot(
    moderationQuery,
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...toPublicProgress(item.data()) }))),
    typeof onError === 'function' ? onError : noop,
  )
}

/** Computes a signed-in reader's exact 1-based rank even when outside Top 50. */
export async function fetchReaderRankInRound(roundId, currentPage) {
  const services = getFirebaseServices()
  if (!services || !roundId) return null

  const safePage = Math.max(0, toSafeInt(currentPage, 0))
  const progress = collection(services.db, 'rounds', roundId, 'progress')
  const higherQuery = query(
    progress,
    where('hidden', '==', false),
    where('currentPage', '>', safePage),
  )
  const countSnapshot = await getCountFromServer(higherQuery)
  return countSnapshot.data().count + 1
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
