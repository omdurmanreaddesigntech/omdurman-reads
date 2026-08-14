/**
 * Public site configuration.
 *
 * Why it exists:
 * Keeps values that may change independently from the UI  -  the WhatsApp
 * community link, social URLs, and contact channels  -  out of individual
 * components, so a future update touches exactly one file.
 *
 * Used by:
 * Footer.jsx (siteConfig), JoinButton.jsx (siteConfig +
 * isWhatsappAvailable), BrandLogo.jsx (brandAssets). Navbar imports
 * JoinButton for its mobile menu join item (which reads this file); the
 * Navbar desktop CTA and JoinUs do not - their join CTA is an anchor scroll
 * to #join.
 */
export const siteConfig = {
  /**
   * Official WhatsApp community link.
   *
   * Empty on purpose: the official link is not available yet. Do not invent
   * a number or a fake URL. When the initiative provides the official link,
   * replace this single string only; the UI switches automatically.
   */
  whatsappCommunityUrl: '',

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

  /**
   * Official contact channels.
   *
   * Empty until officially provided - never invent an email address or a
   * phone number. The footer renders a contact chip only when a value
   * exists here.
   */
  contact: {
    email: '',
    phone: '',
  },
}

/**
 * Public brand assets.
 *
 * Why it exists:
 * Centralizes replaceable identity assets so the official logo can be
 * swapped without modifying UI components. `logo` is the bundled asset
 * import (Vite hashes it into /assets on build).
 *
 * Used by:
 * BrandLogo.jsx
 */
import logoUrl from '../assets/logo/Logo.jpeg'

export const brandAssets = {
  logo: logoUrl,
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
