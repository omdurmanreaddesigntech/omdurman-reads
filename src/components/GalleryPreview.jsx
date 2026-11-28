/**
 * GalleryPreview
 *
 * Purpose:
 * Compact Interactive Bento preview strip (`#gallery`) on the landing page
 * highlighting up to three recent Event Albums (or the 3 documented initiative
 * event tracks before real photos arrive) with a direct link to `/gallery`.
 *
 * Why it exists:
 * Surfaces visual initiative activity in the home narrative without pulling
 * the full album archive or Lightbox code into the landing entry bundle.
 *
 * Used by:
 * App.jsx (LandingPage)
 */
import { Link } from 'react-router-dom'
import galleryCopy from '../data/gallery.json'
import { getGalleryAlbums } from '../lib/galleryContent'
import Icon from './icons'
import SectionHeading from './SectionHeading'
import SpotlightCard from './SpotlightCard'

const previewAlbums = getGalleryAlbums().slice(0, 3)

export default function GalleryPreview() {
  return (
    <section id="gallery" className="bg-muted-surface py-section">
      <div className="container-page">
        <SectionHeading
          title={galleryCopy.previewTitle}
          className="flex flex-col items-center text-center"
        />

        <p className="mx-auto mt-6 max-w-3xl text-center text-lg">{galleryCopy.previewIntro}</p>

        {previewAlbums.length > 0 ? (
          <ul className="stagger mx-auto mt-10 grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-6">
            {previewAlbums.map((album, index) => (
              <li
                key={album.id}
                className={`flex ${
                  previewAlbums.length === 1
                    ? 'md:col-span-2 lg:col-span-6'
                    : index === 0
                      ? 'md:col-span-2 lg:col-span-4'
                      : 'lg:col-span-2'
                }`}
              >
                <SpotlightCard className="flex w-full rounded-card border border-border-soft bg-card shadow-card transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60">
                  <Link
                    to="/gallery"
                    className="group flex w-full flex-col overflow-hidden rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-background/40">
                      <img
                        src={album.cover}
                        alt={album.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5 text-start">
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-ink">
                        <Icon name="calendar" className="h-3.5 w-3.5" />
                        {album.date}
                      </span>
                      <h3 className="mt-2 text-h3 font-bold text-heading">{album.title}</h3>
                      {album.location && (
                        <p className="mt-1 text-xs text-muted-ink">{album.location}</p>
                      )}
                    </div>
                  </Link>
                </SpotlightCard>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="stagger mx-auto mt-10 grid max-w-6xl gap-5 md:grid-cols-3">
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
        )}

        <div className="mt-8 flex justify-center">
          <Link to="/gallery" className="btn-secondary">
            {galleryCopy.previewViewAll}
          </Link>
        </div>
      </div>
    </section>
  )
}
