import { describe, it, expect } from 'vitest'
import {
  buildPageCategories,
  calculateReadingPace,
  formatCooldownClock,
  getHonestyCooldownState,
  getMaxAllowedPageForNextStep,
  getStageEndPage,
  HONESTY_COOLDOWN_MS,
  inferCompletedDaysFromPage,
  resolveAnchoredProgress,
  TOTAL_READING_DAYS,
} from '../../src/lib/readingPace'

const DAY_MS = 24 * 60 * 60 * 1000

describe('calculateReadingPace', () => {
  it('computes progress percentage, remaining pages, and daily goal before Friday', () => {
    const result = calculateReadingPace({
      currentPage: 50,
      totalPages: 200,
      msUntilFriday: 3 * DAY_MS,
      isFridayOpen: false,
    })

    expect(result).toEqual({
      safeTotalPages: 200,
      safeCurrentPage: 50,
      remainingPages: 150,
      progressPercent: 25,
      daysLeft: 3,
      pagesPerDay: 50,
      isComplete: false,
    })
  })

  it('sets daysLeft to 1 when Friday Window is open', () => {
    const result = calculateReadingPace({
      currentPage: 120,
      totalPages: 170,
      msUntilFriday: 6 * 60 * 60 * 1000,
      isFridayOpen: true,
    })

    expect(result.daysLeft).toBe(1)
    expect(result.remainingPages).toBe(50)
    expect(result.pagesPerDay).toBe(50)
    expect(result.isComplete).toBe(false)
  })

  it('marks complete and clamps currentPage when reaching or exceeding totalPages', () => {
    const result = calculateReadingPace({
      currentPage: 250,
      totalPages: 170,
      msUntilFriday: 2 * DAY_MS,
      isFridayOpen: false,
    })

    expect(result.safeCurrentPage).toBe(170)
    expect(result.remainingPages).toBe(0)
    expect(result.progressPercent).toBe(100)
    expect(result.pagesPerDay).toBe(0)
    expect(result.isComplete).toBe(true)
  })

  it('handles zero or negative inputs gracefully without NaN', () => {
    const result = calculateReadingPace({
      currentPage: -10,
      totalPages: 0,
      msUntilFriday: -100,
      isFridayOpen: false,
    })

    expect(result).toEqual({
      safeTotalPages: 0,
      safeCurrentPage: 0,
      remainingPages: 0,
      progressPercent: 0,
      daysLeft: 1,
      pagesPerDay: 0,
      isComplete: false,
    })
  })
})

describe('buildPageCategories (7 balanced weekly days)', () => {
  it('divides an exact multiple of 7 (140 pages) into 7 equal 20-page days', () => {
    const categories = buildPageCategories(140, 45, 2)

    expect(categories).toHaveLength(TOTAL_READING_DAYS)
    expect(categories.map((c) => [c.startPage, c.endPage])).toEqual([
      [1, 20],
      [21, 40],
      [41, 60],
      [61, 80],
      [81, 100],
      [101, 120],
      [121, 140],
    ])
    expect(categories.map((c) => c.status)).toEqual([
      'completed',
      'completed',
      'current',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ])
  })

  it('partitions non-divisible page counts (170 pages) evenly within 1 page per day', () => {
    const categories = buildPageCategories(170, 50)

    expect(categories.map((c) => [c.startPage, c.endPage])).toEqual([
      [1, 25],
      [26, 50],
      [51, 74],
      [75, 98],
      [99, 122],
      [123, 146],
      [147, 170],
    ])
    expect(categories.reduce((sum, c) => sum + c.pageCount, 0)).toBe(170)
    expect(categories.map((c) => c.status)).toEqual([
      'completed',
      'completed',
      'current',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ])
  })

  it('handles minimum allowed book size (10 pages) with at least 1 page per day', () => {
    const categories = buildPageCategories(10, 0, 0)
    expect(categories).toHaveLength(7)
    expect(categories.every((c) => c.pageCount >= 1)).toBe(true)
    expect(categories.reduce((sum, c) => sum + c.pageCount, 0)).toBe(10)
  })

  it('marks all 7 categories completed when reaching 7 completedDays or totalPages', () => {
    const categories = buildPageCategories(170, 170, 7)
    expect(categories.every((c) => c.status === 'completed')).toBe(true)
  })

  it('returns an empty list for zero or invalid totalPages', () => {
    expect(buildPageCategories(0, 10)).toEqual([])
    expect(buildPageCategories(-20, 5)).toEqual([])
  })
})

describe('resolveAnchoredProgress (preserving progress across book/page edits)', () => {
  it('preserves completedDays when totalPages increases (140 -> 210) or decreases (210 -> 100)', () => {
    const afterIncrease = resolveAnchoredProgress({
      completedDays: 3,
      currentPage: 60,
      totalPages: 210,
    })
    expect(afterIncrease.completedDays).toBe(3)
    expect(afterIncrease.currentPage).toBe(getStageEndPage(3, 210))
    expect(afterIncrease.currentPage).toBe(90)
    expect(afterIncrease.finished).toBe(false)

    const afterDecrease = resolveAnchoredProgress({
      completedDays: 3,
      currentPage: 90,
      totalPages: 100,
    })
    expect(afterDecrease.completedDays).toBe(3)
    expect(afterDecrease.currentPage).toBe(getStageEndPage(3, 100))
    expect(afterDecrease.finished).toBe(false)
  })

  it('infers completedDays cleanly for legacy documents lacking completedDays', () => {
    expect(inferCompletedDaysFromPage(0, 170)).toBe(0)
    expect(inferCompletedDaysFromPage(25, 170)).toBe(1)
    expect(inferCompletedDaysFromPage(49, 170)).toBe(1)
    expect(inferCompletedDaysFromPage(50, 170)).toBe(2)
    expect(inferCompletedDaysFromPage(170, 170)).toBe(7)
  })
})

describe('4-hour honesty cooldown and stage ceiling', () => {
  it('unlocks Day 1 immediately when no prior progress exists', () => {
    const state = getHonestyCooldownState({
      lastProgressAtMs: 0,
      completedDays: 0,
      currentPage: 0,
      nowMs: 1_000_000,
    })

    expect(state.isLocked).toBe(false)
    expect(state.remainingMs).toBe(0)
    expect(state.nextUnlockableDay).toBe(1)
    expect(getMaxAllowedPageForNextStep(0, 170)).toBe(25)
  })

  it('locks the next stage for exactly 4 hours after logging progress, then unlocks same day', () => {
    const startMs = 1_700_000_000_000
    const oneHourLater = startMs + 60 * 60 * 1000
    const locked = getHonestyCooldownState({
      lastProgressAtMs: startMs,
      completedDays: 1,
      currentPage: 25,
      nowMs: oneHourLater,
    })

    expect(locked.isLocked).toBe(true)
    expect(locked.nextUnlockableDay).toBe(2)
    expect(formatCooldownClock(locked.countdown)).toBe('03:00:00')
    expect(getMaxAllowedPageForNextStep(1, 170)).toBe(50)

    const fourHoursLater = startMs + HONESTY_COOLDOWN_MS
    const unlocked = getHonestyCooldownState({
      lastProgressAtMs: startMs,
      completedDays: 1,
      currentPage: 25,
      nowMs: fourHoursLater,
    })

    expect(unlocked.isLocked).toBe(false)
    expect(unlocked.remainingMs).toBe(0)
    expect(unlocked.nextUnlockableDay).toBe(2)
  })

  it('never locks after all 7 stages are completed', () => {
    const now = 1_700_000_000_000
    const state = getHonestyCooldownState({
      lastProgressAtMs: now - 1000,
      completedDays: 7,
      currentPage: 170,
      nowMs: now,
    })
    expect(state.isLocked).toBe(false)
  })
})
