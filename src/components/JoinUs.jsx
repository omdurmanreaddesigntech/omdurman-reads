/**
 * JoinUs
 *
 * Purpose:
 * The conversion climax ("مكانك معانا / انضم إلينا"): invites the visitor
 * to become part of the initiative with the site's primary WhatsApp CTA.
 *
 * Why it exists:
 * This is the final chapter of the narrative ("كيف أكون جزءاً من ذلك؟").
 * The section is visually set apart on a muted band so the page closes
 * with a clear, single call to action.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads `initiative.join` (src/data/initiative.json): question lines,
 * opening statement, body copy, and CTA labels. The CTA itself is handled
 * by JoinButton, which stays a disabled placeholder until the official
 * WhatsApp link is configured in src/config/site.js.
 */
import initiative from '../data/initiative.json'
import SectionHeading from './SectionHeading'
import JoinButton from './JoinButton'

export default function JoinUs() {
  const { join } = initiative

  return (
    <section id="join" className="section-dvh bg-muted-surface py-section">
      <div className="container-page flex flex-col items-center text-center">
        <SectionHeading title={join.title} className="flex flex-col items-center" />

        <ul className="mt-10 space-y-3 text-h3 font-bold text-foreground">
          {join.lines.map((line) => (
            <li key={line.slice(0, 24)}>{line}</li>
          ))}
        </ul>

        <p className="mt-8 text-lead font-bold text-primary">{join.opening}</p>
        <p className="mx-auto mt-4 max-w-2xl text-lg">{join.body}</p>
        <p className="mt-6 text-lead font-bold text-foreground">{join.closing}</p>
        {/* The CTA receives only `label`: `unavailableLabel` keeps JoinButton's
         * default 'قريباً', and initiative.join.unavailableLabel is not passed
         * (AUDIT-PLAN F5, open - see CODEBASE_GUIDE section 13.2). */}
        <JoinButton label={join.ctaLabel} className="btn-primary mt-10 w-full sm:w-auto" />
      </div>
    </section>
  )
}
