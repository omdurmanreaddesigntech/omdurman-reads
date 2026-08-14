/**
 * About
 *
 * Purpose:
 * Introduces the initiative ("عن المبادرة"): who the initiative is, why it
 * exists, and how it works, leading with the emphasized statement.
 *
 * Why it exists:
 * This is the first narrative chapter ("من نحن؟") that answers the
 * initiative's identity before any of its goals or activities.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.about` (src/data/initiative.json): paragraphs[] and a
 * single emphasis statement rendered as the leading lede.
 *
 * Layout (owner-selected 2026-08-13, "02 - Deep-teal panel", restyled for
 * the 2026-08-13 global navy redesign):
 * The whole chapter sits in one deep-blue card (bg-panel - the same tone
 * as the vignette center), separated from the page by a soft white ring
 * and the card shadow so it reads as the focal panel, white text
 * throughout (AA on the deep blue), a soft light circle in the corner,
 * the emphasis leading the body. Selected from the About layout gallery
 * (dev-only gallery deleted pre-ship 2026-08-13).
 */
import initiative from '../data/initiative.json'

export default function About() {
  const { about } = initiative

  return (
    <section id="about" className="section-dvh relative overflow-hidden">
      <div className="container-page py-section">
        <div className="relative overflow-hidden rounded-card bg-panel p-8 text-white ring-1 ring-white/10 shadow-card md:p-14">
          {/* Soft light circle: decorative depth on the teal field, screen-reader hidden. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -end-10 -top-10 h-44 w-44 rounded-full bg-white/10"
          />
          <p className="text-sm font-bold text-white">{initiative.descriptor}</p>
          <h2 className="mt-2 text-h2 font-bold">{about.title}</h2>
          <div aria-hidden="true" className="mt-6 h-px w-16 bg-white/30" />
          <p className="mt-8 max-w-3xl text-lead font-bold md:text-h3">{about.emphasis}</p>
          <div className="mt-8 space-y-5 md:max-w-3xl">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
