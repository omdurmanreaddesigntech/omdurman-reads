import { defineConfig, devices } from '@playwright/test'

/**
 * On-demand performance diagnostics (not part of the CI smoke suite):
 *   npx playwright test --config=playwright.perf.config.js
 * Same production-build webServer as the main config, but only discovers
 * tests/perf.
 */
export default defineConfig({
  testDir: './tests/perf',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:4173',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
})