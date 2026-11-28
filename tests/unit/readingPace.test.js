import { describe, it, expect } from 'vitest'
import { calculateReadingPace } from '../../src/lib/readingPace'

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
