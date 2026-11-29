import { describe, it, expect } from 'vitest'
import { buildPageCategories, calculateReadingPace } from '../../src/lib/readingPace'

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

describe('buildPageCategories', () => {
  it('divides pages into 4 contiguous quarters and tracks completed, current, and upcoming stages', () => {
    const categories = buildPageCategories(120, 45)

    expect(categories).toEqual([
      {
        id: 'quarter-1',
        index: 0,
        targetPercent: 25,
        startPage: 1,
        endPage: 30,
        pageCount: 30,
        status: 'completed',
      },
      {
        id: 'quarter-2',
        index: 1,
        targetPercent: 50,
        startPage: 31,
        endPage: 60,
        pageCount: 30,
        status: 'current',
      },
      {
        id: 'quarter-3',
        index: 2,
        targetPercent: 75,
        startPage: 61,
        endPage: 90,
        pageCount: 30,
        status: 'upcoming',
      },
      {
        id: 'quarter-4',
        index: 3,
        targetPercent: 100,
        startPage: 91,
        endPage: 120,
        pageCount: 30,
        status: 'upcoming',
      },
    ])
  })

  it('partitions non-divisible page counts contiguously so all pages are covered once', () => {
    const categories = buildPageCategories(250, 126)

    expect(categories.map((c) => [c.startPage, c.endPage])).toEqual([
      [1, 63],
      [64, 125],
      [126, 188],
      [189, 250],
    ])
    expect(categories.reduce((sum, c) => sum + c.pageCount, 0)).toBe(250)
    expect(categories.map((c) => c.status)).toEqual([
      'completed',
      'completed',
      'current',
      'upcoming',
    ])
  })

  it('marks all 4 categories completed when reaching totalPages', () => {
    const categories = buildPageCategories(180, 180)
    expect(categories.every((c) => c.status === 'completed')).toBe(true)
  })

  it('returns an empty list for zero or invalid totalPages', () => {
    expect(buildPageCategories(0, 10)).toEqual([])
    expect(buildPageCategories(-20, 5)).toEqual([])
  })
})
