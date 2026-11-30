/**
 * Personal Reading Pace calculator, 7-day balanced book splitter, 4-hour honesty
 * cooldown evaluator, and localStorage persistence.
 *
 * Purpose:
 * Divides any Weekly Book into 7 balanced daily stages (Saturday -> Friday),
 * tracks completed days and daily medals, enforces the 4-hour honesty cooldown
 * between consecutive progress updates, computes remaining pace until Friday
 * (Sudan UTC+2), and persists guest state safely in localStorage.
 *
 * Used by:
 * ReadingPaceCard.jsx, ChallengePage.jsx, FridayCheckInCard.jsx,
 * challengeStore.js, challengePreview.js, tests/unit/readingPace.test.js
 */

export const READING_PACE_STORAGE_KEY = 'omdurman-reads-personal-pace'
export const TOTAL_READING_DAYS = 7
export const HONESTY_COOLDOWN_MS = 4 * 60 * 60 * 1000
const MS_PER_DAY = 24 * 60 * 60 * 1000

export const DAY_CATEGORY_SLOTS = [
  { id: 'day-1', dayNumber: 1, weekdayKey: 'sat', medalId: 'day-1-spark' },
  { id: 'day-2', dayNumber: 2, weekdayKey: 'sun', medalId: 'day-2-steady' },
  { id: 'day-3', dayNumber: 3, weekdayKey: 'mon', medalId: 'day-3-depth' },
  { id: 'day-4', dayNumber: 4, weekdayKey: 'tue', medalId: 'day-4-halfway' },
  { id: 'day-5', dayNumber: 5, weekdayKey: 'wed', medalId: 'day-5-resolve' },
  { id: 'day-6', dayNumber: 6, weekdayKey: 'thu', medalId: 'day-6-stretch' },
  { id: 'day-7', dayNumber: 7, weekdayKey: 'fri', medalId: 'day-7-finisher' },
]

/**
 * Returns the exact cumulative end page for a 1-based day stage (`1..7`) using
 * balanced integer partitioning (`floor(N/7)` + `+1` across the first `N % 7`
 * days). Matches `stageEndPage()` in `firestore.rules` to the exact page.
 *
 * @param {number} stage 1..7 stage index (0 returns 0).
 * @param {number} [totalPages=0] Total pages in the book.
 * @returns {number}
 */
export function getStageEndPage(stage, totalPages = 0) {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  const safeStage = Number.isFinite(stage) ? Math.trunc(stage) : 0
  if (safeTotal === 0 || safeStage <= 0) return 0
  if (safeStage >= TOTAL_READING_DAYS) return safeTotal

  const base = Math.floor(safeTotal / TOTAL_READING_DAYS)
  const rem = safeTotal % TOTAL_READING_DAYS
  return base * safeStage + Math.min(safeStage, rem)
}

/**
 * Infers how many of the 7 daily stages (`0..7`) are completed from a raw page
 * number. Matches `inferCompletedDays()` in `firestore.rules`.
 *
 * @param {number} [currentPage=0]
 * @param {number} [totalPages=0]
 * @returns {number}
 */
export function inferCompletedDaysFromPage(currentPage = 0, totalPages = 0) {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  const safePage = Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 0
  if (safeTotal === 0 || safePage === 0) return 0

  for (let stage = TOTAL_READING_DAYS; stage >= 1; stage -= 1) {
    if (safePage >= getStageEndPage(stage, safeTotal)) {
      return stage
    }
  }
  return 0
}

/**
 * Resolves the effective displayed page for a reader when `completedDays` is
 * preserved across book/page-count edits. Anchors progress to `completedDays`
 * while still honoring an in-progress partial page inside the next day.
 *
 * @param {{ completedDays?: number | null, currentPage?: number, totalPages?: number }} input
 * @returns {{ completedDays: number, currentPage: number, progressPercent: number, finished: boolean }}
 */
export function resolveAnchoredProgress({
  completedDays = null,
  currentPage = 0,
  totalPages = 0,
} = {}) {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  const rawPage = Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 0

  if (safeTotal === 0) {
    const safeDays =
      completedDays !== null && Number.isFinite(Number(completedDays))
        ? Math.max(0, Math.min(TOTAL_READING_DAYS, Math.trunc(Number(completedDays))))
        : 0
    return {
      completedDays: safeDays,
      currentPage: 0,
      progressPercent: Math.round((safeDays / TOTAL_READING_DAYS) * 100),
      finished: safeDays >= TOTAL_READING_DAYS,
    }
  }

  const hasExplicitDays =
    completedDays !== null &&
    completedDays !== undefined &&
    completedDays !== '' &&
    Number.isFinite(Number(completedDays))

  const safeDays = hasExplicitDays
    ? Math.max(0, Math.min(TOTAL_READING_DAYS, Math.trunc(Number(completedDays))))
    : inferCompletedDaysFromPage(rawPage, safeTotal)

  let effectivePage
  if (safeDays >= TOTAL_READING_DAYS) {
    effectivePage = safeTotal
  } else if (safeDays === 0) {
    const firstEnd = getStageEndPage(1, safeTotal)
    effectivePage = hasExplicitDays
      ? Math.min(rawPage, Math.max(0, firstEnd - 1))
      : Math.min(rawPage, safeTotal)
  } else {
    const stageFloor = getStageEndPage(safeDays, safeTotal)
    const nextStageEnd = getStageEndPage(safeDays + 1, safeTotal)
    if (rawPage > stageFloor && rawPage < nextStageEnd) {
      effectivePage = rawPage
    } else {
      effectivePage = stageFloor
    }
  }

  const finished = safeDays >= TOTAL_READING_DAYS || effectivePage >= safeTotal
  const progressPercent = finished
    ? 100
    : Math.min(100, Math.round((effectivePage / safeTotal) * 100))

  return {
    completedDays: finished ? TOTAL_READING_DAYS : safeDays,
    currentPage: finished ? safeTotal : effectivePage,
    progressPercent,
    finished,
  }
}

/**
 * Returns the highest page number a reader is allowed to submit on their next
 * progress action (capped at the end of their next unlocked day stage).
 *
 * @param {number} [completedDays=0]
 * @param {number} [totalPages=0]
 * @returns {number}
 */
export function getMaxAllowedPageForNextStep(completedDays = 0, totalPages = 0) {
  const safeDays = Math.max(
    0,
    Math.min(TOTAL_READING_DAYS, Math.trunc(Number(completedDays) || 0)),
  )
  const nextStage = Math.min(TOTAL_READING_DAYS, safeDays + 1)
  return getStageEndPage(nextStage, totalPages)
}

/**
 * Evaluates the 4-hour honesty cooldown between consecutive progress updates.
 * Allows multiple progress steps on the same calendar day as long as at least
 * 4 hours have passed since the last logged progress timestamp.
 *
 * @param {{
 *   lastProgressAtMs?: number,
 *   completedDays?: number,
 *   currentPage?: number,
 *   nowMs?: number,
 *   cooldownMs?: number,
 * }} [input]
 * @returns {{
 *   isLocked: boolean,
 *   remainingMs: number,
 *   unlocksAtMs: number,
 *   nextUnlockableDay: number,
 *   countdown: { hours: number, minutes: number, seconds: number },
 * }}
 */
export function getHonestyCooldownState({
  lastProgressAtMs = 0,
  completedDays = 0,
  currentPage = 0,
  nowMs = Date.now(),
  cooldownMs = HONESTY_COOLDOWN_MS,
} = {}) {
  const safeDays = Math.max(
    0,
    Math.min(TOTAL_READING_DAYS, Math.trunc(Number(completedDays) || 0)),
  )
  const safePage = Math.max(0, Math.trunc(Number(currentPage) || 0))
  const safeLast = Number.isFinite(lastProgressAtMs) ? lastProgressAtMs : 0
  const hasPriorProgress = safeLast > 0 && (safeDays > 0 || safePage > 0)
  const isAllDone = safeDays >= TOTAL_READING_DAYS
  const nextUnlockableDay = isAllDone
    ? TOTAL_READING_DAYS
    : Math.min(TOTAL_READING_DAYS, safeDays + 1)

  if (!hasPriorProgress || isAllDone) {
    return {
      isLocked: false,
      remainingMs: 0,
      unlocksAtMs: 0,
      nextUnlockableDay,
      countdown: { hours: 0, minutes: 0, seconds: 0 },
    }
  }

  const unlocksAtMs = safeLast + cooldownMs
  const remainingMs = Math.max(0, unlocksAtMs - nowMs)
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    isLocked: remainingMs > 0,
    remainingMs,
    unlocksAtMs,
    nextUnlockableDay,
    countdown: { hours, minutes, seconds },
  }
}

/** Formats a cooldown countdown into `HH:MM:SS` for LTR tabular display. */
export function formatCooldownClock({ hours = 0, minutes = 0, seconds = 0 } = {}) {
  const pad = (value) => String(Math.max(0, Math.trunc(value))).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

/**
 * Computes progress percentage and daily reading pace until Friday.
 *
 * @param {{
 *   currentPage: number,
 *   totalPages: number,
 *   msUntilFriday: number,
 *   isFridayOpen: boolean,
 * }} input
 */
export function calculateReadingPace({
  currentPage = 0,
  totalPages = 0,
  msUntilFriday = MS_PER_DAY,
  isFridayOpen = false,
}) {
  const safeTotalPages =
    Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  const rawCurrent =
    Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 0
  const safeCurrentPage = safeTotalPages > 0 ? Math.min(rawCurrent, safeTotalPages) : 0
  const remainingPages = Math.max(0, safeTotalPages - safeCurrentPage)
  const progressPercent =
    safeTotalPages > 0 ? Math.min(100, Math.round((safeCurrentPage / safeTotalPages) * 100)) : 0
  const daysLeft = isFridayOpen
    ? 1
    : Math.max(1, Math.ceil(Math.max(0, msUntilFriday) / MS_PER_DAY))
  const pagesPerDay = remainingPages === 0 ? 0 : Math.ceil(remainingPages / daysLeft)

  return {
    safeTotalPages,
    safeCurrentPage,
    remainingPages,
    progressPercent,
    daysLeft,
    pagesPerDay,
    isComplete: safeTotalPages > 0 && remainingPages === 0,
  }
}

/**
 * Divides a book's total pages into 7 balanced daily categories (Saturday ->
 * Friday) and marks each day's status (`completed`, `current`, `upcoming`)
 * against `completedDays` (preferred when anchored) or `currentPage`.
 *
 * @param {number} [totalPages=0]
 * @param {number} [currentPage=0]
 * @param {number | null} [completedDays=null]
 */
export function buildPageCategories(totalPages = 0, currentPage = 0, completedDays = null) {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  if (safeTotal === 0) return []

  const resolved = resolveAnchoredProgress({
    completedDays,
    currentPage,
    totalPages: safeTotal,
  })

  let prevEnd = 0
  return DAY_CATEGORY_SLOTS.map((slot, index) => {
    const endPage = getStageEndPage(slot.dayNumber, safeTotal)
    const hasPages = prevEnd < endPage
    const startPage = hasPages ? prevEnd + 1 : endPage
    const pageCount = hasPages ? endPage - startPage + 1 : 0
    prevEnd = endPage

    const targetPercent = Math.round((endPage / safeTotal) * 100)

    let status = 'upcoming'
    if (slot.dayNumber <= resolved.completedDays) {
      status = 'completed'
    } else if (slot.dayNumber === resolved.completedDays + 1) {
      status = 'current'
    }

    return {
      id: slot.id,
      index,
      dayNumber: slot.dayNumber,
      weekdayKey: slot.weekdayKey,
      medalId: slot.medalId,
      targetPercent,
      startPage,
      endPage,
      pageCount,
      status,
    }
  })
}

/**
 * Safely reads saved personal pace and cooldown values from localStorage.
 *
 * @param {string} [storageKey=READING_PACE_STORAGE_KEY]
 */
export function readSavedPace(storageKey = READING_PACE_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null

    const totalPages = Number.parseInt(parsed.totalPages, 10)
    const currentPage = Number.parseInt(parsed.currentPage, 10)
    const completedDays = Number.parseInt(parsed.completedDays, 10)
    const lastProgressAtMs = Number(parsed.lastProgressAtMs)

    return {
      roundId: typeof parsed.roundId === 'string' ? parsed.roundId : '',
      bookTitle: typeof parsed.bookTitle === 'string' ? parsed.bookTitle : '',
      totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 170,
      currentPage: Number.isFinite(currentPage) && currentPage >= 0 ? currentPage : 0,
      completedDays:
        Number.isFinite(completedDays) && completedDays >= 0
          ? Math.min(TOTAL_READING_DAYS, completedDays)
          : 0,
      lastProgressAtMs: Number.isFinite(lastProgressAtMs) && lastProgressAtMs > 0 ? lastProgressAtMs : 0,
    }
  } catch {
    return null
  }
}

/**
 * Safely persists personal pace and cooldown values to localStorage.
 *
 * @param {{
 *   roundId?: string,
 *   bookTitle?: string,
 *   totalPages?: number,
 *   currentPage?: number,
 *   completedDays?: number,
 *   lastProgressAtMs?: number,
 * }} value
 * @param {string} [storageKey=READING_PACE_STORAGE_KEY]
 */
export function writeSavedPace(value, storageKey = READING_PACE_STORAGE_KEY) {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(storageKey, JSON.stringify(value))
  } catch {
    // Private browsing or quota full: in-memory interactive pace still works.
  }
}
