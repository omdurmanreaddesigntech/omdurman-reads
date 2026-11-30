import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getMockLeaderboardEntries,
  getPreviewLandingEntries,
  PREVIEW_CHALLENGE_ROUND,
  PREVIEW_PAST_ROUNDS,
} from '../../src/lib/challengePreview'
import {
  buildRoundId,
  getInitials,
  mergeLiveAndMockLeaderboard,
  normalizeProgressRecord,
  resolveUserPhotoUrl,
  sanitizeGooglePhotoUrl,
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
  it('accepts a valid book with optional week/round number and returns trimmed values', () => {
    const result = validateBookConfigInput({
      bookTitle: '  كتاب الاختبار  ',
      bookAuthor: '  مؤلف الاختبار  ',
      totalPages: '170',
      roundNumber: '4',
    })

    expect(result).toEqual({
      valid: true,
      errors: {},
      normalized: {
        bookTitle: 'كتاب الاختبار',
        bookAuthor: 'مؤلف الاختبار',
        totalPages: 170,
        roundNumber: 4,
      },
    })
  })

  it('allows omitting roundNumber and allows empty author while rejecting short titles', () => {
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

  it('rejects overlong author, out-of-range pages, and invalid roundNumber', () => {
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

    for (const roundNumber of [0, 1001, 2.5, 'abc']) {
      const result = validateBookConfigInput({
        bookTitle: 'كتاب الاختبار',
        bookAuthor: '',
        totalPages: 170,
        roundNumber,
      })
      expect(result.valid, String(roundNumber)).toBe(false)
      expect(result.errors.roundNumber).toBeTruthy()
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
  it('anchors progress to completedDays, clamps bounds, and strips email, uid, and other PII', () => {
    const result = normalizeProgressRecord(
      {
        displayName: '  سارة أحمد  ',
        currentPage: 250,
        completedDays: 7,
        reflection: '  اقتباس قصير  ',
        hidden: true,
        email: 'secret@example.test',
        uid: 'private-uid',
        lastProgressAt: { toMillis: () => 123000 },
        updatedAt: { toMillis: () => 123456 },
      },
      200,
    )

    expect(result).toEqual({
      displayName: 'سارة أحمد',
      photoURL: '',
      currentPage: 200,
      completedDays: 7,
      totalPages: 200,
      progressPercent: 100,
      finished: true,
      reflection: 'اقتباس قصير',
      hidden: true,
      lastProgressAtMs: 123000,
      updatedAtMs: 123456,
    })
    expect(result).not.toHaveProperty('email')
    expect(result).not.toHaveProperty('uid')
    expect(JSON.stringify(result)).not.toContain('secret@example.test')
    expect(JSON.stringify(result)).not.toContain('private-uid')
  })

  it('preserves completedDays when the editor changes totalPages mid-week', () => {
    const afterBookResize = normalizeProgressRecord(
      {
        displayName: 'معاذ',
        currentPage: 60,
        completedDays: 3,
        reflection: '',
        hidden: false,
      },
      210,
    )

    expect(afterBookResize.completedDays).toBe(3)
    expect(afterBookResize.currentPage).toBe(90)
    expect(afterBookResize.progressPercent).toBe(43)
    expect(afterBookResize.finished).toBe(false)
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
    expect(result.completedDays).toBe(0)
    expect(result.progressPercent).toBe(0)
    expect(result.finished).toBe(false)
    expect(result.hidden).toBe(false)
    expect(result.reflection).toHaveLength(240)
    expect(result.updatedAtMs).toBe(0)
  })
})

describe('sortLiveLeaderboard and mergeLiveAndMockLeaderboard', () => {
  it('filters hidden entries, orders by completedDays then pages then earliest update, and ranks', () => {
    const entries = [
      { displayName: 'بدر', completedDays: 3, currentPage: 100, updatedAtMs: 2000, hidden: false },
      { displayName: 'أحمد', completedDays: 3, currentPage: 100, updatedAtMs: 1000, hidden: false },
      { displayName: 'مخفي', completedDays: 7, currentPage: 500, updatedAtMs: 0, hidden: true },
      { displayName: 'سارة', completedDays: 4, currentPage: 120, updatedAtMs: 3000, hidden: false },
    ]

    const ranked = sortLiveLeaderboard(entries)

    expect(ranked.map((entry) => entry.displayName)).toEqual(['سارة', 'أحمد', 'بدر'])
    expect(ranked.map((entry) => entry.rank)).toEqual([1, 2, 3])
    expect(ranked.every((entry) => entry.hidden !== true)).toBe(true)
  })

  it('ranks a real reader dynamically ahead of tied mock fillers and crowns a Day-7 real finisher #1', () => {
    const mocks = getMockLeaderboardEntries(170)

    const withNewDay1Reader = mergeLiveAndMockLeaderboard(
      [
        {
          id: 'real-user-1',
          displayName: 'قارئ جديد',
          completedDays: 1,
          currentPage: 25,
          progressPercent: 15,
          finished: false,
          hidden: false,
          updatedAtMs: 1900000000000,
        },
      ],
      mocks,
      10,
    )

    expect(withNewDay1Reader).toHaveLength(10)
    const day1Entry = withNewDay1Reader.find((entry) => entry.id === 'real-user-1')
    expect(day1Entry).toBeTruthy()
    expect(day1Entry.rank).toBeLessThanOrEqual(9)

    const withDay7Finisher = mergeLiveAndMockLeaderboard(
      [
        {
          id: 'real-user-1',
          displayName: 'قارئ جديد',
          completedDays: 7,
          currentPage: 170,
          progressPercent: 100,
          finished: true,
          hidden: false,
          updatedAtMs: 1900000000000,
        },
      ],
      mocks,
      10,
    )

    expect(withDay7Finisher[0].id).toBe('real-user-1')
    expect(withDay7Finisher[0].rank).toBe(1)
  })

  it('retires all mock fillers once 10 real readers are present', () => {
    const mocks = getMockLeaderboardEntries(170)
    const tenReal = Array.from({ length: 10 }, (_, idx) => ({
      id: `real-${idx + 1}`,
      displayName: `قارئ ${idx + 1}`,
      completedDays: 1,
      currentPage: 25,
      hidden: false,
      updatedAtMs: 1000 + idx,
    }))

    const merged = mergeLiveAndMockLeaderboard(tenReal, mocks, 10)
    expect(merged).toHaveLength(10)
    expect(merged.every((entry) => entry.isMock === false)).toBe(true)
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
  it('provides exactly 10 ranked mock readers scaled dynamically to any book page count', () => {
    const landingEntries = getPreviewLandingEntries(210)

    expect(landingEntries).toHaveLength(10)
    expect(PREVIEW_CHALLENGE_ROUND.entries).toHaveLength(10)
    expect(landingEntries.map((entry) => entry.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(landingEntries[0].totalPages).toBe(210)
    expect(landingEntries[0].completedDays).toBe(6)
    expect(landingEntries[9].completedDays).toBe(1)

    for (let i = 1; i < landingEntries.length; i += 1) {
      expect(landingEntries[i - 1].completedDays).toBeGreaterThanOrEqual(
        landingEntries[i].completedDays,
      )
      expect(landingEntries[i - 1].currentPage).toBeGreaterThanOrEqual(
        landingEntries[i].currentPage,
      )
    }
  })

  it('provides 4 mock archived past rounds (weeks 1-4), sets active preview round to week 5, and ranks Muaz #3', () => {
    expect(PREVIEW_PAST_ROUNDS).toHaveLength(4)
    expect(PREVIEW_PAST_ROUNDS.map((r) => r.roundNumber)).toEqual([4, 3, 2, 1])
    expect(PREVIEW_CHALLENGE_ROUND.roundNumber).toBe(5)
    expect(PREVIEW_CHALLENGE_ROUND.entries[2].rank).toBe(3)
    expect(PREVIEW_CHALLENGE_ROUND.entries[2].name).toBe('معاذ الدليل')
    for (const round of PREVIEW_PAST_ROUNDS) {
      expect(round.book.title).toBeTruthy()
      expect(round.entries.length).toBeGreaterThanOrEqual(5)
    }
  })

  it('sanitizes Google Auth avatar URLs, extracts providerData fallback, and attaches owner photo to #3', () => {
    const valid = 'https://lh3.googleusercontent.com/a/ACg8ocSampleAvatar=s96-c'
    const validGgpht = 'https://lh3.ggpht.com/-abc123/photo.jpg'
    const validNested = 'https://lh3.a.googleusercontent.com/a-/ALV-UjSample=s96-c'

    expect(sanitizeGooglePhotoUrl(valid)).toBe(valid)
    expect(sanitizeGooglePhotoUrl(validGgpht)).toBe(validGgpht)
    expect(sanitizeGooglePhotoUrl(validNested)).toBe(validNested)
    expect(sanitizeGooglePhotoUrl('https://evil.example.com/pixel.png')).toBe('')
    expect(sanitizeGooglePhotoUrl('javascript:alert(1)')).toBe('')
    expect(sanitizeGooglePhotoUrl('')).toBe('')

    expect(resolveUserPhotoUrl({ photoURL: valid })).toBe(valid)
    expect(
      resolveUserPhotoUrl({
        photoURL: null,
        providerData: [{ providerId: 'google.com', photoURL: valid }],
      }),
    ).toBe(valid)
    expect(
      resolveUserPhotoUrl({
        photoURL: 'https://evil.example.com/avatar.png',
        providerData: [{ providerId: 'google.com', photoURL: validGgpht }],
      }),
    ).toBe(validGgpht)
    expect(resolveUserPhotoUrl(null)).toBe('')

    const withOwnerPhoto = getMockLeaderboardEntries(170, valid)
    expect(withOwnerPhoto[2].displayName).toBe('معاذ الدليل')
    expect(withOwnerPhoto[2].photoURL).toBe(valid)
    expect(withOwnerPhoto[0].photoURL).toBe('')
  })
})
