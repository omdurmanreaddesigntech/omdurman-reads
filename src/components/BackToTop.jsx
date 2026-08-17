/**
 * BackToTop
 *
 * Purpose:
 * A fixed button that appears after the visitor scrolls down the landing
 * page and returns them to the top of the page.
 *
 * Why it exists:
 * The landing page is long (Hero through JoinUs); once a visitor is deep in
 * the narrative, a one-tap way back up beats swiping/scrolling. It lives in
 * App.jsx (after Footer) so it exists on every route, but only becomes
 * visible after a real scroll.
 *
 * Motion:
 * The page already sets `scroll-behavior: smooth` on <html> (index.css),
 * with a `prefers-reduced-motion` override that switches it to `auto`, so
 * this button calls a plain window.scrollTo(0, 0) and lets CSS decide
 * whether to animate. No JavaScript animation is added.
 *
 * Accessibility:
 * A real <button> with an Arabic aria-label. When hidden it is
 * `invisible`, so it leaves the tab order and the accessibility tree.
 *
 * Visibility (no scroll listener):
 * A zero-size sentinel sits at the document top (position:absolute against
 * the initial containing block, so it stays at y=0 as the page scrolls).
 * An IntersectionObserver with a 600px root margin watches it: the sentinel
 * stays intersecting while scrollY <= 600 and stops intersecting the moment
 * the page scrolls past that line, so `isVisible` flips exactly there.
 * IO re-evaluates on scroll and resize without a single scroll listener.
 *
 * Used by:
 * App.jsx
 */
import { useEffect, useRef, useState } from 'react'
import Icon from './icons'

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const sentinelRef = useRef(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return undefined
    const observer = new IntersectionObserver(
      (entries) => setIsVisible(!entries[0].isIntersecting),
      { rootMargin: '600px 0px 0px 0px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <span
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute start-0 top-0 h-0 w-0"
      />
      <button
        type="button"
        aria-label="العودة إلى الأعلى"
        onClick={() => window.scrollTo(0, 0)}
        className={`fixed bottom-4 end-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-card bg-primary text-background shadow-card ring-1 ring-primary/20 transition-[opacity,translate,visibility] duration-200 hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
          isVisible ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'
        }`}
      >
        <Icon name="arrow-up" className="h-5 w-5" />
      </button>
    </>
  )
}
