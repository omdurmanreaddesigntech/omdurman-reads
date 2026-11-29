import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getPreviewLandingEntries,
  PREVIEW_CHALLENGE_ROUND,
} from '../../src/lib/challengePreview'
import {
  buildRoundId,
  getInitials,
  normalizeProgressRecord,
  sortLiveLeaderboard,
  validateBookConfigInput,
} from '../../src/lib/challengeStore'
import { isAuthorizedEditorEmail } from '../../src/lib/firebase'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('getInitials', () => {
  it('takes one or two letters from Arabic and Latin names', () => {
    expect(getInitials('محمد عبدالله')).toBe('مع')
    expect(getInitials('سارة')).toBe('س')
    expect(getInitials('Omdurman Reads')).toBe('OR')
  })

  it('falls back safely for empty or letterless names', () => {
    expect(getInitials('')).toBe('ق')
    expect(getInitials('   ')).toBe('ق')
    expect(getInitials('123')).toBe('ق')
    expect(getInitials(null)).toBe('ق')
  })
})

describe('validateBookConfigInput', () => {
  it('accepts a valid book and returns trimmed values', () => {
    const result = validateBookConfigInput({
      bookTitle: '  كتاب الاختبار  ',
      bookAuthor: '  مؤلف الاختبار  ',
      totalPages: '170',
    })

    expect(result).toEqual({
      valid: true,
      errors: {},
      normalized: {
        bookTitle: 'كتاب الاختبار',
        bookAuthor: 'مؤلف الاختبار',
        totalPages: 170,
      },
    })
  })

  it('allows an empty author but rejects short titles', () => {
    expect(
      validateBookConfigInput({ bookTitle: 'كتاب', bookAuthor: '', totalPages: 10 }).valid,
    ).toBe(true)

    const shortTitle = validateBookConfigInput({
      bookTitle: 'ا',
      bookAuthor: '',
      totalPages: 10,
    })
    expect(shortTitle.valid).toBe(false)
    expect(shortTitle.errors.bookTitle).toBeTruthy()
  })

  it('rejects an overlong author and out-of-range or fractional pages', () => {
    const overlongAuthor = validateBookConfigInput({
      bookTitle: 'كتاب الاختبار',
      bookAuthor: 'ا'.repeat(81),
      totalPages: 170,
    })
    expect(overlongAuthor.valid).toBe(false)
    expect(overlongAuthor.errors.bookAuthor).toBeTruthy()

    for (const totalPages of [9, 2001, 12.5, 'abc']) {
      const result = validateBookConfigInput({
        bookTitle: 'كتاب الاختبار',
        bookAuthor: '',
        totalPages,
      })
      expect(result.valid, String(totalPages)).toBe(false)
      expect(result.errors.totalPages).toBeTruthy()
    }
  })
})

describe('buildRoundId', () => {
  it('formats a UTC date with a zero-padded round number', () => {
    const date = new Date('2026-11-28T10:00:00.000Z')
    expect(buildRoundId(3, date)).toBe('2026-11-28-round-03')
    expect(buildRoundId(12, date)).toBe('2026-11-28-round-12')
    expect(buildRoundId(100, date)).toBe('2026-11-28-round-100')
  })

  it('normalizes an invalid round number to round 1', () => {
    const date = new Date('2026-01-05T00:00:00.000Z')
    expect(buildRoundId(0, date)).toBe('2026-01-05-round-01')
    expect(buildRoundId('abc', date)).toBe('2026-01-05-round-01')
  })
})

describe('normalizeProgressRecord', () => {
  it('clamps progress and strips email, uid, and other PII', () => {
    const result = normalizeProgressRecord(
      {
        displayName: '  سارة أحمد  ',
        currentPage: 250,
        reflection: '  اقتباس قصير  ',
        hidden: true,
        email: 'secret@example.test',
        uid: 'private-uid',
        updatedAt: { toMillis: () => 123456 },
      },
      200,
    )

    expect(result).toEqual({
      displayName: 'سارة أحمد',
      currentPage: 200,
      totalPages: 200,
      progressPercent: 100,
      finished: true,
      reflection: 'اقتباس قصير',
      hidden: true,
      updatedAtMs: 123456,
    })
    expect(result).not.toHaveProperty('email')
    expect(result).not.toHaveProperty('uid')
    expect(JSON.stringify(result)).not.toContain('secret@example.test')
    expect(JSON.stringify(result)).not.toContain('private-uid')
  })

  it('handles negative pages, a missing name, and long reflections', () => {
    const result = normalizeProgressRecord(
      {
        displayName: '',
        currentPage: -5,
        reflection: 'ا'.repeat(300),
        hidden: 0,
      },
      100,
    )

    expect(result.displayName).toBe('قارئ أمدرمان')
    expect(result.currentPage).toBe(0)
    expect(result.progressPercent).toBe(0)
    expect(result.finished).toBe(false)
    expect(result.hidden).toBe(false)
    expect(result.reflection).toHaveLength(240)
    expect(result.updatedAtMs).toBe(0)
  })
})

describe('sortLiveLeaderboard', () => {
  it('filters hidden entries, orders by pages then earliest update, and ranks', () => {
    const entries = [
      { displayName: 'بدر', currentPage: 100, updatedAtMs: 2000, hidden: false },
      { displayName: 'أحمد', currentPage: 100, updatedAtMs: 1000, hidden: false },
      { displayName: 'مخفي', currentPage: 500, updatedAtMs: 0, hidden: true },
      { displayName: 'سارة', currentPage: 120, updatedAtMs: 3000, hidden: false },
    ]

    const ranked = sortLiveLeaderboard(entries)

    expect(ranked.map((entry) => entry.displayName)).toEqual(['سارة', 'أحمد', 'بدر'])
    expect(ranked.map((entry) => entry.rank)).toEqual([1, 2, 3])
    expect(ranked.every((entry) => entry.hidden !== true)).toBe(true)
  })

  it('breaks a full tie with Arabic display-name ordering', () => {
    const ranked = sortLiveLeaderboard([
      { displayName: 'بدر', currentPage: 50, updatedAtMs: 1000, hidden: false },
      { displayName: 'أحمد', currentPage: 50, updatedAtMs: 1000, hidden: false },
    ])

    expect(ranked.map((entry) => entry.displayName)).toEqual(['أحمد', 'بدر'])
    expect(ranked.map((entry) => entry.rank)).toEqual([1, 2])
  })

  it('returns an empty array for non-array input', () => {
    expect(sortLiveLeaderboard(null)).toEqual([])
  })
})

describe('isAuthorizedEditorEmail', () => {
  it('requires a configured email, a matching address, and a verified account', () => {
    vi.stubEnv('VITE_BOOK_EDITOR_EMAIL', '  Editor@Example.test  ')

    expect(isAuthorizedEditorEmail('editor@example.test')).toBe(true)
    expect(isAuthorizedEditorEmail('  EDITOR@EXAMPLE.TEST  ', true)).toBe(true)
    expect(isAuthorizedEditorEmail('editor@example.test', false)).toBe(false)
    expect(isAuthorizedEditorEmail('other@example.test')).toBe(false)
    expect(isAuthorizedEditorEmail('')).toBe(false)
  })

  it('rejects everyone when no editor email is configured', () => {
    vi.stubEnv('VITE_BOOK_EDITOR_EMAIL', '')

    expect(isAuthorizedEditorEmail('editor@example.test')).toBe(false)
    expect(isAuthorizedEditorEmail('editor@example.test', true)).toBe(false)
  })
})

describe('challengePreview dataset', () => {
  it('provides exactly 10 ranked preview readers with valid progress bounds', () => {
    const landingEntries = getPreviewLandingEntries()

    expect(landingEntries).toHaveLength(10)
    expect(PREVIEW_CHALLENGE_ROUND.entries).toHaveLength(10)
    expect(landingEntries.map((entry) => entry.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(landingEntries[0].finished).toBe(true)
    expect(landingEntries[0].progressPercent).toBe(100)
    expect(landingEntries[9].progressPercent).toBeGreaterThan(0)
    expect(landingEntries[9].progressPercent).toBeLessThan(100)

    for (let i = 1; i < landingEntries.length; i += 1) {
      expect(landingEntries[i - 1].currentPage).toBeGreaterThanOrEqual(landingEntries[i].currentPage)
    }
  })
})
