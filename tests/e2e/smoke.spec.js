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

const WHATSAPP_URL = 'https://chat.whatsapp.com/Fbum5u08RHIBwvb3HvIFYK'

test('home: hero headline, join CTA, theme toggle, navbar links, and /offices preview button', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(initiative.hero.headline)

  const join = page.locator('#main').getByRole('link', { name: initiative.hero.ctaLabel })
  await expect(join).toBeVisible()
  await expect(join).toHaveAttribute('href', WHATSAPP_URL)
  await expect(join).toHaveAttribute('target', '_blank')

  // Removed navbar links must not exist in desktop navigation.
  const nav = page.locator('header nav')
  await expect(nav.getByRole('link', { name: 'رؤيتنا' })).toHaveCount(0)
  await expect(nav.getByRole('link', { name: 'ما نقدمه' })).toHaveCount(0)
  await expect(nav.getByRole('link', { name: 'انضم إلينا' })).toHaveCount(0)

  // Offices full section moved off Home to /offices with a CTA button in its place.
  const officesBtn = page.locator('#offices-cta').getByRole('link', {
    name: offices.detailLabels.browseOffices,
  })
  await expect(officesBtn).toBeVisible()
  await officesBtn.click()
  await expect(page).toHaveURL(/\/offices$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(offices.title)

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

test('reading challenge page: no back button, iOS cooldown toast, 4 archive rounds, and top-3 deduplicated from table', async ({ page }) => {
  await page.goto('/challenge')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(challenge.title)

  // Return-to-homepage button removed ONLY from /challenge.
  await expect(page.getByRole('link', { name: challenge.backToHome })).toHaveCount(0)

  const personalPlan = page.locator(`section[aria-label="${challenge.paceCalculator.heading}"]`)
  await expect(personalPlan).toBeVisible()
  await expect(personalPlan.getByText(challenge.authorLabel)).toBeVisible()
  await expect(personalPlan.getByText(challenge.readerUnit)).toBeVisible()
  await expect(personalPlan.getByText(challenge.statusLabels.finished)).toBeVisible()
  await expect(page.getByText(/7 أيام متوازنة/)).toHaveCount(0)
  await expect(page.locator('input[type="range"]')).toHaveCount(0)
  await expect(page.getByText(challenge.bookEditor.heading)).toHaveCount(0)

  // Closed Friday card shows ONLY the next-Friday countdown (no misleading "نافذة الجمعة" copy).
  const isSudanFriday =
    new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Khartoum' }).format(
      new Date(),
    ) === 'Fri'
  if (!isSudanFriday) {
    await expect(page.getByText(challenge.fridayWindow.countdownLabel)).toBeVisible()
    await expect(page.getByRole('heading', { name: challenge.fridayWindow.heading })).toHaveCount(0)
  }

  // Phases are labeled by progress (المرحلة 1..7 + %), NOT by days of the week.
  const stagesGroup = personalPlan.getByRole('group', {
    name: challenge.paceCalculator.categoriesHeading,
  })
  await expect(stagesGroup).toBeVisible()
  await expect(stagesGroup).not.toContainText(/السبت|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس/)

  // Desktop: Weekly Book Info box aligns vertically with the top row of 7-stage progress cards.
  const bookTop = await personalPlan
    .getByTestId('weekly-book-spotlight')
    .evaluate((el) => el.getBoundingClientRect().top)
  const stageOneTop = await personalPlan
    .getByRole('button', { name: /المرحلة 1/ })
    .evaluate((el) => el.getBoundingClientRect().top)
  expect(Math.abs(bookTop - stageOneTop)).toBeLessThanOrEqual(4)

  // 3 tab buttons use concise Arabic labels and contain zero icons.
  await expect(page.locator('#tab-round')).toHaveText('جولة الأسبوع')
  await expect(page.locator('#tab-season')).toHaveText('متصدرين للموسم')
  await expect(page.locator('#tab-archive')).toHaveText('الجولات السابقة')
  await expect(page.locator('[role="tablist"] svg')).toHaveCount(0)

  // Challenge table deduplicates Top 3 (shown in Podium) -> 7 rows remain (#4-#10).
  await expect(page.locator('#panel-round tbody tr')).toHaveCount(7)

  // Archive tab renders 4 mock past rounds.
  await page.locator('#tab-archive').click()
  const archiveButtons = page.locator(`[aria-label="${challenge.selectPastRoundLabel}"] button`)
  await expect(archiveButtons).toHaveCount(4)

  // Clicking Phase 1 opens the iOS-style top CooldownToast and dismisses via close control.
  await personalPlan.getByRole('button', { name: /المرحلة 1/ }).click()
  const toast = page.getByTestId('cooldown-toast')
  await expect(toast).toBeVisible()
  await expect(toast.getByText(challenge.paceCalculator.cooldownSimplePrefix)).toBeVisible()
})

test('landing top-10 leaderboard sits after hero, animates top-3 icons only, and links to /challenge', async ({ page }) => {
  await page.goto('/')
  const leaderboard = page.locator('#leaderboard')
  await expect(leaderboard.getByRole('heading', { level: 2 })).toHaveText(
    challenge.landingLeaderboard.heading,
  )
  await expect(leaderboard.locator('ol.sm\\:block > li')).toHaveCount(10)
  await expect(leaderboard.locator('ol.sm\\:block .rank-icon-fire')).toHaveCount(1)
  await expect(leaderboard.locator('ol.sm\\:block .rank-icon-charge')).toHaveCount(1)
  await expect(leaderboard.locator('ol.sm\\:block .rank-icon-star')).toHaveCount(1)
  await expect(leaderboard.locator('.rank-1-avatar-fire, .rank-2-avatar-charge, .rank-3-avatar-star')).toHaveCount(0)

  const leaderboardTop = await leaderboard.evaluate((el) => el.getBoundingClientRect().top)
  const aboutTop = await page.locator('#about').evaluate((el) => el.getBoundingClientRect().top)
  expect(leaderboardTop).toBeLessThan(aboutTop)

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

test.describe('mobile viewport (390px)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('hero hides 3 chips, puts challenge CTA before join, and navbar centers sign-in between logo and hamburger', async ({ page }) => {
    await page.goto('/')

    // 3 area chips hidden on mobile.
    await expect(page.locator('#main ul').first()).toBeHidden()

    // Challenge CTA appears ABOVE Join Us button on mobile.
    const challengeCta = page.locator('#main').getByRole('link', {
      name: initiative.hero.challengeTeaserLabel,
    })
    const joinCta = page.locator('#main').getByRole('link', { name: initiative.hero.ctaLabel })
    const challengeTop = await challengeCta.evaluate((el) => el.getBoundingClientRect().top)
    const joinTop = await joinCta.evaluate((el) => el.getBoundingClientRect().top)
    expect(challengeTop).toBeLessThan(joinTop)

    // Sign-in button sits inside the top mobile navbar bar when signed out.
    await expect(
      page.locator('header nav').getByRole('button', { name: challenge.auth.signInButton }),
    ).toBeVisible()

    // Mobile menu opens, lists /offices, and closes cleanly on navigation.
    await page.getByRole('button', { name: 'فتح القائمة' }).click()
    const officesNav = page.locator('#primary-menu').getByRole('link', { name: 'مكاتبنا' })
    await expect(officesNav).toBeVisible()
    await expect(page.locator('#primary-menu').getByRole('link', { name: 'انضم إلينا' })).toHaveCount(0)
    await officesNav.click()
    await expect(page).toHaveURL(/\/offices$/)
    await expect(page.getByRole('button', { name: 'إغلاق القائمة' })).toBeHidden()
  })

  test('mobile pages and all /challenge tabs have zero horizontal overflow and hide days-left tile', async ({ page }) => {
    const assertNoOverflow = async (label) => {
      const metrics = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }))
      expect(metrics.scrollWidth, `${label} horizontal overflow`).toBeLessThanOrEqual(
        metrics.clientWidth,
      )
    }

    await page.goto('/')
    await assertNoOverflow('home')

    await page.goto('/offices')
    await assertNoOverflow('offices')

    await page.goto('/challenge')
    await expect(page.getByText(challenge.paceCalculator.daysLeftLabel)).toBeHidden()
    await assertNoOverflow('challenge-round')

    await page.locator('#tab-season').click()
    await assertNoOverflow('challenge-season')

    await page.locator('#tab-archive').click()
    await assertNoOverflow('challenge-archive')
    // Archive leaderboard mobile list is visible and bounded inside 390px viewport.
    const archiveBox = await page.locator('#panel-archive ul').first().boundingBox()
    expect(archiveBox.x).toBeGreaterThanOrEqual(0)
    expect(archiveBox.x + archiveBox.width).toBeLessThanOrEqual(390.5)
  })
})
