import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

// Data is read via readFileSync (not import) so the spec runs identically
// under Playwright's Node loader regardless of JSON-import support.
const initiative = JSON.parse(
  readFileSync(new URL('../../src/data/initiative.json', import.meta.url), 'utf8'),
)
const offices = JSON.parse(
  readFileSync(new URL('../../src/data/offices.json', import.meta.url), 'utf8'),
)
const legal = JSON.parse(
  readFileSync(new URL('../../src/data/legal.json', import.meta.url), 'utf8'),
)
const gallery = JSON.parse(
  readFileSync(new URL('../../src/data/gallery.json', import.meta.url), 'utf8'),
)
const challenge = JSON.parse(
  readFileSync(new URL('../../src/data/challenge.json', import.meta.url), 'utf8'),
)

// Mirrors src/config/site.js (which imports image assets and cannot be
// imported in Node). If the URL changes, this test fails loudly.
const WHATSAPP_URL = 'https://chat.whatsapp.com/Fbum5u08RHIBwvb3HvIFYK'

test('home: hero headline, join CTA, and theme toggle', async ({ page }) => {
  await page.goto('/')

  // Single h1, the initiative name.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(initiative.hero.headline)

  // The hero join CTA is a real WhatsApp link on every breakpoint. Scoped
  // to #main: the nav also has an "انضم إلينا" scroll-link to #join.
  const join = page.locator('#main').getByRole('link', { name: initiative.hero.ctaLabel })
  await expect(join).toBeVisible()
  await expect(join).toHaveAttribute('href', WHATSAPP_URL)
  await expect(join).toHaveAttribute('target', '_blank')

  // Theme toggle flips the html data-theme attribute.
  const theme = page.getByRole('button', { name: /التبديل إلى الوضع/ })
  const before = await page.locator('html').getAttribute('data-theme')
  await theme.click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before)
})

test('every office detail page renders its name and copy', async ({ page }) => {
  for (const office of offices.items) {
    await page.goto(`/offices/${office.id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(office.name)
    // Detail blocks render as h2 headings - proves the copy is present.
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible()
  }
})

test('every legal page renders its label', async ({ page }) => {
  for (const pageDef of legal.pages) {
    await page.goto(pageDef.path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pageDef.label)
  }
})

test('unknown routes render the not-found page', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(initiative.notFound.title)
})

test('reading challenge page renders personal plan, 4 page categories, friday window, and theme toggle', async ({ page }) => {
  await page.goto('/challenge')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(challenge.title)
  await expect(page.getByText(challenge.paceCalculator.heading)).toBeVisible()
  await expect(page.getByText(challenge.paceCalculator.categoriesHeading)).toBeVisible()
  await expect(page.getByText(challenge.fridayWindow.heading)).toBeVisible()

  const theme = page.getByRole('button', { name: /التبديل إلى الوضع/ })
  const before = await page.locator('html').getAttribute('data-theme')
  await theme.click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before)
})

test('landing top-10 leaderboard section renders and links to /challenge', async ({ page }) => {
  await page.goto('/')
  const leaderboard = page.locator('#leaderboard')
  await expect(leaderboard.getByRole('heading', { level: 2 })).toHaveText(
    challenge.landingLeaderboard.heading,
  )
  const cta = leaderboard.getByRole('link', { name: challenge.landingLeaderboard.ctaLabel })
  await expect(cta).toBeVisible()
  await cta.click()
  await expect(page).toHaveURL(/\/challenge$/)
})

test('gallery preview links to dedicated gallery page', async ({ page }) => {
  await page.goto('/')
  const galleryLink = page.locator('#gallery').getByRole('link', { name: gallery.previewViewAll })
  await expect(galleryLink).toBeVisible()
  await galleryLink.click()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(gallery.title)
})

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('opens, exposes the WhatsApp join item, and closes on click', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'فتح القائمة' }).click()

    // Scoped to the menu panel: the hero and JoinUs CTAs share the same
    // WhatsApp href and are visible on this viewport too.
    const joinLink = page.locator('#primary-menu').locator(`a[href="${WHATSAPP_URL}"]`)
    await expect(joinLink).toBeVisible()

    // Clicking the join item opens WhatsApp in a new tab and closes the menu.
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      joinLink.click(),
    ])
    expect(popup.url()).toBe(WHATSAPP_URL)
    await expect(page.getByRole('button', { name: 'إغلاق القائمة' })).toBeHidden()
  })
})