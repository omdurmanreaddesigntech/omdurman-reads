/**
 * NotFound
 *
 * Purpose:
 * The site's 404 page for unknown routes (App.jsx "*" route). Explains the
 * missing page, offers the way home, and links the visitor back into the
 * main narrative sections.
 *
 * Why it exists:
 * Unknown URLs now return a real HTTP 404 from Netlify (netlify.toml
 * catch-all serves index.html with status 404); this component is what the
 * SPA renders for that case. It sets its own document.title and meta
 * description so browser history/tabs and shared links carry a 404-specific
 * label, mirroring the per-page SEO pattern in OfficeDetail/LegalPage.
 *
 * Used by:
 * App.jsx (route "*").
 *
 * Data:
 * Reads `initiative.notFound` (title, body, ctaLabel) and
 * `initiative.navigation` (labels for the section quick links) from
 * src/data/initiative.json. Nothing is hardcoded.
 */
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import initiative from '../data/initiative.json'

// The site-level title/description from index.html, captured once so the
// cleanup restores exactly what the page had before (never hardcoded here).
const defaultDocumentTitle = document.title
const defaultMetaDescription = document.querySelector('meta[name="description"]')?.content

// Sections worth linking back into from a dead end: main narrative anchors
// that exist on the landing page. Labels come from the navigation data.
const quickLinkIds = ['offices', 'join']

export default function NotFound() {
  const { notFound } = initiative

  useEffect(() => {
    document.title = `${notFound.title} - ${initiative.name}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', notFound.body)
    return () => {
      document.title = defaultDocumentTitle
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', defaultMetaDescription)
    }
  }, [notFound])

  const quickLinks = initiative.navigation.filter((item) =>
    quickLinkIds.includes(item.id),
  )

  return (
    <section className="section-dvh pt-16">
      <div className="container-page flex flex-col items-center justify-center py-section text-center">
        <h1 className="text-h2 font-bold text-heading">{notFound.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/80">{notFound.body}</p>
        <Link to="/" className="btn-secondary mt-8">
          {notFound.ctaLabel}
        </Link>

        {/* Quick links back into the narrative, so a dead end never feels
         * final. Anchors work from any route (ScrollManager handles the
         * scroll when the landing page mounts). */}
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {quickLinks.map((item) => (
            <li key={item.id}>
              <Link
                to={`/#${item.id}`}
                className="text-sm font-bold text-muted-ink transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
