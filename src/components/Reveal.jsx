/**
 * Reveal
 *
 * Purpose:
 * Fades + lifts a section into view the first time it enters the viewport.
 *
 * Why it exists:
 * Adds a subtle scroll reveal (the one motion the brief explicitly allows)
 * without a motion library. It renders a plain wrapper so sections keep
 * their own ids, paddings, and heading structure.
 *
 * Used by:
 * App.jsx (wraps every section below the Hero, which stays visible).
 *
 * Data:
 * `children` - the section to reveal. `className` - extra wrapper classes.
 *
 * Important behavior:
 * - Never hides content permanently: if IntersectionObserver is missing the
 *   content renders visible immediately.
 * - Hidden state is opacity/transform only, so revealing causes no layout
 *   shift (no CLS impact) and the reduced-motion override in index.css
 *   keeps content fully visible for users who prefer no motion.
 */
import { useEffect, useRef, useState } from 'react'

export default function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  )
}
