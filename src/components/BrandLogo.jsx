/**
 * BrandLogo
 *
 * Purpose:
 * Renders the initiative's visual identity in the header and footer.
 *
 * Why it exists:
 * The brand appears in more than one place, so the image tag (with an
 * accessible name) lives in one component. The asset path is configured
 * in src/config/site.js (`brandAssets.logo`), so swapping the logo touches
 * that one file only.
 *
 * Used by:
 * Navbar.jsx
 *
 * Data:
 * Reads `brandAssets.logo` + `brandAssets.logoWebp` (src/config/site.js)
 * and the initiative name (src/data/initiative.json).
 *
 * Important behavior:
 * Callers pass a size via `className` (the logo is a 3:2 JPEG: h-10 in
 * the navbar, h-12 in the footer, w-auto keeps the ratio). The image is
 * framed in a white chip (`bg-logo-chip`, rounded-card, hairline ring) so
 * both halves of the two-tone banner stay legible against any surface -
 * the JPEG is opaque, so without the chip its navy zones would merge into
 * a navy field and its white zones would float as broken slabs. The chip
 * is intentionally theme-invariant: `--color-primary` turns navy in the
 * light theme, which would swallow the logo's navy zones, so the chip uses
 * the dedicated `--color-logo-chip` (white in both themes) and a theme-aware
 * `--color-logo-ring` hairline (see index.css). `overflow-hidden` clips the
 * JPEG's square corners to the card radius; `shrink-0` keeps the brand mark
 * from squishing; `aspect-[3/2]` reserves the image's box before load (no
 * layout shift). A future empty path falls back to the typographic name.
 */
import { brandAssets } from '../config/site'
import initiative from '../data/initiative.json'

export default function BrandLogo({ className }) {
  if (brandAssets.logo) {
    return (
      <span className="inline-flex shrink-0 overflow-hidden rounded-card bg-logo-chip shadow-card ring-1 ring-logo-ring">
        {/* WebP when supported (most modern browsers), JPEG fallback always.
         * Same artwork, ~40% fewer bytes on the wire. */}
        <picture>
          <source srcSet={brandAssets.logoWebp} type="image/webp" />
          <img
            src={brandAssets.logo}
            alt={initiative.name}
            className={`${className} max-w-none aspect-[3/2]`}
          />
        </picture>
      </span>
    )
  }

  return <span className={className}>{initiative.name}</span>
}
