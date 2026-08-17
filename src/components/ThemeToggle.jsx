/**
 * ThemeToggle
 *
 * Purpose:
 * The night/day switch ("الليل / النهار"): toggles the whole site between
 * the navy theme (default) and the paper-white theme.
 *
 * Why it exists:
 * A reading community has two moods - a quiet library at night (navy) and a
 * bright reading room (paper white). The button shows a sun while the site
 * is navy (clicking brings the light) and a moon while it is paper
 * (clicking brings the night); the two icons crossfade on switch. A small
 * Arabic label appears on hover/focus so the state is never communicated by
 * color alone (WCAG 1.4.1). The flip itself animates as a book-like page
 * turn via the View Transition API (see useTheme.js).
 *
 * Used by:
 * Navbar.jsx
 *
 * Data:
 * useTheme (src/hooks/useTheme.js) - localStorage-backed, applied on <html>.
 *
 * Accessibility:
 * A real button (keyboard operable) with `aria-pressed` reflecting the
 * current state and an `aria-label` describing the action it will perform
 * ("switch to light/dark"). The icons are purely decorative (aria-hidden);
 * the label chip is pointer-events-none so it never blocks clicks.
 */
import useTheme from '../hooks/useTheme'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isLight}
      aria-label={isLight ? 'التبديل إلى الوضع الداكن' : 'التبديل إلى الوضع الفاتح'}
      className="group relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card text-foreground transition-colors hover:bg-muted-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="relative block h-5 w-5" aria-hidden="true">
        {/* Sun: visible on navy (clicking it brings the light). */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`absolute inset-0 transition-opacity duration-300 ${
            isLight ? 'opacity-0' : 'opacity-100'
          }`}
          focusable="false"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        {/* Moon: visible on paper (clicking it brings the night). */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute inset-0 transition-opacity duration-300 ${
            isLight ? 'opacity-100' : 'opacity-0'
          }`}
          focusable="false"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>

      {/* Label chip: grows toward the page interior (start-full) so it never
       * spills off-screen at the inline end of the bar; shown on hover and
       * on keyboard focus. */}
      <span className="pointer-events-none absolute start-full top-1/2 z-10 ms-2 w-max -translate-y-1/2 whitespace-nowrap rounded-card bg-background px-2 py-1 text-xs font-bold text-foreground opacity-0 shadow-card ring-1 ring-border-soft transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        {isLight ? 'الوضع الداكن' : 'الوضع الفاتح'}
      </span>
    </button>
  )
}
