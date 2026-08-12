/**
 * Public site configuration.
 *
 * Why it exists:
 * Keeps values that may change independently from the UI  -  the WhatsApp
 * community link and social URLs  -  out of individual components, so a
 * future update touches exactly one file.
 *
 * Used by:
 * Navbar.jsx, JoinUs.jsx, Footer.jsx
 */
export const siteConfig = {
  /**
   * Official WhatsApp community link.
   *
   * Not available yet  -  keep the placeholder. Do not invent a number or
   * a fake URL. When the initiative provides the official link, replace
   * this single string only.
   */
  whatsappCommunityUrl: 'REPLACE_WITH_OFFICIAL_WHATSAPP_LINK',

  /**
   * Official social media URLs.
   *
   * Empty until officially confirmed. Icons are hidden when these are
   * empty so the site never links to a guessed page.
   */
  social: {
    facebook: '',
    instagram: '',
  },
}

/**
 * Public brand assets.
 *
 * Why it exists:
 * Centralizes replaceable identity assets so the official logo can be
 * added later without modifying UI components. When the official SVG is
 * available, drop it at public/assets/logo/ and set `logo` to its path.
 *
 * Used by:
 * BrandLogo.jsx
 */
export const brandAssets = {
  logo: '',
}

/**
 * Whether a usable WhatsApp community link is configured yet.
 *
 * Why it exists:
 * The join CTA must render structurally even before an official link
 * exists, without pointing at a fake destination. Components call this
 * to decide between a placeholder button and a real external link.
 *
 * Called by:
 * JoinButton.jsx
 *
 * @returns {boolean} True when a real, non-placeholder URL is configured.
 */
export function isWhatsappAvailable() {
  const url = siteConfig.whatsappCommunityUrl.trim()
  return url !== '' && url !== 'REPLACE_WITH_OFFICIAL_WHATSAPP_LINK'
}
