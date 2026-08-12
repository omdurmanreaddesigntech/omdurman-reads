/**
 * Hero
 *
 * Purpose:
 * The first visual introduction to the initiative: name, tagline, and the
 * primary join CTA, over a soft decorative backdrop.
 *
 * Why it exists:
 * The hero establishes the single h1 of the page and sets the narrative
 * tone before any content section, guiding visitors toward the join CTA.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.hero` (src/data/initiative.json).
 *
 * Important behavior:
 * Decorative shapes are aria-hidden and pointer-events-none so they never
 * interfere with focus or screen readers.
 */
import initiative from '../data/initiative.json'
import JoinButton from './JoinButton'

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative backdrop  -  pure visual, invisible to assistive tech. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -start-24 top-8 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -end-24 bottom-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="container-page relative flex flex-col items-center py-16 text-center md:py-24">
        <h1 className="text-hero font-bold text-foreground">
          {initiative.hero.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted-ink">{initiative.hero.tagline}</p>
        <JoinButton
          label={initiative.hero.ctaLabel}
          className="btn-primary mt-10 w-full sm:w-auto"
        />
      </div>
    </section>
  )
}
