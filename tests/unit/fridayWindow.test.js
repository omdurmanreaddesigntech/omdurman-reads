import { describe, it, expect } from 'vitest'
import {
  buildCheckInMessage,
  buildWhatsAppShareUrl,
  getFridayWindowState,
  getSudanTimeParts,
  splitCountdown,
  validateCheckInInput,
} from '../../src/lib/fridayWindow'

describe('Sudan UTC+2 Friday Window boundaries', () => {
  // 2026-12-04 is a Friday.
  // Sudan Standard Time is fixed UTC+2 (no DST):
  //   Thu 2026-12-03 21:59:59Z === Thu 23:59:59 Sudan -> CLOSED (1s until open)
  //   Thu 2026-12-03 22:00:00Z === Fri 00:00:00 Sudan -> OPEN   (24h until close)
  //   Fri 2026-12-04 21:59:59Z === Fri 23:59:59 Sudan -> OPEN   (1s until close)
  //   Fri 2026-12-04 22:00:00Z === Sat 00:00:00 Sudan -> CLOSED (6d until next Friday)

  it('is closed 1 second before Sudan Friday midnight', () => {
    const state = getFridayWindowState(new Date('2026-12-03T21:59:59.000Z'))
    expect(state.isOpen).toBe(false)
    expect(state.sudanDateISO).toBe('2026-12-03')
    expect(state.msUntilChange).toBe(1000)
    expect(state.countdown).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 })
  })

  it('opens at exact Sudan Friday 00:00:00 (Thursday 22:00:00 UTC)', () => {
    const state = getFridayWindowState(new Date('2026-12-03T22:00:00.000Z'))
    expect(state.isOpen).toBe(true)
    expect(state.sudanDateISO).toBe('2026-12-04')
    expect(state.msUntilChange).toBe(24 * 60 * 60 * 1000)
    expect(state.countdown).toEqual({ days: 1, hours: 0, minutes: 0, seconds: 0 })
  })

  it('stays open at Friday 23:59:59 Sudan time (Friday 21:59:59 UTC)', () => {
    const state = getFridayWindowState(new Date('2026-12-04T21:59:59.000Z'))
    expect(state.isOpen).toBe(true)
    expect(state.sudanDateISO).toBe('2026-12-04')
    expect(state.msUntilChange).toBe(1000)
    expect(state.countdown).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 })
  })

  it('closes at exact Sudan Saturday 00:00:00 (Friday 22:00:00 UTC) with 6-day countdown', () => {
    const state = getFridayWindowState(new Date('2026-12-04T22:00:00.000Z'))
    expect(state.isOpen).toBe(false)
    expect(state.sudanDateISO).toBe('2026-12-05')
    expect(state.countdown).toEqual({ days: 6, hours: 0, minutes: 0, seconds: 0 })
  })

  it('extracts Sudan weekday and midnight hour as 0 cleanly', () => {
    const parts = getSudanTimeParts(new Date('2026-12-03T22:00:00.000Z'))
    expect(parts.weekdayIndex).toBe(5)
    expect(parts.hour).toBe(0)
    expect(parts.isoDate).toBe('2026-12-04')
  })

  it('splits countdown milliseconds safely without negatives', () => {
    expect(splitCountdown(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
    expect(splitCountdown((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    })
  })
})

describe('validateCheckInInput', () => {
  it('accepts valid reading progress and resolves page number', () => {
    const result = validateCheckInInput({
      name: 'سارة أحمد',
      finished: false,
      currentPage: '85',
      totalPages: 170,
    })
    expect(result).toEqual({ valid: true, errors: {}, resolvedPage: 85 })
  })

  it('resolves finished check-in to totalPages regardless of page input', () => {
    const result = validateCheckInInput({
      name: 'عمر',
      finished: true,
      currentPage: '',
      totalPages: 170,
    })
    expect(result).toEqual({ valid: true, errors: {}, resolvedPage: 170 })
  })

  it('rejects short names and out-of-range page numbers', () => {
    expect(
      validateCheckInInput({ name: 'أ', finished: false, currentPage: '0', totalPages: 170 }),
    ).toEqual({
      valid: false,
      errors: { name: 'invalidName', page: 'invalidPage' },
      resolvedPage: 0,
    })

    expect(
      validateCheckInInput({ name: 'سارة', finished: false, currentPage: '171', totalPages: 170 }),
    ).toEqual({
      valid: false,
      errors: { page: 'invalidPage' },
      resolvedPage: 0,
    })
  })
})

describe('buildCheckInMessage and buildWhatsAppShareUrl', () => {
  it('formats plain Arabic Check-In messages for reading and finished states', () => {
    const readingMsg = buildCheckInMessage({
      name: 'عمر خالد',
      bookTitle: 'موسم الهجرة إلى الشمال',
      roundNumber: 1,
      currentPage: 85,
      totalPages: 170,
      finished: false,
      reflection: 'فصل شيق جداً',
    })

    expect(readingMsg).toContain('الجولة: رقم 1')
    expect(readingMsg).toContain('كتاب الأسبوع: موسم الهجرة إلى الشمال')
    expect(readingMsg).toContain('القارئ: عمر خالد')
    expect(readingMsg).toContain('صفحة 85 من 170 (50%)')
    expect(readingMsg).toContain('ملاحظة: فصل شيق جداً')
    expect(readingMsg).not.toContain('—')

    const finishedMsg = buildCheckInMessage({
      name: 'سارة أحمد',
      bookTitle: 'موسم الهجرة إلى الشمال',
      roundNumber: 1,
      currentPage: 120,
      totalPages: 170,
      finished: true,
    })
    expect(finishedMsg).toContain('أنهيت الكتاب بالكامل (170 / 170 صفحة - 100%)')
    expect(finishedMsg).not.toContain('ملاحظة:')
  })

  it('routes to WhatsApp share picker by default and wa.me when a phone is configured', () => {
    const picker = buildWhatsAppShareUrl('مرحباً')
    expect(picker).toBe(`https://api.whatsapp.com/send?text=${encodeURIComponent('مرحباً')}`)

    const direct = buildWhatsAppShareUrl('مرحباً', '+249 91-234-5678')
    expect(direct).toBe(`https://wa.me/249912345678?text=${encodeURIComponent('مرحباً')}`)
  })
})
