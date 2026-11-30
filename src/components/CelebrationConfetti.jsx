/**
 * CelebrationConfetti
 *
 * Purpose:
 * Full-viewport dual bottom-corner celebration confetti cannons adapted from
 * the 21st.dev Side Cannons pattern using pure HTML5 Canvas + requestAnimationFrame.
 * Launches vibrant celebration particles simultaneously from bottom-left and
 * bottom-right across both mobile and desktop screens whenever `triggerKey` increments.
 *
 * Reused In:
 * ReadingPaceCard.jsx (and any future milestone celebration triggers)
 *
 * Key Props:
 * `triggerKey` (number) - Incrementing above 0 launches a fresh dual-cannon burst.
 */
import { useEffect, useRef, useState } from 'react'

const CONFETTI_COLORS = [
  '#FFFFFF',
  '#DCE8FF',
  '#F5C451',
  '#38BDF8',
  '#34D399',
  '#FB7185',
  '#A78BFA',
  '#FBBF24',
]

const SHAPES = ['rect', 'ribbon', 'circle']
const MAX_DURATION_MS = 2800

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function createSideParticles(width, height, side, count) {
  const isLeft = side === 'left'
  const originX = isLeft ? Math.max(12, width * 0.04) : Math.min(width - 12, width * 0.96)
  const originY = height * 0.92
  const isMobile = width < 640
  const baseSpeed = isMobile ? Math.max(11, height * 0.022) : Math.max(14, Math.min(24, height * 0.024))

  const particles = []
  for (let i = 0; i < count; i += 1) {
    // Launch upward and inward to fill the full viewport cleanly on mobile & desktop.
    const angleDeg = isLeft ? 34 + Math.random() * 44 : 102 + Math.random() * 44
    const angleRad = (angleDeg * Math.PI) / 180
    const speed = baseSpeed * (0.55 + Math.random() * 0.72)

    particles.push({
      x: originX + (Math.random() - 0.5) * 18,
      y: originY + (Math.random() - 0.5) * 18,
      vx: Math.cos(angleRad) * speed * (isMobile ? 0.78 : 1.05),
      vy: -Math.sin(angleRad) * speed,
      size: isMobile ? 6 + Math.random() * 6 : 7 + Math.random() * 7,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: SHAPES[i % SHAPES.length],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.24,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.08 + Math.random() * 0.14,
      gravity: 0.34 + Math.random() * 0.14,
      drag: 0.986,
      alpha: 1,
    })
  }
  return particles
}

export default function CelebrationConfetti({ triggerKey = 0 }) {
  const canvasRef = useRef(null)
  const [activeBurst, setActiveBurst] = useState(0)

  useEffect(() => {
    if (triggerKey <= 0 || prefersReducedMotion()) return undefined
    const frameId = window.requestAnimationFrame(() => {
      setActiveBurst(triggerKey)
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [triggerKey])

  useEffect(() => {
    if (activeBurst <= 0) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let animId = 0
    let stopped = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const width = window.innerWidth
    const height = window.innerHeight
    const perSide = width < 640 ? 55 : 85
    const particles = [
      ...createSideParticles(width, height, 'left', perSide),
      ...createSideParticles(width, height, 'right', perSide),
    ]

    // Second wave 240ms later for a rich full-screen celebration burst.
    let secondWaveFired = false
    const startTime = performance.now()

    const tick = (now) => {
      if (stopped) return
      const elapsed = now - startTime

      if (!secondWaveFired && elapsed >= 220) {
        secondWaveFired = true
        const currentW = window.innerWidth
        const currentH = window.innerHeight
        const waveCount = currentW < 640 ? 35 : 55
        particles.push(
          ...createSideParticles(currentW, currentH, 'left', waveCount),
          ...createSideParticles(currentW, currentH, 'right', waveCount),
        )
      }

      const viewW = window.innerWidth
      const viewH = window.innerHeight
      ctx.clearRect(0, 0, viewW, viewH)

      let aliveCount = 0
      const fadeProgress = elapsed > 1800 ? Math.min(1, (elapsed - 1800) / (MAX_DURATION_MS - 1800)) : 0

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        p.vx *= p.drag
        p.vy = p.vy * p.drag + p.gravity
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed
        p.tilt += p.tiltSpeed
        p.alpha = Math.max(0, 1 - fadeProgress)

        if (p.y < viewH + 40 && p.alpha > 0.02) {
          aliveCount += 1
          ctx.save()
          ctx.globalAlpha = p.alpha
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rotation)
          ctx.fillStyle = p.color

          const wobbleScale = Math.max(0.25, Math.abs(Math.cos(p.tilt)))
          if (p.shape === 'circle') {
            ctx.beginPath()
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2)
            ctx.fill()
          } else if (p.shape === 'ribbon') {
            ctx.fillRect(-p.size * 0.7, -p.size * 0.25 * wobbleScale, p.size * 1.4, p.size * 0.5 * wobbleScale)
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.4 * wobbleScale, p.size, p.size * 0.8 * wobbleScale)
          }
          ctx.restore()
        }
      }

      if (elapsed < MAX_DURATION_MS && aliveCount > 0) {
        animId = window.requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, viewW, viewH)
        setActiveBurst(0)
      }
    }

    animId = window.requestAnimationFrame(tick)

    return () => {
      stopped = true
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [activeBurst])

  if (activeBurst <= 0) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="celebration-confetti"
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
}
