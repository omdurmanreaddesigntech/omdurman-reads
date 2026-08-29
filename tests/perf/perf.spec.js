import { test } from '@playwright/test'

/**
 * Performance diagnostic (on-demand, not part of the CI smoke suite):
 *   npx playwright test tests/perf
 * Measures real load metrics against the production build (vite preview
 * via the webServer hook) and prints a report. No assertions - this is a
 * measurement tool, not a gate.
 */
test('performance report', async ({ page }) => {
  // addInitScript runs in the new document before any page script, so the
  // observer survives the goto navigation (evaluate would be destroyed).
  await page.addInitScript(() => {
    window.__lcp = new Promise((resolve) => {
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        resolve(entries[entries.length - 1]?.startTime ?? null)
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    })
  })

  const responseHeaders = {}
  page.on('response', (res) => {
    const url = res.url().replace('http://localhost:4173', '')
    if (url === '/' || /\.(js|css|woff2|webp|jpeg)$/.test(url)) {
      responseHeaders[url] = res.headers()['cache-control'] ?? 'none'
    }
  })

  await page.goto('/', { waitUntil: 'networkidle' })
  const lcp = await page.evaluate(() => window.__lcp)

  const report = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0]
    const resources = performance.getEntriesByType('resource')
    const paint = performance.getEntriesByType('paint')
    const fcp = paint.find((p) => p.name === 'first-contentful-paint')?.startTime ?? null
    const transferSize =
      resources.reduce((s, r) => s + (r.transferSize || 0), 0) + (nav.transferSize || 0)
    return {
      fcpMs: Math.round(fcp),
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadEventMs: Math.round(nav.loadEventEnd),
      transferSizeBytes: transferSize,
      requestCount: resources.length + 1,
      resources: resources
        .map((r) => ({
          name: r.name.replace('http://localhost:4173', ''),
          size: r.transferSize || 0,
          durationMs: Math.round(r.duration),
        }))
        .sort((a, b) => b.size - a.size),
    }
  })

  console.log('=== PERFORMANCE REPORT ===')
  console.log(`LCP: ${Math.round(lcp)}ms`)
  console.log(`FCP: ${report.fcpMs}ms`)
  console.log(`DOMContentLoaded: ${report.domContentLoadedMs}ms`)
  console.log(`Load: ${report.loadEventMs}ms`)
  console.log(`Transfer: ${(report.transferSizeBytes / 1024).toFixed(1)} kB across ${report.requestCount} requests`)
  console.log('--- resources by size ---')
  for (const r of report.resources) {
    console.log(`${(r.size / 1024).toFixed(1).padStart(8)} kB  ${r.durationMs.toString().padStart(4)}ms  ${r.name}`)
  }
  console.log('--- cache-control headers ---')
  for (const [url, header] of Object.entries(responseHeaders)) {
    console.log(`${header.padEnd(40)} ${url}`)
  }
})