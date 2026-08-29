import { describe, it, expect } from 'vitest'
import offices from '../../src/data/offices.json'
import initiative from '../../src/data/initiative.json'
import legal from '../../src/data/legal.json'

/**
 * Data-contract tests: the gates check code quality, not data integrity.
 * These catch the regressions that matter for this site - an office losing
 * its copy, a broken nav id, a legal page without a path - before they
 * reach production.
 */

describe('offices.json contract', () => {
  it('has exactly 10 offices', () => {
    expect(offices.items).toHaveLength(10)
  })

  it('has unique ids and non-empty names', () => {
    const ids = offices.items.map((office) => office.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const office of offices.items) {
      expect(office.name.trim(), office.id).not.toBe('')
    }
  })

  it('every office has official copy in details[]', () => {
    for (const office of offices.items) {
      expect(office.details.length, office.id).toBeGreaterThan(0)
    }
  })
})

describe('initiative.json contract', () => {
  it('hero has a headline and a join CTA label', () => {
    expect(initiative.hero.headline.trim()).not.toBe('')
    expect(initiative.hero.ctaLabel.trim()).not.toBe('')
  })

  it('navigation items have unique ids and non-empty labels', () => {
    const ids = initiative.navigation.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const item of initiative.navigation) {
      expect(item.label.trim()).not.toBe('')
    }
  })
})

describe('legal.json contract', () => {
  it('every legal page has a non-empty path and a label', () => {
    for (const page of legal.pages) {
      // Paths are intentionally slash-less (e.g. "privacy"): App.jsx uses
      // them as relative React Router paths resolved at the root.
      expect(page.path.trim(), page.id).not.toBe('')
      expect(page.label.trim(), page.id).not.toBe('')
    }
  })
})