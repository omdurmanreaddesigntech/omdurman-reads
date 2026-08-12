/**
 * App
 *
 * Purpose:
 * Composes the single landing page from its sections in narrative order.
 *
 * Why it exists:
 * App is the only place that knows the page-level structure and heading
 * order; each section below stays a self-contained component.
 *
 * The visitor narrative (per the approved v1 information architecture):
 * من نحن؟ (About) → لماذا نعمل؟ (Vision/Mission) → ماذا نريد؟ (Goals) →
 * ماذا نفعل؟ (WhatWeDo) → من يعمل معنا؟ (Offices) → إلى أين نتجه؟
 * (Future) → كيف أكون جزءاً من ذلك؟ (JoinUs).
 *
 * Accessibility:
 * The skip link is the first focusable element and jumps keyboard users
 * past the sticky navbar straight to the main content.
 */
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Vision from './components/Vision'
import Goals from './components/Goals'
import WhatWeDo from './components/WhatWeDo'
import Offices from './components/Offices'
import Future from './components/Future'
import JoinUs from './components/JoinUs'
import Footer from './components/Footer'

export default function App() {
  return (
    <div id="top">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        تخطى إلى المحتوى الرئيسي
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <About />
        <Vision />
        <Goals />
        <WhatWeDo />
        <Offices />
        <Future />
        <JoinUs />
      </main>

      <Footer />
    </div>
  )
}
