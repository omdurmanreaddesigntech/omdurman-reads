/**
 * Font preload
 *
 * Purpose:
 * Requests the two hero-critical font weights (body 400 + display 700) as
 * early as possible so the first paint is not blocked on late font arrival.
 *
 * Why it exists:
 * The build hashes font filenames, so a static <link rel="preload"> in
 * index.html would break on every font update. Importing the .woff2 files
 * via Vite's `?url` suffix yields the hashed URLs at build time, and the
 * preload links are injected here.
 *
 * Used by:
 * main.jsx (imported once at startup).
 */
import bodyFontUrl from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2?url'
import displayFontUrl from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2?url'

// Only the hero-critical weights are preloaded. The 500 face (nav, badges)
// is imported by main.jsx for its font-face declaration but not preloaded:
// first paint does not need it, so preloading would waste bandwidth. The
// @fontsource stylesheets themselves declare `font-display: swap`.
const fontUrls = [bodyFontUrl, displayFontUrl]

for (const href of fontUrls) {
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'font'
  link.type = 'font/woff2'
  link.crossOrigin = 'anonymous'
  link.href = href
  document.head.appendChild(link)
}
