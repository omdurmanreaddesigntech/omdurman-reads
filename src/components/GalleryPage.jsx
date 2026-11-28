/**
 * GalleryPage
 *
 * Purpose:
 * Dedicated Interactive Bento Gallery archive page (`/gallery`) organizing
 * official initiative photography into dated Event Albums with Office filters,
 * cursor-tracking spotlight cards (21st.dev Interactive Bento pattern), and a
 * filmstrip Lightbox photo viewer.
 *
 * Why it exists:
 * Keeps full photo archives off the landing page's critical bundle (lazy chunk)
 * while making event browsing tactile and visual — and presenting an honest
 * three-pillar upcoming showcase before real official photos are added.
 *
 * Used by:
 * App.jsx (lazy route "/gallery")
 */
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import galleryCopy from '../data/gallery.json'
import initiative from '../data/initiative.json'
import usePageMeta from '../hooks/usePageMeta'
import { getGalleryAlbums } from '../lib/galleryContent'
import Icon from './icons'
import JoinButton from './JoinButton'
import LightboxModal from './LightboxModal'
import SpotlightCard from './SpotlightCard'

const allAlbums = getGalleryAlbums()

function formatPhotoCount(count, copy) {
  return `${count} ${count === 1 ? copy.singlePhotoUnit : copy.photosCountUnit}`
}

function getBentoSpan(index, total) {
  if (total === 1) return 'md:col-span-2 lg:col-span-6'
  if (index === 0) return 'md:col-span-2 lg:col-span-4'
  if (index === 1) return 'lg:col-span-2'
  return 'lg:col-span-3'
}

export default function GalleryPage() {
  usePageMeta(`${galleryCopy.title} - ${initiative.name}`, galleryCopy.description)

  const [selectedOffice, setSelectedOffice] = useState('all')
  const [activeAlbumId, setActiveAlbumId] = useState(allAlbums[0]?.id ?? null)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const lastTriggerRef = useRef(null)

  const officeFilters = []
  const seenOffices = new Set()
  let totalPhotosCount = 0
  for (const album of allAlbums) {
    totalPhotosCount += album.photos.length
    if (album.officeId && album.officeName && !seenOffices.has(album.officeId)) {
      seenOffices.add(album.officeId)
      officeFilters.push({ id: album.officeId, name: album.officeName })
    }
  }

  const visibleAlbums =
    selectedOffice === 'all'
      ? allAlbums
      : allAlbums.filter((album) => album.officeId === selectedOffice)

  const activeAlbum =
    visibleAlbums.find((album) => album.id === activeAlbumId) ?? visibleAlbums[0] ?? null

  const openLightbox = (index, triggerEl) => {
    lastTriggerRef.current = triggerEl
    setLightboxIndex(index)
  }

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
    lastTriggerRef.current?.focus()
  }, [])

  return (
    <section className="section-dvh pt-16">
      <div className="container-page py-section">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-bold text-muted-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-180 rtl:rotate-0" />
          {galleryCopy.backToHome}
        </Link>

        <header className="mx-auto mt-8 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-border-soft bg-card px-4 py-1.5 text-xs font-bold text-primary shadow-card">
            <Icon name="camera" className="h-4 w-4" />
            {galleryCopy.badge}
          </span>
          <h1 className="mt-4 text-h2 font-bold text-heading">{galleryCopy.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lead text-muted-ink">{galleryCopy.intro}</p>
        </header>

        <div className="mx-auto mt-10 max-w-6xl space-y-10">
          {allAlbums.length === 0 ? (
            <div className="space-y-6">
              <SpotlightCard
                as="article"
                className="rounded-card bg-panel-deep p-8 text-center text-on-panel-deep shadow-card ring-1 ring-on-panel-deep/15 md:p-10"
              >
                <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-card bg-on-panel-deep/15 text-on-panel-deep">
                  <Icon name="camera" className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-h2 font-bold text-on-panel-deep">
                  {galleryCopy.emptyState.title}
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-base text-on-panel-deep/85">
                  {galleryCopy.emptyState.body}
                </p>
                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <JoinButton
                    label={galleryCopy.emptyState.ctaLabel}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-on-panel-deep px-7 text-sm font-bold text-panel-deep transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep sm:w-auto"
                  />
                  <Link
                    to="/"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill border border-on-panel-deep/30 px-7 text-sm font-bold text-on-panel-deep transition-colors hover:bg-on-panel-deep/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-panel-deep sm:w-auto"
                  >
                    {galleryCopy.emptyState.homeLabel}
                  </Link>
                </div>
              </SpotlightCard>

              {/* Interactive Bento Pillars explaining the 3 documented event tracks */}
              <ul className="grid gap-5 md:grid-cols-3">
                {galleryCopy.upcomingPillars.map((pillar) => (
                  <li key={pillar.id} className="flex">
                    <SpotlightCard
                      as="article"
                      className="flex w-full flex-col items-center rounded-card border border-border-soft bg-card p-6 text-center shadow-card transition-[translate,border-color] duration-300 hover:-translate-y-1 hover:border-accent/60"
                    >
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-card bg-muted-surface text-primary">
                        <Icon name={pillar.icon} className="h-6 w-6" />
                      </span>
                      <h3 className="mt-4 text-h3 font-bold text-heading">{pillar.title}</h3>
                      <p className="mt-2 text-sm text-foreground/80">{pillar.description}</p>
                    </SpotlightCard>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {/* Archive summary pills */}
              <dl className="mx-auto grid max-w-2xl grid-cols-3 gap-3 text-center">
                <div className="rounded-card border border-border-soft bg-card p-3.5 shadow-card">
                  <dd className="text-h3 font-bold tabular-nums text-heading">{allAlbums.length}</dd>
                  <dt className="mt-0.5 text-xs text-muted-ink">{galleryCopy.stats.albumsLabel}</dt>
                </div>
                <div className="rounded-card border border-border-soft bg-card p-3.5 shadow-card">
                  <dd className="text-h3 font-bold tabular-nums text-heading">{totalPhotosCount}</dd>
                  <dt className="mt-0.5 text-xs text-muted-ink">{galleryCopy.stats.photosLabel}</dt>
                </div>
                <div className="rounded-card border border-border-soft bg-card p-3.5 shadow-card">
                  <dd className="text-h3 font-bold tabular-nums text-heading">
                    {officeFilters.length}
                  </dd>
                  <dt className="mt-0.5 text-xs text-muted-ink">
                    {galleryCopy.stats.officesLabel}
                  </dt>
                </div>
              </dl>

              {officeFilters.length > 0 && (
                <div
                  role="group"
                  aria-label={galleryCopy.filterLabel}
                  className="flex flex-wrap justify-center gap-2"
                >
                  <button
                    type="button"
                    aria-pressed={selectedOffice === 'all'}
                    onClick={() => setSelectedOffice('all')}
                    className={`min-h-11 rounded-pill px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      selectedOffice === 'all'
                        ? 'bg-primary text-background shadow-card'
                        : 'border border-border-soft bg-card text-foreground hover:border-accent/60'
                    }`}
                  >
                    {galleryCopy.allOfficesFilter}
                  </button>
                  {officeFilters.map((office) => (
                    <button
                      key={office.id}
                      type="button"
                      aria-pressed={selectedOffice === office.id}
                      onClick={() => setSelectedOffice(office.id)}
                      className={`min-h-11 rounded-pill px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        selectedOffice === office.id
                          ? 'bg-primary text-background shadow-card'
                          : 'border border-border-soft bg-card text-foreground hover:border-accent/60'
                      }`}
                    >
                      {office.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Asymmetric Interactive Bento Album grid */}
              <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
                {visibleAlbums.map((album, index) => {
                  const isActive = activeAlbum?.id === album.id
                  const spanClass = getBentoSpan(index, visibleAlbums.length)
                  return (
                    <li key={album.id} className={`flex ${spanClass}`}>
                      <SpotlightCard
                        as="article"
                        className={`flex w-full flex-col overflow-hidden rounded-card border bg-card shadow-card transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 ${
                          isActive
                            ? 'border-accent'
                            : 'border-border-soft hover:border-accent/60'
                        }`}
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-muted-surface">
                          <img
                            src={album.cover}
                            alt={album.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-ink">
                            <span className="inline-flex items-center gap-1">
                              <Icon name="calendar" className="h-3.5 w-3.5" />
                              {album.date}
                            </span>
                            <span>{formatPhotoCount(album.photos.length, galleryCopy)}</span>
                          </div>

                          <h2 className="mt-2.5 text-h3 font-bold text-heading">{album.title}</h2>

                          {(album.location || album.officeName) && (
                            <p className="mt-1 text-xs font-medium text-muted-ink">
                              {[album.location, album.officeName].filter(Boolean).join(' · ')}
                            </p>
                          )}

                          {album.summary[0] && (
                            <p className="mt-3 line-clamp-3 text-sm text-foreground/80">
                              {album.summary[0]}
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveAlbumId(album.id)}
                            aria-pressed={isActive}
                            className={`mt-auto pt-4 text-start text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                              isActive ? 'text-primary' : 'text-muted-ink hover:text-primary'
                            }`}
                          >
                            {isActive ? galleryCopy.activeAlbumLabel : galleryCopy.openAlbumLabel}
                          </button>
                        </div>
                      </SpotlightCard>
                    </li>
                  )
                })}
              </ul>

              {/* Selected Album Bento Photo Grid */}
              {activeAlbum && (
                <section
                  aria-label={activeAlbum.title}
                  className="rounded-card border border-border-soft bg-muted-surface p-6 md:p-8"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <h2 className="text-h3 font-bold text-heading">{activeAlbum.title}</h2>
                      {activeAlbum.summary.length > 0 && (
                        <p className="mt-2 max-w-3xl text-sm text-foreground/85">
                          {activeAlbum.summary[0]}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold text-muted-ink">
                      {formatPhotoCount(activeAlbum.photos.length, galleryCopy)}
                    </span>
                  </div>

                  <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                    {activeAlbum.photos.map((photo, index) => (
                      <li
                        key={`${activeAlbum.id}-${photo.src}`}
                        className={getBentoSpan(index, activeAlbum.photos.length)}
                      >
                        <SpotlightCard className="h-full rounded-card border border-border-soft bg-card shadow-card transition-[translate,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/60">
                          <button
                            type="button"
                            onClick={(event) => openLightbox(index, event.currentTarget)}
                            aria-label={`${galleryCopy.openPhotoPrefix}: ${photo.caption || activeAlbum.title}`}
                            className="group block h-full w-full overflow-hidden rounded-card text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-background/40">
                              <img
                                src={photo.src}
                                alt={photo.caption || activeAlbum.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            {photo.caption && (
                              <p className="px-3.5 py-2.5 text-xs font-medium text-foreground/85">
                                {photo.caption}
                              </p>
                            )}
                          </button>
                        </SpotlightCard>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      <LightboxModal
        photos={activeAlbum?.photos ?? []}
        activeIndex={lightboxIndex}
        albumTitle={activeAlbum?.title ?? ''}
        labels={galleryCopy.lightbox}
        onClose={closeLightbox}
        onNavigate={setLightboxIndex}
      />
    </section>
  )
}
