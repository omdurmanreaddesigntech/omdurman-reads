/**
 * Vision
 *
 * Purpose:
 * Presents the initiative's vision ("رؤيتنا") and mission ("رسالتنا") as
 * two side-by-side statements answering "لماذا نعمل؟".
 *
 * Why it exists:
 * Vision and mission are conceptually paired, so one section hosts both  - 
 * each as its own heading  -  keeping the narrative together without
 * adding an extra page section.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.vision` and `initiative.mission`
 * (src/data/initiative.json).
 *
 * Heading hierarchy:
 * Each card carries an h2 (styled at the card-title size); the section
 * itself has no outer heading because the two cards are its headings.
 */
import initiative from '../data/initiative.json'
import SectionHeading from './SectionHeading'

const blocks = [
  { title: 'رؤيتنا', source: 'vision' },
  { title: 'رسالتنا', source: 'mission' },
]

export default function Vision() {
  return (
    <section id="vision" className="py-section">
      <div className="container-page">
        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((block) => {
            const data = initiative[block.source]
            return (
              <article
                key={block.source}
                className="rounded-card bg-card p-6 shadow-card md:p-8"
              >
                <SectionHeading title={data.title} className="text-start" />
                <div className="mt-5 space-y-4 text-base leading-relaxed">
                  {data.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
