/**
 * ErrorBoundary
 *
 * Purpose:
 * Top-level error boundary for the routed page area. If any page (landing,
 * office detail, legal, not-found) throws during render - including a lazy
 * chunk failing to load - the SPA would otherwise unmount to a blank white
 * screen in production.
 *
 * Why it exists:
 * Cross-cutting security/UX requirement: production users must never see a
 * component stack trace or a dead screen. A generic Arabic fallback with a
 * working "back to home" link is shown instead; Navbar/Footer (rendered
 * outside this boundary in App.jsx) stay functional so the visitor can
 * always navigate away.
 *
 * Placement:
 * App.jsx wraps <Suspense> with a pathname-keyed instance of this boundary
 * (the key resets the boundary on route change, so one broken page never
 * traps the visitor - the next navigation gets a fresh boundary).
 *
 * Used by:
 * App.jsx (route area only).
 *
 * Data:
 * Fallback copy is static chrome (like the skip link in App.jsx), not
 * initiative content - it must render even when the data layer itself
 * failed to load, so it is deliberately not read from initiative.json.
 */
import { Component } from 'react'
import { Link } from 'react-router-dom'

// The site-level title from index.html, captured once so a recovered
// boundary can restore exactly what the page had before the error. The
// landing page never sets its own title, so without this restore the error
// title would stick after navigating home.
const defaultDocumentTitle = document.title
const errorTitle = 'حدث خطأ غير متوقع - أمدرمان تقرأ'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  // No console.error here on purpose: React already reports boundary errors
  // (with the component stack) to the console itself. Keeping this file
  // console-free preserves the production-build audit property that src
  // contains zero console.* calls.
  componentDidCatch() {
    document.title = errorTitle
  }

  // The boundary is keyed by pathname in App.jsx, so a recovered boundary is
  // a fresh instance that mounts after navigation. Child pages set their own
  // titles in effects that run before this, so only the stuck error title
  // (e.g. after navigating home to the title-less landing page) is reset.
  componentDidMount() {
    if (document.title === errorTitle) document.title = defaultDocumentTitle
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section-dvh pt-16">
          <div className="container-page flex flex-col items-center justify-center py-section text-center">
            <h1 className="text-h2 font-bold text-heading">حدث خطأ غير متوقع</h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/80">
              عذراً، حدثت مشكلة أثناء عرض هذه الصفحة. جرّب العودة إلى الرئيسية أو أعد تحميل الصفحة.
            </p>
            <Link to="/" className="btn-secondary mt-8">
              العودة إلى الرئيسية
            </Link>
          </div>
        </section>
      )
    }
    return this.props.children
  }
}
