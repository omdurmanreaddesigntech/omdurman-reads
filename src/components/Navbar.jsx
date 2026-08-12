/**
 * Navbar
 *
 * Purpose:
 * Sticky site header with the brand, section navigation, and a mobile menu.
 *
 * Why it exists:
 * Navigation is the only stateful component: it owns the mobile menu's
 * open/close state and renders the same nav items from one source
 * (initiative.navigation) in both desktop and mobile variants.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.navigation` (src/data/initiative.json) — each item has
 * an anchor `id` and an Arabic `label`.
 *
 * Accessibility:
 * The mobile toggle is a real button (keyboard operable) with
 * aria-expanded/aria-controls, the panel closes on Escape and on link
 * selection, and the panel is removed from the DOM when closed so closed
 * links are not focusable.
 */
import { useEffect, useState } from 'react'
import initiative from '../data/initiative.json'
import BrandLogo from './BrandLogo'

const navigation = initiative.navigation

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Close the mobile menu on Escape so keyboard users are never trapped
  // inside an open panel.
  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-border-soft bg-background/90 backdrop-blur">
      <nav
        aria-label="التنقل الرئيسي"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3"
      >
        <a
          href="#top"
          className="text-h3 font-bold text-foreground transition-colors hover:text-primary"
        >
          <BrandLogo />
        </a>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-7 lg:flex">
          {navigation.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-sm font-medium text-muted-ink transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="primary-menu"
          aria-label={isMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card text-foreground transition-colors hover:bg-muted-surface lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            {isMenuOpen ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {isMenuOpen && (
        <div id="primary-menu" className="border-t border-border-soft lg:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-6 py-4">
            {navigation.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setIsMenuOpen(false)}
                  className="block rounded-card px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted-surface"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
