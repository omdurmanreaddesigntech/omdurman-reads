/**
 * Navbar
 *
 * Purpose:
 * Fixed (overlay) site header with the brand, section navigation, a desktop
 * join CTA, and a mobile menu.
 *
 * Why it exists:
 * Navigation is the only stateful component: it owns the mobile menu's
 * open/close state and renders the same nav items from one source
 * (initiative.navigation). The header starts transparent over the hero
 * and becomes a frosted glass bar (translucent, heavy blur + saturation)
 * on scroll; while the mobile menu is open it turns more opaque so the
 * panel stays readable over the page beneath it.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.navigation` (src/data/initiative.json)  -  each item has
 * an anchor `id` and an Arabic `label`. The desktop CTA reuses
 * `initiative.hero.ctaLabel` and scrolls to the #join section (the official
 * WhatsApp link is still pending). The brand slot renders the official
 * logo via BrandLogo (asset configured in src/config/site.js), sized h-10
 * here so the 3:2 JPEG stays compact in the fixed bar; BrandLogo frames it
 * in a white chip so the two-tone banner stays legible on the dark bar.
 *
 * Routing (see App.jsx):
 * Nav items are Router links of the form "/#<id>" so they work from any
 * route: from the landing page they keep the current scroll behavior, and
 * from a detail page (e.g. /offices/:id) they return home and scroll to the
 * section (ScrollManager in App.jsx does the scrolling). The brand links to
 * "/". The scroll-spy only makes sense on the landing page (sections only
 * exist there), so it is gated on `pathname === "/"` and resets the active
 * item on detail pages.
 *
 * Accessibility:
 * The mobile toggle is a real button (keyboard operable) with
 * aria-expanded/aria-controls; the panel closes on Escape, on an outside
 * tap/click, and on link selection. The panel stays mounted (so it can
 * animate both ways) and is `invisible` when closed, which removes it from
 * the tab order and the accessibility tree; its dropdown motion is a
 * translateY slide (no opacity fade); closing restores focus to the
 * toggle (WCAG 2.4.3: focus never falls to <body>). A scroll-spy gives the
 * currently visible section's nav item the primary color and aria-current
 * (active link, WCAG 3.2.3).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import initiative from '../data/initiative.json'
import BrandLogo from './BrandLogo'
import JoinButton from './JoinButton'

const navigation = initiative.navigation

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeId, setActiveId] = useState('top')
  const toggleRef = useRef(null)
  const headerRef = useRef(null)
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  // The active nav item is only meaningful on the landing page. Deriving it
  // here (instead of resetting state in an effect) keeps the spy state
  // untouched while away, and detail pages simply show the "الرئيسية" item.
  const shownActiveId = isHome ? activeId : 'top'

  // Transparent header over the hero turns into a frosted glass bar once the
  // page scrolls. Setting the same boolean is a no-op render, so the passive
  // listener is cheap: React bails out until the state actually flips across
  // the 4px threshold. Anchor targets stay clear of this fixed bar via
  // scroll-margin-top in index.css (base layer).
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scrolled header: strong frosted glass. Lower opacity + heavy blur +
  // a saturation boost let the hero color blocks glow through the bar.
  // The mobile menu keeps a higher opacity so its panel stays readable.
  const headerClass = isMenuOpen
    ? 'border-b border-border-soft bg-background/85 shadow-card backdrop-blur-xl backdrop-saturate-150'
    : isScrolled
      ? 'border-b border-border-soft bg-background/60 shadow-card backdrop-blur-xl backdrop-saturate-150'
      : 'bg-transparent'

  // Single close path: unmounts the panel and returns focus to the toggle
  // so keyboard users are never left with focus on <body>.
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false)
    toggleRef.current?.focus()
  }, [])

  // Close the mobile menu on Escape so keyboard users are never trapped
  // inside an open panel.
  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen, closeMenu])

  // Close the mobile menu when a tap/click lands outside the header - the
  // touch experience has no Escape key. Clicks inside the header (panel or
  // toggle) are ignored so the panel closes only on explicit intent.
  useEffect(() => {
    if (!isMenuOpen) return
    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeMenu()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isMenuOpen, closeMenu])

  // Scroll-spy: the nav item of the section currently in view gets the
  // active color. `top` has no real section (it is the page wrapper), so it
  // is the default until a section's top crosses a probe line 40% down the
  // viewport. Tops are measured with getBoundingClientRect so offsets stay
  // correct regardless of wrapper ancestors (Reveal). The spy only runs on
  // the landing page: detail pages have no sections, so there is nothing to
  // spy on and `shownActiveId` falls back to "top" (the brand item).
  useEffect(() => {
    if (!isHome) return undefined

    const sections = navigation
      .map((item) => document.getElementById(item.id))
      .filter(Boolean)

    const updateActive = () => {
      const probe = window.innerHeight * 0.4
      let current = 'top'
      for (const section of sections) {
        if (section.id === 'top') continue
        if (section.getBoundingClientRect().top <= probe) current = section.id
      }
      setActiveId(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [isHome])

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] ${headerClass}`}
    >
      <nav
        aria-label="التنقل الرئيسي"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3"
      >
        <Link
          to="/"
          className="flex items-center text-h3 font-bold text-foreground transition-colors hover:text-primary"
        >
          <BrandLogo className="h-10 w-auto" />
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-7 lg:flex">
          {navigation.map((item) => (
            <li key={item.id}>
              <Link
                to={`/#${item.id}`}
                aria-current={shownActiveId === item.id ? 'true' : undefined}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  shownActiveId === item.id ? 'text-primary' : 'text-muted-ink'
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTA: scrolls to the join section (WhatsApp link pending). */}
        <Link
          to="/#join"
          className="btn-primary hidden h-10 px-5 text-sm lg:inline-flex"
        >
          {initiative.hero.ctaLabel}
        </Link>

        {/* Mobile menu toggle */}
        <button
          type="button"
          ref={toggleRef}
          onClick={() => (isMenuOpen ? closeMenu() : setIsMenuOpen(true))}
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

      {/* Mobile menu panel: always mounted so it can animate both open and
       * close. Absolute under the fixed bar so a closed panel adds no height
       * to the header. Dropdown motion: it slides down from behind the bar on
       * open and slides back up on close. Note: Tailwind v4 translate
       * utilities animate the standalone `translate` CSS property, so that
       * (not `transform`) is what the transition must list. Closed =
       * invisible (out of tab order + AT); `visibility` transitions
       * discretely per the CSS spec (stays visible through the slide, flips
       * to hidden at the end), which is what makes the close visible. */}
      <div
        id="primary-menu"
        className={`absolute inset-x-0 top-full border-t border-border-soft bg-background transition-[translate,visibility] duration-300 ease-out lg:hidden ${
          isMenuOpen ? 'visible translate-y-0' : 'invisible -translate-y-full'
        }`}
      >
          <ul className="mx-auto max-w-6xl space-y-1 px-6 py-4 text-center">
            {navigation.map((item) => (
              <li key={item.id}>
                {item.id === 'join' ? (
                  /* Join is a primary button, not a scroll link: it opens the
                   * WhatsApp community once the official URL is configured in
                   * site.js (JoinButton handles the pending placeholder). */
                  <JoinButton
                    label={item.label}
                    onClick={closeMenu}
                    className="btn-primary w-full"
                  />
                ) : (
                  <Link
                    to={`/#${item.id}`}
                    onClick={closeMenu}
                    aria-current={shownActiveId === item.id ? 'true' : undefined}
                    className={`block rounded-card px-3 py-3 text-base font-medium transition-colors hover:bg-muted-surface ${
                      shownActiveId === item.id ? 'text-primary' : 'text-foreground'
                    }`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
      </div>
    </header>
  )
}
