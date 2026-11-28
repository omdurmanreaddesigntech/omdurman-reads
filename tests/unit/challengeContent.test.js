import { describe, it, expect } from 'vitest'
import {
  buildSeasonLeaderboard,
  getChallengeData,
  parseChallengeRound,
  sortRoundEntries,
  validateChallengeRound,
} from '../../src/lib/challengeContent'

const ROUND_1_MD = `---
id: 2026-12-04-week-01
seasonId: season-1
roundNumber: 1
fridayDate: 2026-12-04
bookTitle: موسم الهجرة إلى الشمال
bookAuthor: الطيب صالح
totalPages: 170
status: published
---

ملخص الجولة الأولى من التحدي.

## الترتيب
| الاسم | الصفحة | الحالة | النقاط | السلسلة | الأوسمة |
| --- | --- | --- | --- | --- | --- |
| عمر خالد | 85 | قيد القراءة |  | 1 | - |
| سارة أحمد | 160 | أنهى الكتاب | 100 | 1 | أتمّ الكتاب |
| آمنة علي | 170 | finished | 100 | 1 | أتمّ الكتاب، قارئ مبكر |
`

const ROUND_2_MD = `---
id: 2026-12-11-week-02
seasonId: season-1
roundNumber: 2
fridayDate: 2026-12-11
bookTitle: عرس الزين
bookAuthor: الطيب صالح
totalPages: 120
status: published
---

## الترتيب
| الاسم | الصفحة | الحالة | النقاط | السلسلة | الأوسمة |
| --- | --- | --- | --- | --- | --- |
| سارة أحمد | 60 | reading | 50 | 2 | قارئ مثابر |
| عمر خالد | 120 | finished | 100 | 2 | أتمّ الكتاب |
| طارق حسن | 120 | finished | 100 | 1 | أتمّ الكتاب |
`

describe('parseChallengeRound', () => {
  it('parses Weekly Book metadata, Arabic aliases, fallback points, and clamps finished pages', () => {
    const round = parseChallengeRound(ROUND_1_MD, 'week-01.md')

    expect(round.id).toBe('2026-12-04-week-01')
    expect(round.roundNumber).toBe(1)
    expect(round.book).toEqual({
      title: 'موسم الهجرة إلى الشمال',
      author: 'الطيب صالح',
      totalPages: 170,
    })
    expect(round.summary).toEqual(['ملخص الجولة الأولى من التحدي.'])
    expect(round.entries).toHaveLength(3)

    // Finished entries come first and clamp to totalPages / 100%, sorted by Arabic name on ties.
    const sara = round.entries.find((e) => e.name === 'سارة أحمد')
    expect(sara.status).toBe('finished')
    expect(sara.currentPage).toBe(170)
    expect(sara.progressPercent).toBe(100)
    expect(sara.badges).toEqual(['أتمّ الكتاب'])

    // Blank points falls back to progressPercent (85 / 170 = 50%), '-' badges -> [].
    const omar = round.entries.find((e) => e.name === 'عمر خالد')
    expect(omar.status).toBe('reading')
    expect(omar.progressPercent).toBe(50)
    expect(omar.points).toBe(50)
    expect(omar.badges).toEqual([])
  })
})

describe('validateChallengeRound', () => {
  it('returns zero errors for a valid round', () => {
    const round = parseChallengeRound(ROUND_1_MD, 'week-01.md')
    expect(validateChallengeRound(round)).toEqual([])
  })

  it('catches missing book fields, invalid page bounds, unknown status, and duplicates', () => {
    const bad = parseChallengeRound(
      `---
id: bad-round
seasonId: season-1
roundNumber: 0
fridayDate: not-a-date
bookTitle: ""
totalPages: 100
---

## الترتيب
| الاسم | الصفحة | الحالة | النقاط | السلسلة | الأوسمة |
| --- | --- | --- | --- | --- | --- |
| سارة | 150 | paused | -5 | -1 | - |
| سارة | 20 | reading | 20 | 1 | - |
`,
      'bad.md',
    )

    const errors = validateChallengeRound(bad)
    expect(errors.some((e) => e.includes('roundNumber'))).toBe(true)
    expect(errors.some((e) => e.includes('fridayDate'))).toBe(true)
    expect(errors.some((e) => e.includes('bookTitle'))).toBe(true)
    expect(errors.some((e) => e.includes('unrecognized progress status'))).toBe(true)
    expect(errors.some((e) => e.includes('currentPage'))).toBe(true)
    expect(errors.some((e) => e.includes('duplicate participant'))).toBe(true)
  })
})

describe('sortRoundEntries and buildSeasonLeaderboard', () => {
  it('aggregates across multiple rounds and breaks ties deterministically', () => {
    const r1 = parseChallengeRound(ROUND_1_MD)
    const r2 = parseChallengeRound(ROUND_2_MD)

    // Pass newest-first to verify buildSeasonLeaderboard sorts chronologically for latest streak.
    const leaderboard = buildSeasonLeaderboard([r2, r1])

    // سارة أحمد: 100 + 50 = 150 pts, 1 book, streak 2
    // عمر خالد:  50 + 100 = 150 pts, 1 book, streak 2
    // آمنة علي:  100 pts, 1 book, streak 1
    // طارق حسن: 100 pts, 1 book, streak 1
    expect(leaderboard.map((s) => s.name)).toEqual([
      'سارة أحمد',
      'عمر خالد',
      'آمنة علي',
      'طارق حسن',
    ])
    expect(leaderboard[0]).toMatchObject({
      rank: 1,
      totalPoints: 150,
      booksFinished: 1,
      roundsParticipated: 2,
      currentStreak: 2,
      badges: ['أتمّ الكتاب', 'قارئ مثابر'],
    })
  })

  it('orders finished participants ahead of reading participants in a round', () => {
    const sorted = sortRoundEntries([
      { name: 'باسم', currentPage: 90, progressPercent: 90, status: 'reading', points: 90 },
      { name: 'أحمد', currentPage: 100, progressPercent: 100, status: 'finished', points: 100 },
    ])
    expect(sorted.map((e) => e.name)).toEqual(['أحمد', 'باسم'])
    expect(sorted.map((e) => e.rank)).toEqual([1, 2])
  })
})

describe('repository challenge content contract', () => {
  it('excludes _template.md and validates all published rounds and season metadata', () => {
    const data = getChallengeData()

    expect(data.season.id.trim()).not.toBe('')
    expect(data.season.title.trim()).not.toBe('')
    expect(data.season.scoringRules.length).toBeGreaterThan(0)

    for (const round of data.rounds) {
      expect(round.filePath).not.toMatch(/[/\\]_[^/\\]+$/)
      expect(validateChallengeRound(round)).toEqual([])
    }
  })
})
