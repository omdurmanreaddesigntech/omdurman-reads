/**
 * LightboxModal
 *
 * Purpose:
 * Full-screen accessible photo viewer for a Gallery Album's photos, including
 * a clickable thumbnail filmstrip, keyboard arrow navigation, and captions.
 *
 * Why it exists:
 * Lets visitors explore initiative event photography smoothly with captions,
 * RTL-aware keyboard navigation (`ArrowLeft` next, `ArrowRight` previous,
 * `Escape` close), direct thumbnail jumping, body-scroll lock, 44px touch
 * targets, and focus return to the opener.
 *
 * Used by:
 * GalleryPage.jsx
 */
import { useEffect, useRef } from 'react'
import Icon from './icons'

export default function LightboxModal({
  photos = [],
  activeIndex,
  albumTitle = '',
  labels,
  onClose,
  onNavigate,
}) {
  const closeButtonRef = useRef(null)
  const isOpen = activeIndex !== null && Boolean(photos[activeIndex])
  const photoCount = photos.length

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (photoCount > 1 && event.key === 'ArrowLeft') {
        event.preventDefault()
        onNavigate((activeIndex + 1) % photoCount)
      } else if (photoCount > 1 && event.key === 'ArrowRight') {
        event.preventDefault()
        onNavigate((activeIndex - 1 + photoCount) % photoCount)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, activeIndex, photoCount, onClose, onNavigate])

  if (!isOpen) return null

  const currentPhoto = photos[activeIndex]
  const handlePrev = () => onNavigate((activeIndex - 1 + photoCount) % photoCount)
  const handleNext = () => onNavigate((activeIndex + 1) % photoCount)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={albumTitle || labels.dialogLabel}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4 sm:p-6"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-border-soft bg-card shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-border-soft px-4 py-3">
          <div className="min-w-0">
            {albumTitle && (
              <p className="truncate text-sm font-bold text-heading">{albumTitle}</p>
            )}
            <p className="text-xs text-muted-ink">
              {activeIndex + 1} {labels.ofLabel} {photoCount}
              {labels.keyboardHint && (
                <span className="ms-3 hidden sm:inline">· {labels.keyboardHint}</span>
              )}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={labels.closeLabel}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-card text-foreground transition-colors hover:bg-muted-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-background/60 p-4">
          <img
            src={currentPhoto.src}
            alt={currentPhoto.caption || albumTitle}
            decoding="async"
            className="max-h-[58dvh] w-auto max-w-full rounded-card object-contain"
          />

          {photoCount > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label={labels.previousLabel}
                className="absolute start-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-pill border border-border-soft bg-card text-foreground shadow-card transition-colors hover:border-accent/60 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Icon name="chevron" className="h-5 w-5 rotate-180 rtl:rotate-0" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={labels.nextLabel}
                className="absolute end-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-pill border border-border-soft bg-card text-foreground shadow-card transition-colors hover:border-accent/60 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Icon name="chevron" className="h-5 w-5 rtl:rotate-180" />
              </button>
            </>
          )}
        </div>

        {currentPhoto.caption && (
          <p className="border-t border-border-soft px-4 py-2.5 text-center text-sm text-foreground/90">
            {currentPhoto.caption}
          </p>
        )}

        {/* Interactive thumbnail filmstrip for fast jumping across the album */}
        {photoCount > 1 && (
          <div className="border-t border-border-soft bg-muted-surface/70 px-4 py-2.5">
            <ul className="flex items-center justify-center gap-2 overflow-x-auto py-0.5">
              {photos.map((photo, index) => {
                const isSelected = index === activeIndex
                return (
                  <li key={`${photo.src}-${index}`} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(index)}
                      aria-current={isSelected ? 'true' : undefined}
                      aria-label={`${index + 1} ${labels.ofLabel} ${photoCount}`}
                      className={`block h-12 w-16 overflow-hidden rounded-card border transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        isSelected
                          ? 'border-primary opacity-100 ring-2 ring-primary/40'
                          : 'border-border-soft opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
