import { defineConfig } from 'vitest/config'

/**
 * Vitest configuration.
 *
 * Why it exists:
 * Restricts unit tests to tests/unit so the Playwright e2e specs
 * (tests/e2e, which run in Node via Playwright's own loader) are never
 * picked up by `vitest run`. Pure-logic tests run in the node environment
 * - no DOM needed for site.js / data-contract assertions.
 */
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
})