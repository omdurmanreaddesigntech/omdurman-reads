/**
 * LegalPage
 *
 * Purpose:
 * A dedicated page for one legal/footer link (سياسة الخصوصية، الشروط
 * والأحكام العامة، الملكية الفكرية، المسؤولية القانونية). Reachable at
 * the paths defined in src/data/legal.json (/privacy, /terms, /ip, /legal).
 *
 * Why it exists:
 * The footer links to real destinations instead of dead placeholders. The
 * copy is PROVISIONAL (see src/data/contentStatus.js `legalPages`): the
 * current wording is placeholder text awaiting the initiative's official
 * legal copy. When official text is supplied, only src/data/legal.json
 * changes - no component rewrite.
 *
 * Data:
 * Reads legal.json (title, backLabel, pages[]). The page matching `pageId`
 * provides: label, description, intro, and sections[] (heading + paragraphs[]).
 * Nothing is invented.
 *
 * Used by:
 * App.jsx (routes built from legal.json `pages[].path`).
 *
 * SEO:
 * Sets document.title and the meta description per page on mount, and
 * restores the site defaults on unmount (mirrors OfficeDetail).
 */
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import legal from '../data/legal.json'
import initiative from '../data/initiative.json'

const defaultDocumentTitle = document.title
const defaultMetaDescription = document.querySelector('meta[name="description"]')?.content

function ChevronIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

export default function LegalPage({ pageId }) {
  const page = legal.pages.find((item) => item.id === pageId)

  useEffect(() => {
    if (page) {
      document.title = `${page.label} - ${initiative.name}`
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', page.description)
    }
    return () => {
      document.title = defaultDocumentTitle
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', defaultMetaDescription)
    }
  }, [page])

  // Unknown id: keep the URL, show the site's not-found copy, offer home.
  // Never invents a legal page to satisfy a bad id.
  if (!page) {
    return (
      <section className="section-dvh pt-16">
        <div className="container-page flex flex-col items-center justify-center py-section text-center">
          <h1 className="text-h2 font-bold text-foreground">{initiative.notFound.title}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/80">
            {initiative.notFound.body}
          </p>
          <Link to="/" className="btn-secondary mt-8">
            {initiative.notFound.ctaLabel}
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section-dvh pt-16">
      <div className="container-page flex flex-col justify-center py-section">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-bold text-muted-ink transition-colors hover:text-primary"
        >
          <ChevronIcon className="h-4 w-4 rotate-180 rtl:rotate-0" />
          {legal.backLabel}
        </Link>

        <div className="mx-auto mt-8 w-full max-w-3xl">
          <h1 className="text-h2 font-bold text-foreground">{page.label}</h1>
          <p className="mt-4 max-w-2xl text-lead text-foreground/85">{page.intro}</p>

          <div className="mt-10 space-y-10">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-h3 font-bold text-foreground">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 24)}
                    className="mt-4 text-lg leading-relaxed text-foreground/75"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
