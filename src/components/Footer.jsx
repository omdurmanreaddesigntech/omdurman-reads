/**
 * Footer
 *
 * Purpose:
 * Closes the page with the copyright line and the legal links row (privacy
 * / terms / IP / liability). A quiet, minimal ending.
 *
 * Why it exists:
 * Every page needs a stable ending point. Per owner request (2026-08-13)
 * the logo and the quick-navigation links were removed from the footer,
 * leaving only the copyright line and the legal links.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads the initiative copyright line (src/data/initiative.json) and the
 * legal pages (src/data/legal.json, labels + paths only - the pages live
 * at their own routes).
 *
 * Routing:
 * Legal links point at their real routes (/privacy, /terms, /ip, /legal),
 * which Netlify's SPA rewrite maps to index.html.
 */
import { Link } from 'react-router-dom'
import initiative from '../data/initiative.json'
import legal from '../data/legal.json'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border-soft bg-muted-surface">
      <div className="container-page py-4">
        <p className="text-center text-xs text-muted-ink">
          © {currentYear} {initiative.copyright}
        </p>
        <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
          {legal.pages.map((page) => (
            <li key={page.id}>
              <Link
                to={`/${page.path}`}
                className="text-xs text-muted-ink transition-colors hover:text-primary"
              >
                {page.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
