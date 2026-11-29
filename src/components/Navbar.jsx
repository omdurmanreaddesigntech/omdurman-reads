/**
 * Navbar
 *
 * Purpose:
 * Fixed (overlay) site header with the brand, section navigation, and a
 * mobile menu.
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
 * an anchor `id` and an Arabic `label`. The join CTA is mobile+tablet only
 * (owner request 2026-08-15): the desktop bar shows no join button, and the
 * mobile menu's join item is hidden on desktop by the panel's own `lg:hidden`.
 * The official WhatsApp link is still pending). The brand slot renders the official
 * logo via BrandLogo (asset configured in src/config/site.js), sized h-10
 * here so the 3:2 JPEG stays compact in the fixed bar; BrandLogo frames it
 * in a white chip so the two-tone banner stays legible on the dark bar.
 *
 * Routing (see App.jsx):
 * Anchor nav items are Router links of the form "/#<id>" so they work from
 * any route: from the landing page they keep the current scroll behavior,
 * and from a detail page (e.g. /offices/:id) they return home and scroll to
 * the section (ScrollManager in App.jsx does the scrolling). Items may also
 * declare a standalone `path` (e.g. "/challenge"), which renders as a plain
 * route link instead of an anchor. The brand links to "/". The scroll-spy
 * only makes sense on the landing page (sections only exist there), so it
 * is gated on `pathname === "/"`, observes only anchor items, and falls back
 * to the "top" item on detail and legal pages. A standalone route item wins
 * the active state whenever its path matches the current pathname.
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
 *
 * Scroll effects without scroll listeners:
 * Both the "frosted on scroll" state and the scroll-spy use
 * IntersectionObserver instead of window scroll listeners (no scroll
 * listener per the anti-slop rule; IO is compositor-friendly and only
 * fires on change). A zero-size sentinel at the document top (absolute
 * against the initial containing block) flips `isScrolled` once the page
 * passes a 4px root margin; each nav section is observed with a thin root
 * band at 40% of the viewport, and the observer callback re-derives the
 * active id from live geometry, preserving the old probe-line rule.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import initiative from '../data/initiative.json'
import AuthButton from './AuthButton'
import BrandLogo from './BrandLogo'
import JoinButton from './JoinButton'
import ThemeToggle from './ThemeToggle'

const navigation = initiative.navigation

// Standalone route items carry `path`; anchor items keep the "/#<id>" form
// so they work from any route (ScrollManager handles the landing scroll).
function targetHref(item) {
  return item.path ?? `/#${item.id}`
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeId, setActiveId] = useState('top')
  const toggleRef = useRef(null)
  const headerRef = useRef(null)
  const scrolledSentinelRef = useRef(null)
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  // The active nav item is either a standalone route item whose path matches
  // the current route, the scroll-spy section on the landing page, or the
  // "الرئيسية" item everywhere else. Deriving it here (instead of resetting
  // state in an effect) keeps the spy state untouched while away.
  const routeItem = navigation.find(
    (item) =>
      item.path &&
      (pathname === item.path || pathname.startsWith(`${item.path}/`)),
  )
  const shownActiveId = routeItem ? routeItem.id : isHome ? activeId : 'top'

  // Transparent header over the hero turns into a frosted glass bar once the
  // page scrolls. The sentinel is a zero-size element at the document top
  // (absolute against the initial containing block, so it never occupies
  // flow); a 4px root margin keeps it "intersecting" while scrollY <= 4 and
  // flips once the page scrolls past that line. IO only fires on change, so
  // the same boolean flip is cheap with no scroll listener.
  useEffect(() => {
    const sentinel = scrolledSentinelRef.current
    if (!sentinel) return undefined
    const observer = new IntersectionObserver(
      (entries) => setIsScrolled(!entries[0].isIntersecting),
      { rootMargin: '4px 0px 0px 0px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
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
  // active color. The probe is a horizontal band at 40% of the viewport
  // height (rootMargin -40% top / -60% bottom); a section is "active" when
  // its top edge crosses that band. Tops are measured with
  // getBoundingClientRect so offsets stay correct regardless of wrapper
  // ancestors (Reveal). The observer re-derives the active id whenever any
  // section enters or leaves the band (IO also re-evaluates on resize, so
  // no resize listener is needed). The spy only runs on the landing page:
  // detail pages have no sections, so there is nothing to spy on and
  // `shownActiveId` falls back to "top" (the brand item).
  useEffect(() => {
    if (!isHome) return undefined

    const sections = navigation
      .filter((item) => !item.path)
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

    const observer = new IntersectionObserver(
      () => updateActive(),
      { rootMargin: '-40% 0px -59% 0px', threshold: 0 },
    )

    for (const section of sections) observer.observe(section)
    updateActive()
    return () => observer.disconnect()
  }, [isHome])

  return (
    <>
      {/* Zero-size scroll sentinel at the document top (see the effect
       * above): absolute against the initial containing block, so it stays
       * at y=0 as the page scrolls and IO flips `isScrolled`. */}
      <span
        ref={scrolledSentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute start-0 top-0 h-0 w-0"
      />
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${headerClass}`}
      >
      <nav
        aria-label="التنقل الرئيسي"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3"
      >
        <Link
          to="/"
          className="flex items-center rounded-card text-h3 font-bold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandLogo className="h-10 w-auto" />
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-4 lg:flex xl:gap-6">
          {navigation.map((item) => (
            <li key={item.id}>
              <Link
                to={targetHref(item)}
                aria-current={shownActiveId === item.id ? 'true' : undefined}
                className={`whitespace-nowrap rounded-card text-sm font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  shownActiveId === item.id ? 'text-primary' : 'text-muted-ink'
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop cluster: Auth chip + theme toggle (the desktop join
         * CTA was removed per owner request 2026-08-15 - the join CTA is
         * mobile-only now). The cluster sits inline-end on desktop; on
         * mobile this whole cluster is hidden and the controls live at the
         * bottom of the dropdown panel, so the bar keeps just the brand and
         * the hamburger. */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <AuthButton compact />
          <ThemeToggle />
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          ref={toggleRef}
          onClick={() => (isMenuOpen ? closeMenu() : setIsMenuOpen(true))}
          aria-expanded={isMenuOpen}
          aria-controls="primary-menu"
          aria-label={isMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card text-foreground transition-colors hover:bg-muted-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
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
          <ul className="mx-auto max-w-6xl space-y-1 px-6 py-2 text-center">
            {navigation.map((item) => (
              <li
                key={item.id}
                /* The join CTA shows on mobile and tablet only: this panel
                 * is lg:hidden, so the item disappears with the whole menu
                 * on desktop (owner request 2026-08-15). */
              >
                {item.id === 'join' ? (
                  /* Join is a primary button, not a scroll link: it opens
                   * the WhatsApp community once the official URL is
                   * configured in site.js (JoinButton handles the pending
                   * placeholder). */
                  <JoinButton
                    label={item.label}
                    onClick={closeMenu}
                    className="btn-primary w-full"
                  />
                ) : (
                  <Link
                    to={targetHref(item)}
                    onClick={closeMenu}
                    aria-current={shownActiveId === item.id ? 'true' : undefined}
                    className={`block rounded-card px-3 py-1.5 text-base font-medium transition-colors hover:bg-muted-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      shownActiveId === item.id ? 'text-primary' : 'text-foreground'
                    }`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {/* Bottom bar: the theme toggle (moved off the mobile bar into
           * the panel per owner request 2026-08-14) sits centered below the
           * nav items with minimal vertical space (no divider line - owner
           * request 2026-08-14). The panel itself is bg-background, so the
           * toggle's own hover/focus surfaces adapt to both themes. */}
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 pb-3 pt-1">
            <AuthButton fullWidth onAction={closeMenu} />
            <ThemeToggle />
          </div>
      </div>
      </header>
    </>
  )
}
