/**
 * About
 *
 * Purpose:
 * Introduces the initiative ("عن المبادرة"): who the initiative is, why it
 * exists, and how it works, ending with a visually emphasized statement.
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
 * single emphasis statement rendered as the closing pull-quote.
 */
import initiative from '../data/initiative.json'
import SectionHeading from './SectionHeading'

export default function About() {
  const { about } = initiative

  return (
    <section id="about" className="py-section">
      <div className="container-page">
        <SectionHeading title={about.title} className="flex flex-col items-center text-center" />

        <div className="mx-auto mt-10 max-w-3xl space-y-5 text-lg">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          <p className="border-s-4 border-accent ps-4 text-lead font-bold text-primary">
            {about.emphasis}
          </p>
        </div>
      </div>
    </section>
  )
}
