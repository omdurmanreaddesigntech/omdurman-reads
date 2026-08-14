/**
 * App
 *
 * Purpose:
 * The application shell: shared chrome (skip link, Navbar, Footer) around
 * the routed pages. The site has three route families:
 *   "/"                     - the landing page (Hero + all sections)
 *   "/offices/:officeId"    - one initiative office (OfficeDetail)
 *   legal page paths        - /privacy, /terms, /ip, /legal (LegalPage;
 *                             paths generated from src/data/legal.json)
 *   "*"                     - a not-found page for unknown paths
 *
 * Why it exists:
 * The landing page is the initiative's front door; the per-office routes
 * give each office card's "اقرأ المزيد" a real destination instead of a
 * dead placeholder. Routing lives here so Navbar/Footer (shared across
 * every route) and the section list (landing only) stay separate.
 *
 * Route-aware navigation:
 * Navbar and Footer turn anchor navigation into React Router links that
 * work from any route (see Navbar.jsx / Footer.jsx). ScrollManager is the
 * single place that decides where the window sits on every navigation:
 *   - a hash ("/#offices") scrolls to that section once the page mounted
 *   - any other path change scrolls back to the top
 *
 * Data flow:
 * Every section imports its own slice of the data files
 * (src/data/*.json) directly - no props are threaded between sections.
 *
 * The visitor narrative (per the approved v1 information architecture):
 * من نحن؟ (About) → لماذا نعمل؟ (Vision/Mission) → ماذا نريد؟ (Goals) →
 * ما نقدمه (WhatWeDo) → من يعمل معنا؟ (Offices) → إلى أين نتجه؟
 * (Future) → كيف أكون جزءاً من ذلك؟ (JoinUs).
 *
 * Accessibility:
 * The skip link is the first focusable element and jumps keyboard users
 * past the sticky navbar straight to the main content. The not-found page
 * is a normal <main> so it participates in the same navigation flow.
 */
import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Vision from './components/Vision'
import Goals from './components/Goals'
import WhatWeDo from './components/WhatWeDo'
import Offices from './components/Offices'
import Future from './components/Future'
import JoinUs from './components/JoinUs'
import OfficeDetail from './components/OfficeDetail'
import LegalPage from './components/LegalPage'
import Footer from './components/Footer'
import Reveal from './components/Reveal'
import initiative from './data/initiative.json'
import legal from './data/legal.json'
import Icon from './components/icons'

/**
 * ScrollManager
 *
 * Purpose:
 * Owns the window scroll position on every navigation.
 *
 * Why it exists:
 * With client-side routing, scrolling is no longer the browser's default:
 * a path change leaves the window wherever the old page ended. Hash links
 * ("/#offices") must find their section after the new page mounts, and
 * plain path changes must return to the top. Both live here so no route
 * can forget them.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      // Wait one frame so the target page has mounted and sections have
      // real positions before measuring; sections keep scroll-margin-top
      // (index.css) so the fixed navbar never covers the target.
      requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView()
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  return null
}

function NotFound() {
  return (
    <section className="section-dvh pt-16">
      <div className="container-page flex flex-col items-center justify-center py-section text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-card bg-primary/10 text-primary ring-1 ring-primary/10">
          <Icon name="book" className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-h2 font-bold text-foreground">{initiative.notFound.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/80">{initiative.notFound.body}</p>
        <Link to="/" className="btn-secondary mt-8">
          {initiative.notFound.ctaLabel}
        </Link>
      </div>
    </section>
  )
}

/** The landing page: Hero stays visible, the rest reveals on scroll. */
function LandingPage() {
  return (
    <>
      <Hero />

      {/* Sections below the fold reveal once in view (see Reveal.jsx). */}
      <Reveal>
        <About />
      </Reveal>
      <Reveal>
        <Vision />
      </Reveal>
      <Reveal>
        <Goals />
      </Reveal>
      <Reveal>
        <WhatWeDo />
      </Reveal>
      <Reveal>
        <Offices />
      </Reveal>
      <Reveal>
        <Future />
      </Reveal>
      <Reveal>
        <JoinUs />
      </Reveal>
    </>
  )
}

export default function App() {
  return (
    <div id="top">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-primary focus:px-4 focus:py-2 focus:text-background"
      >
        تخطى إلى المحتوى الرئيسي
      </a>

      <Navbar />
      <ScrollManager />

      <main id="main">
        <Routes>
          <Route index element={<LandingPage />} />
          <Route path="offices/:officeId" element={<OfficeDetail />} />
          {/* Legal/footer pages: paths come from legal.json so adding a
           * page (or changing its slug) touches data, not routing. */}
          {legal.pages.map((page) => (
            <Route key={page.id} path={page.path} element={<LegalPage pageId={page.id} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}
