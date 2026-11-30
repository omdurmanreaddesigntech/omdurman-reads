/**
 * CooldownToast
 *
 * Purpose:
 * iPhone-style top slide-down notification banner displaying the 4-hour
 * cooldown countdown (`ستتاح المرحلة التالية خلال {timer}`). Supports smooth
 * swipe-up, swipe-left, and swipe-right pointer/touch dismissal with spring
 * snap-back when released before threshold.
 *
 * Reused In:
 * ReadingPaceCard.jsx
 */
import { useEffect, useRef, useState } from 'react'
import Icon from './icons'

const SWIPE_UP_THRESHOLD = -36
const SWIPE_X_THRESHOLD = 64

function CooldownToastBanner({ label, timerText, dismissLabel, onDismiss }) {
  const [entered, setEntered] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [exitVector, setExitVector] = useState(null)

  const startRef = useRef({ x: 0, y: 0, active: false })
  const dismissTimerRef = useRef(0)

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => setEntered(true))
    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(dismissTimerRef.current)
    }
  }, [])

  const triggerDismiss = (vector) => {
    setDragging(false)
    setExitVector(vector)
    window.clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = window.setTimeout(() => {
      if (typeof onDismiss === 'function') onDismiss()
    }, 240)
  }

  const handlePointerDown = (event) => {
    if (event.target.closest('button')) return
    startRef.current = { x: event.clientX, y: event.clientY, active: true }
    setDragging(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    if (!startRef.current.active) return
    const dx = event.clientX - startRef.current.x
    const dy = event.clientY - startRef.current.y
    const dampedY = dy > 0 ? Math.min(22, dy * 0.28) : dy
    setOffset({ x: dx, y: dampedY })
  }

  const handlePointerEnd = () => {
    if (!startRef.current.active) return
    startRef.current.active = false

    if (offset.y <= SWIPE_UP_THRESHOLD) {
      triggerDismiss({ x: offset.x, y: -140 })
      return
    }
    if (offset.x <= -SWIPE_X_THRESHOLD) {
      triggerDismiss({ x: -420, y: offset.y })
      return
    }
    if (offset.x >= SWIPE_X_THRESHOLD) {
      triggerDismiss({ x: 420, y: offset.y })
      return
    }

    setDragging(false)
    setOffset({ x: 0, y: 0 })
  }

  const activeX = exitVector ? exitVector.x : offset.x
  const activeY = exitVector ? exitVector.y : entered ? offset.y : -120
  const opacity = exitVector ? 0 : entered ? Math.max(0.25, 1 - Math.abs(activeX) / 260) : 0

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="cooldown-toast"
      className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto flex max-w-md justify-center px-3"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          transform: `translate3d(${activeX}px, ${activeY}px, 0)`,
          opacity,
          transition: dragging
            ? 'none'
            : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out',
        }}
        className="pointer-events-auto w-full touch-none select-none rounded-2xl border border-on-panel-deep/20 bg-panel-deep px-4 pb-2.5 pt-3 text-on-panel-deep shadow-card"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-on-panel-deep/15 text-on-panel-deep">
              <Icon name="clock" className="h-4 w-4" />
            </span>
            <span className="truncate text-xs font-bold sm:text-sm">{label}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              dir="ltr"
              className="inline-flex items-center rounded-pill bg-on-panel-deep px-3 py-1 text-xs font-bold tabular-nums text-panel-deep sm:text-sm"
            >
              {timerText}
            </span>
            <button
              type="button"
              onClick={() => triggerDismiss({ x: 0, y: -140 })}
              aria-label={dismissLabel}
              className="inline-flex h-7 w-7 items-center justify-center rounded-pill text-on-panel-deep/75 transition-colors hover:bg-on-panel-deep/15 hover:text-on-panel-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep"
            >
              <Icon name="close" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="mt-2 flex justify-center">
          <span className="h-1 w-9 rounded-pill bg-on-panel-deep/30" />
        </div>
      </div>
    </div>
  )
}

export default function CooldownToast({
  open = false,
  label = '',
  timerText = '',
  dismissLabel = 'إغلاق الإشعار',
  onDismiss,
}) {
  if (!open) return null
  return (
    <CooldownToastBanner
      label={label}
      timerText={timerText}
      dismissLabel={dismissLabel}
      onDismiss={onDismiss}
    />
  )
}
