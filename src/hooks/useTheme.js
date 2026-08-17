/**
 * useTheme
 *
 * Purpose:
 * Owns the site-wide theme state (navy "dark" by default, paper-white
 * "light") and persists the visitor's choice across reloads.
 *
 * Why it exists:
 * The theme must (a) apply to every route and every section, (b) survive a
 * reload, and (c) not flash the wrong theme on first paint. The choice is
 * mirrored onto <html data-theme="...">, which every color token reads
 * through CSS variables (the override lives in src/index.css). The same
 * localStorage key is read by the tiny pre-paint boot script in index.html
 * (CSP-hash-pinned in public/_headers), so the attribute is already set
 * before the first paint - React just re-applies the same value.
 *
 * Used by:
 * ThemeToggle.jsx
 *
 * Data:
 * localStorage key `omdurman-reads-theme` (the single source of truth;
 * kept in sync with the boot script in index.html) - "light" | "dark".
 */
import { useCallback, useEffect, useState } from 'react'

export const THEME_KEY = 'omdurman-reads-theme'
const LIGHT_META_COLOR = '#FDFDFF'
const DARK_META_COLOR = '#0B357C'

function readStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

/** Mirrors the theme onto <html> and the browser-chrome color meta. */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  const meta = document.getElementById('theme-color')
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? LIGHT_META_COLOR : DARK_META_COLOR)
  }
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function useTheme() {
  const [theme, setTheme] = useState(readStoredTheme)

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Private mode / quota exceeded: the in-memory theme still works.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light'
    const apply = () => setTheme(next)

    // Page-turn transition is opt-in: only when the browser supports the
    // View Transition API AND the visitor hasn't asked for reduced motion.
    // Otherwise flip instantly.
    const canTransition =
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion()

    if (!canTransition) {
      apply()
      return
    }

    // `background-attachment: fixed` can glitch inside a transition
    // snapshot, so the vignette scrolls for the ~350ms of the animation
    // (see html.theme-transitioning in index.css).
    document.documentElement.classList.add('theme-transitioning')
    try {
      const transition = document.startViewTransition(apply)
      transition.finished
        .finally(() => {
          document.documentElement.classList.remove('theme-transitioning')
        })
        .catch(() => {}) // `finished` can reject when a transition is interrupted
    } catch {
      // A transition may be refused mid-flight (e.g. a rapid double click
      // on the toggle) - settle on the final theme directly.
      document.documentElement.classList.remove('theme-transitioning')
      apply()
    }
  }, [theme])

  return { theme, toggleTheme }
}
