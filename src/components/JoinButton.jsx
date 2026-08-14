/**
 * JoinButton
 *
 * Purpose:
 * The site's primary "انضم إلينا" call to action, used in the hero and the
 * final join section.
 *
 * Why it exists:
 * The official WhatsApp community link is not available yet, but the CTA
 * must already exist visually and structurally without pointing at a fake
 * destination. This component centralizes that behavior: with no official
 * URL it renders a disabled placeholder button marked "قريباً"; the moment
 * the URL is configured, it becomes a real external link  -  no component
 * changes required, only src/config/site.js.
 *
 * Used by:
 * Hero.jsx, JoinUs.jsx, Navbar.jsx (mobile menu join item)
 *
 * Data:
 * `label`  -  CTA text. `unavailableLabel`  -  shown next to the CTA while
 * the link is pending. `className`  -  styling from the caller.
 * `onClick`  -  optional; forwarded to both the real link and the
 * placeholder (Navbar passes `closeMenu` so the menu closes when the
 * WhatsApp link opens).
 *
 * Note:
 * Callers pass only `label`, so the default 'قريباً' is used. The matching
 * value `join.unavailableLabel` in initiative.json is currently not wired
 * through - either caller (JoinUs.jsx) or JSON key stays, whichever wins
 * the F5 decision.
 */
import { isWhatsappAvailable, siteConfig } from '../config/site'

export default function JoinButton({ label, unavailableLabel = 'قريباً', className, onClick }) {
  if (isWhatsappAvailable()) {
    return (
      <a
        href={siteConfig.whatsappCommunityUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
      >
        {label}
      </a>
    )
  }

  // Placeholder state: a real disabled button, not a dead link, so the CTA
  // is keyboard/screen-reader visible yet never navigates nowhere.
  return (
    <button type="button" disabled onClick={onClick} className={`${className} disabled:cursor-not-allowed`}>
      {label}
      <span className="ms-2 rounded-pill bg-background/10 px-2 py-0.5 text-xs font-bold text-background">
        {unavailableLabel}
      </span>
    </button>
  )
}
