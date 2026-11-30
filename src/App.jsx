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
import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Vision from './components/Vision'
import Goals from './components/Goals'
import WhatWeDo from './components/WhatWeDo'
import LandingLeaderboard from './components/LandingLeaderboard'
import OfficesPreview from './components/OfficesPreview'
import GalleryPreview from './components/GalleryPreview'
import Future from './components/Future'
import JoinUs from './components/JoinUs'
import Footer from './components/Footer'
import Reveal from './components/Reveal'
import BackToTop from './components/BackToTop'
import NotFound from './components/NotFound'
import ErrorBoundary from './components/ErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import legal from './data/legal.json'

// Detail pages are not needed for the landing page's first paint, so they
// are split into their own chunks (see the build output: index + separate
// office/legal bundles). Their JSON and component code then load only when
// a visitor actually opens an office or legal page, and cache separately
// from the shell.
const OfficesPage = lazy(() => import('./components/OfficesPage'))
const OfficeDetail = lazy(() => import('./components/OfficeDetail'))
const LegalPage = lazy(() => import('./components/LegalPage'))
const ChallengePage = lazy(() => import('./components/ChallengePage'))
const GalleryPage = lazy(() => import('./components/GalleryPage'))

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

/**
 * PageFallback
 *
 * Purpose:
 * Shown while a lazily-imported page chunk (office detail, legal) loads on
 * first navigation. Same full-height rhythm as a real page so there is no
 * layout jump, and a screen-reader announcement via role="status".
 */
function PageFallback() {
  return (
    <div className="section-dvh pt-16" role="status" aria-busy="true">
      <div className="container-page flex items-center justify-center py-section">
        <span className="sr-only">جارٍ تحميل الصفحة</span>
      </div>
    </div>
  )
}

/**
 * PageErrorBoundary
 *
 * Purpose:
 * Route-keyed wrapper around the lazily-loaded page area so a render error
 * (or a failed lazy-chunk load) shows the generic Arabic fallback instead of
 * a blank screen, and recovers the moment the visitor navigates. Keying by
 * pathname resets the boundary on every route change - one broken page never
 * traps the visitor. Navbar/Footer live outside this boundary on purpose,
 * so the visitor can always navigate away.
 */
function PageErrorBoundary({ children }) {
  const { pathname } = useLocation()
  return <ErrorBoundary key={pathname}>{children}</ErrorBoundary>
}

/** The landing page: Hero stays visible, Top-10 leaderboard follows directly, then the narrative sections. */
function LandingPage() {
  return (
    <>
      <Hero />

      {/* Sections below the fold reveal once in view (see Reveal.jsx). */}
      <Reveal>
        <LandingLeaderboard />
      </Reveal>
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
        <OfficesPreview />
      </Reveal>
      <Reveal>
        <GalleryPreview />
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
    <AuthProvider>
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
          <PageErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route index element={<LandingPage />} />
                <Route path="offices" element={<OfficesPage />} />
                <Route path="offices/:officeId" element={<OfficeDetail />} />
                <Route path="challenge" element={<ChallengePage />} />
                <Route path="gallery" element={<GalleryPage />} />
                {/* Legal/footer pages: paths come from legal.json so adding a
                 * page (or changing its slug) touches data, not routing. */}
                {legal.pages.map((page) => (
                  <Route key={page.id} path={page.path} element={<LegalPage pageId={page.id} />} />
                ))}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </PageErrorBoundary>
        </main>

        <Footer />
        <BackToTop />
      </div>
    </AuthProvider>
  )
}
