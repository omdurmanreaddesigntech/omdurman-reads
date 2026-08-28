/**
 * JoinButton
 *
 * Purpose:
 * The site's primary "انضم إلينا" call to action, used in the final join
 * section and the mobile-menu join item.
 *
 * Why it exists:
 * Centralizes the join CTA's two states: with the official WhatsApp
 * community URL configured (site.js) it renders a real external link; if
 * the URL is ever cleared it falls back to a disabled placeholder button
 * so the CTA never points at a fake destination. No component changes are
 * required to swap states, only src/config/site.js.
 *
 * Used by:
 * Hero.jsx (`lg:hidden` - mobile/tablet only), JoinUs.jsx, Navbar.jsx
 * (mobile-menu join item; the whole menu is lg:hidden). Never renders on
 * desktop (owner request 2026-08-15).
 *
 * Data:
 * `label`  -  CTA text. `className`  -  styling from the caller.
 * `onClick`  -  optional; forwarded to both the real link and the
 * placeholder (Navbar passes `closeMenu` so the menu closes when the
 * WhatsApp link opens).
 */
import { isWhatsappAvailable, siteConfig } from '../config/site'

export default function JoinButton({ label, className, onClick }) {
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
    </button>
  )
}
