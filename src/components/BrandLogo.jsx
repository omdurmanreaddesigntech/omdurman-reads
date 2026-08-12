/**
 * BrandLogo
 *
 * Purpose:
 * Renders the initiative's visual identity in the header, hero, and footer.
 *
 * Why it exists:
 * The official logo is not available yet. Until it is, a tasteful
 * typographic treatment of the name is shown. Both variants are rendered
 * from this one component so replacing the placeholder later touches a
 * single place: drop the SVG into public/assets/logo/ and set
 * `brandAssets.logo` in src/config/site.js.
 *
 * Used by:
 * Navbar.jsx, Hero.jsx, Footer.jsx
 *
 * Data:
 * Reads `brandAssets.logo` (src/config/site.js) and the initiative name
 * (src/data/initiative.json).
 *
 * Important behavior:
 * An empty `brandAssets.logo` renders the typographic fallback; a set
 * path renders the official image with an accessible name.
 */
import { brandAssets } from '../config/site'
import initiative from '../data/initiative.json'

export default function BrandLogo({ className }) {
  if (brandAssets.logo) {
    return <img src={brandAssets.logo} alt={initiative.name} className={className} />
  }

  return <span className={className}>{initiative.name}</span>
}
