/**
 * Sudan-time Friday Window scheduler and WhatsApp Check-In formatter.
 *
 * Purpose:
 * Computes whether the weekly Friday Reading Challenge check-in window
 * (`00:00` to `23:59` Africa/Khartoum, UTC+2) is currently open, builds a
 * live countdown to the next boundary, validates participant check-in input,
 * and formats a clean Arabic WhatsApp message without requiring a backend.
 *
 * Why it exists:
 * Diaspora visitors may browse from other timezones, so the Friday Window
 * must always evaluate in Sudan Standard Time (Africa/Khartoum, fixed UTC+2).
 * Keeping all date math and message formatting pure makes boundary testing
 * deterministic across any host timezone.
 *
 * Used by:
 * FridayCheckInCard.jsx, tests/unit/fridayWindow.test.js
 */

export const SUDAN_TIMEZONE = 'Africa/Khartoum'
const SUDAN_OFFSET_MS = 2 * 60 * 60 * 1000
const FRIDAY_WEEKDAY = 5

const WEEKDAY_MAP = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

const sudanFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: SUDAN_TIMEZONE,
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

/**
 * Extracts calendar and clock parts in Africa/Khartoum (UTC+2).
 *
 * @param {Date} [now=new Date()] Point in time to inspect.
 * @returns {{ year: number, month: number, day: number, weekdayIndex: number, hour: number, minute: number, second: number, isoDate: string }}
 */
export function getSudanTimeParts(now = new Date()) {
  const parts = {}
  for (const part of sudanFormatter.formatToParts(now)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value
    }
  }

  const year = Number.parseInt(parts.year, 10)
  const month = Number.parseInt(parts.month, 10)
  const day = Number.parseInt(parts.day, 10)
  const rawHour = Number.parseInt(parts.hour, 10)
  // Some Intl engines emit "24" for midnight under hour12: false.
  const hour = rawHour === 24 ? 0 : rawHour
  const minute = Number.parseInt(parts.minute, 10)
  const second = Number.parseInt(parts.second, 10)
  const weekdayIndex = WEEKDAY_MAP[parts.weekday] ?? 0
  const isoDate = `${parts.year}-${parts.month}-${parts.day}`

  return { year, month, day, weekdayIndex, hour, minute, second, isoDate }
}

/**
 * Breaks a millisecond duration into whole days, hours, minutes, and seconds.
 *
 * @param {number} ms Non-negative duration in milliseconds.
 * @returns {{ days: number, hours: number, minutes: number, seconds: number }}
 */
export function splitCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds }
}

/**
 * Evaluates the Friday Window open/closed status and countdown in Sudan time.
 *
 * Open window: every Friday from 00:00:00 through 23:59:59 Africa/Khartoum.
 * Closed window: Saturday 00:00:00 through Thursday 23:59:59 Africa/Khartoum.
 *
 * @param {Date} [now=new Date()] Current instant.
 * @returns {{
 *   isOpen: boolean,
 *   sudanDateISO: string,
 *   msUntilChange: number,
 *   countdown: { days: number, hours: number, minutes: number, seconds: number },
 * }}
 */
export function getFridayWindowState(now = new Date()) {
  const { year, month, day, weekdayIndex, isoDate } = getSudanTimeParts(now)
  const isOpen = weekdayIndex === FRIDAY_WEEKDAY
  const daysAhead = isOpen ? 1 : (FRIDAY_WEEKDAY - weekdayIndex + 7) % 7
  const nextBoundaryUtcMs =
    Date.UTC(year, month - 1, day + daysAhead, 0, 0, 0) - SUDAN_OFFSET_MS
  const msUntilChange = Math.max(0, nextBoundaryUtcMs - now.getTime())

  return {
    isOpen,
    sudanDateISO: isoDate,
    msUntilChange,
    countdown: splitCountdown(msUntilChange),
  }
}

/**
 * Validates Participant Friday Check-In fields against the active Weekly Book.
 *
 * @param {{ name: string, finished: boolean, currentPage: string | number, totalPages: number }} input
 * @returns {{ valid: boolean, errors: { name?: string, page?: string }, resolvedPage: number }}
 */
export function validateCheckInInput({ name = '', finished = false, currentPage = '', totalPages = 0 }) {
  const errors = {}
  const trimmedName = String(name).trim()

  if (trimmedName.length < 2) {
    errors.name = 'invalidName'
  }

  let resolvedPage = 0
  if (finished) {
    resolvedPage = totalPages
  } else {
    const parsed = Number.parseInt(String(currentPage).trim(), 10)
    if (!Number.isInteger(parsed) || parsed < 1 || (totalPages > 0 && parsed > totalPages)) {
      errors.page = 'invalidPage'
    } else {
      resolvedPage = parsed
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    resolvedPage,
  }
}

/**
 * Builds a clean, plain-text Arabic Check-In message ready to paste or send via WhatsApp.
 *
 * @param {{
 *   name: string,
 *   bookTitle: string,
 *   roundNumber: number,
 *   currentPage: number,
 *   totalPages: number,
 *   finished: boolean,
 *   reflection?: string,
 * }} data
 * @returns {string}
 */
export function buildCheckInMessage({
  name,
  bookTitle,
  roundNumber,
  currentPage,
  totalPages,
  finished,
  reflection = '',
}) {
  const safePage = finished ? totalPages : currentPage
  const percent =
    finished
      ? 100
      : totalPages > 0
        ? Math.min(100, Math.max(0, Math.round((safePage / totalPages) * 100)))
        : 0
  const progressLine = finished
    ? `أنهيت الكتاب بالكامل (${totalPages} / ${totalPages} صفحة - 100%)`
    : `قيد القراءة - صفحة ${safePage} من ${totalPages} (${percent}%)`

  const lines = [
    'تسجيل تقدم - تحدي القراءة (أمدرمان تقرأ)',
    `الجولة: رقم ${roundNumber}`,
    `كتاب الأسبوع: ${bookTitle}`,
    `القارئ: ${String(name).trim()}`,
    `التقدم: ${progressLine}`,
  ]

  const trimmedReflection = String(reflection).trim()
  if (trimmedReflection !== '') {
    lines.push(`ملاحظة: ${trimmedReflection}`)
  }

  return lines.join('\n')
}

/**
 * Builds a safe external WhatsApp share URL.
 *
 * Uses direct `wa.me/<digits>?text=...` when an official coordinator phone is
 * configured; otherwise uses WhatsApp's chat picker (`api.whatsapp.com/send`).
 *
 * @param {string} message Plain-text message to prefill.
 * @param {string} [directPhone=''] Optional international phone number.
 * @returns {string}
 */
export function buildWhatsAppShareUrl(message, directPhone = '') {
  const digits = String(directPhone).replace(/\D/g, '')
  const encoded = encodeURIComponent(message)
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${encoded}`
  }
  return `https://api.whatsapp.com/send?text=${encoded}`
}
