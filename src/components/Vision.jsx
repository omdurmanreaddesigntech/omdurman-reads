/**
 * Vision
 *
 * Purpose:
 * Presents the initiative's vision ("رؤيتنا") and mission ("رسالتنا") as a
 * paired statement answering "لماذا نعمل؟".
 *
 * Why it exists:
 * Vision and mission are conceptually paired, so one section hosts both -
 * each as its own heading - keeping the narrative together without adding
 * an extra page section.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.vision` and `initiative.mission`
 * (src/data/initiative.json).
 *
 * Heading hierarchy:
 * Two h2s, one per statement, in a two-column editorial grid. The section
 * itself has no outer heading because these two are its headings.
 *
 * Data note:
 * Vision/mission have NO `emphasis` field (unlike About). For each block,
 * `paragraphs[0]` is the lead idea and `paragraphs[1]` is the supporting
 * prose. Titles come from the data, so no Arabic heading text is
 * hardcoded here.
 *
 * Layout (owner-selected 2026-08-13, "31 - Quiet"):
 * A quiet modern editorial treatment. No cards, no blocks, no teal fields.
 * Two restrained columns on the soft muted surface, each opened by an ink
 * heading (the short accent hairline was removed per owner request
 * 2026-08-13), a bold lead, and muted support prose. The typography
 * carries the design; accent is decorative only, per the design lock.
 * Selected from the Vision layout gallery (dev-only gallery deleted
 * pre-ship 2026-08-13).
 */
import initiative from '../data/initiative.json'

const { vision, mission } = initiative

export default function Vision() {
  return (
    <section id="vision" className="section-dvh py-section bg-muted-surface">
      <div className="container-page">
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2 md:gap-16 lg:gap-24">
          {[vision, mission].map((block) => (
            <div key={block.title}>
              <h2 className="text-h2 font-bold text-heading">{block.title}</h2>
              <p className="mt-4 text-lead font-bold">{block.paragraphs[0]}</p>
              <div className="mt-4 space-y-3 text-foreground/75">
                {block.paragraphs.slice(1).map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
