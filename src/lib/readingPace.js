/**
 * Personal Reading Pace calculator and localStorage persistence.
 *
 * Purpose:
 * Calculates a reader's personal progress percentage, remaining pages, and
 * daily page target needed before the next Friday Window (Sudan UTC+2), and
 * stores their own progress locally on their device.
 *
 * Why it exists:
 * Gives visitors an immediately interactive tool on `/challenge` (even before
 * Week 1's official results are published) without adding a backend or mixing
 * personal device notes with the verified Leaderboard.
 *
 * Used by:
 * ReadingPaceCard.jsx, tests/unit/readingPace.test.js
 */

export const READING_PACE_STORAGE_KEY = 'omdurman-reads-personal-pace'
const MS_PER_DAY = 24 * 60 * 60 * 1000
const CATEGORY_SLOTS = [
  { id: 'quarter-1', targetPercent: 25 },
  { id: 'quarter-2', targetPercent: 50 },
  { id: 'quarter-3', targetPercent: 75 },
  { id: 'quarter-4', targetPercent: 100 },
]

/**
 * Computes progress percentage and daily reading pace until Friday.
 *
 * @param {{
 *   currentPage: number,
 *   totalPages: number,
 *   msUntilFriday: number,
 *   isFridayOpen: boolean,
 * }} input
 * @returns {{
 *   safeTotalPages: number,
 *   safeCurrentPage: number,
 *   remainingPages: number,
 *   progressPercent: number,
 *   daysLeft: number,
 *   pagesPerDay: number,
 *   isComplete: boolean,
 * }}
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
 * Divides a book's total pages into 4 contiguous reading categories (quarters)
 * and marks each category's completion status against `currentPage`.
 *
 * @param {number} [totalPages=0]
 * @param {number} [currentPage=0]
 * @returns {Array<{
 *   id: string,
 *   index: number,
 *   targetPercent: number,
 *   startPage: number,
 *   endPage: number,
 *   pageCount: number,
 *   status: 'completed' | 'current' | 'upcoming',
 * }>}
 */
export function buildPageCategories(totalPages = 0, currentPage = 0) {
  const safeTotal = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : 0
  if (safeTotal === 0) return []

  const rawCurrent = Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 0
  const safeCurrent = Math.min(rawCurrent, safeTotal)

  let prevEnd = 0
  return CATEGORY_SLOTS.map((slot, index) => {
    const rawEnd = Math.round((safeTotal * (index + 1)) / CATEGORY_SLOTS.length)
    const endPage =
      index === CATEGORY_SLOTS.length - 1
        ? safeTotal
        : Math.max(prevEnd, Math.min(safeTotal, rawEnd))
    const hasPages = prevEnd < endPage
    const startPage = hasPages ? prevEnd + 1 : endPage
    const pageCount = hasPages ? endPage - startPage + 1 : 0
    prevEnd = endPage

    let status = 'upcoming'
    if (hasPages && safeCurrent >= endPage) {
      status = 'completed'
    } else if (hasPages && safeCurrent > 0 && safeCurrent >= startPage && safeCurrent < endPage) {
      status = 'current'
    }

    return {
      id: slot.id,
      index,
      targetPercent: slot.targetPercent,
      startPage,
      endPage,
      pageCount,
      status,
    }
  })
}

/**
 * Safely reads saved personal pace values from localStorage.
 *
 * @param {string} [storageKey=READING_PACE_STORAGE_KEY]
 * @returns {{ bookTitle: string, totalPages: number, currentPage: number } | null}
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
    return {
      bookTitle: typeof parsed.bookTitle === 'string' ? parsed.bookTitle : '',
      totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 180,
      currentPage: Number.isFinite(currentPage) && currentPage >= 0 ? currentPage : 0,
    }
  } catch {
    return null
  }
}

/**
 * Safely persists personal pace values to localStorage (private-mode tolerant).
 *
 * @param {{ bookTitle: string, totalPages: number, currentPage: number }} value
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
