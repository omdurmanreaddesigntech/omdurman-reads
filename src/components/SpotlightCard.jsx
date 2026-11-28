/**
 * SpotlightCard
 *
 * Purpose:
 * Lightweight wrapper adding a subtle cursor-tracking radial highlight using
 * CSS custom properties (`--spot-x`, `--spot-y`) with zero React re-renders.
 *
 * Why it exists:
 * Shared by the Reading Challenge arena/badge cards and the Interactive Bento
 * Gallery cards so interactive surfaces respond tactilely to hover on desktop
 * while staying completely inert on touch devices and under reduced motion.
 *
 * Used by:
 * ChallengePage.jsx, GalleryPage.jsx, GalleryPreview.jsx
 */
import { useRef } from 'react'

export default function SpotlightCard({ as = 'div', className = '', children, ...props }) {
  const Component = as
  const cardRef = useRef(null)

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    cardRef.current.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    cardRef.current.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  return (
    <Component
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}
