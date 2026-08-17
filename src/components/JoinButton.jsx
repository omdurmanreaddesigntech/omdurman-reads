/**
 * JoinButton
 *
 * Purpose:
 * The site's primary "انضم إلينا" call to action, used in the final join
 * section and the mobile-menu join item.
 *
 * Why it exists:
 * The official WhatsApp community link is not available yet, but the CTA
 * must already exist visually and structurally without pointing at a fake
 * destination. This component centralizes that behavior: with no official
 * URL it renders a disabled placeholder button; the moment the URL is
 * configured, it becomes a real external link  -  no component changes
 * required, only src/config/site.js.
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
