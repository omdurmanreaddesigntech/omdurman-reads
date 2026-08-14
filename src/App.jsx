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
 * Data flow:
 * Every section imports its own slice of the data files
 * (src/data/*.json) directly - no props are threaded between sections.
 * The composition is a flat list, so content edits never touch App and
 * adding a section is one import + one line below.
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
import Reveal from './components/Reveal'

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

      <main id="main">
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
      </main>

      <Footer />
    </div>
  )
}
