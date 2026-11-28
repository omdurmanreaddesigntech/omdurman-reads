/**
 * usePageMeta
 *
 * Purpose:
 * Sets the document title and the meta description for a routed page, then
 * restores the site-level baseline when the page unmounts or its metadata
 * changes.
 *
 * Why it exists:
 * OfficeDetail, LegalPage, and NotFound each captured the same baseline
 * title/description and repeated the same effect. One hook keeps the
 * restore-to-baseline behavior identical everywhere and gives standalone
 * routes (gallery, reading challenge) a single place to declare their own
 * metadata.
 *
 * Used by:
 * OfficeDetail.jsx, LegalPage.jsx, NotFound.jsx (ErrorBoundary.jsx imports
 * only the baseline title).
 *
 * Data:
 * `title` and `description` are optional strings. Falsy values leave the
 * current document values untouched, so a not-found state keeps the
 * site-level metadata.
 */
import { useEffect } from 'react'

// The site-level title/description from index.html, captured once at module
// load so the cleanup restores exactly what the page had before (never
// hardcoded here). Guarded because tests may import this module without a
// DOM.
export const DEFAULT_DOCUMENT_TITLE =
  typeof document !== 'undefined' ? document.title : ''

export const DEFAULT_META_DESCRIPTION =
  typeof document !== 'undefined'
    ? document.querySelector('meta[name="description"]')?.content ?? ''
    : ''

export default function usePageMeta(title, description) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    if (title) document.title = title
    if (description) meta?.setAttribute('content', description)
    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE
      meta?.setAttribute('content', DEFAULT_META_DESCRIPTION)
    }
  }, [title, description])
}
