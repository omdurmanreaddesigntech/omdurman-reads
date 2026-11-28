/**
 * Public site configuration.
 *
 * Why it exists:
 * Keeps values that may change independently from the UI  -  the WhatsApp
 * community link, social URLs, and contact channels  -  out of individual
 * components, so a future update touches exactly one file.
 *
 * Used by:
 * JoinButton.jsx (siteConfig.whatsappCommunityUrl + isWhatsappAvailable),
 * BrandLogo.jsx (brandAssets). Navbar imports JoinButton for its mobile
 * menu join item (which reads this file); the Navbar desktop CTA and JoinUs
 * do not - their join CTA is an anchor scroll to #join.
 *
 * Note on `siteConfig.social` / `siteConfig.contact`: these are retained as
 * client placeholders but currently have NO consumer - the old footer
 * contact/social chips were removed (2026-08-13) and the minimal footer
 * imports no config. Re-wire them when a future component needs them.
 */
export const siteConfig = {
  /**
   * Official WhatsApp community link.
   *
   * Provided by the initiative (2026-08-28). Stored as the bare canonical
   * invite URL - the `?s=cl&p=a&ilr=4` share-sheet params WhatsApp appends
   * are tracking noise, not part of the invite code. The join CTA
   * (JoinButton) renders a real external link the moment this is non-empty.
   */
  whatsappCommunityUrl: 'https://chat.whatsapp.com/Fbum5u08RHIBwvb3HvIFYK',

  /**
   * Optional dedicated coordinator WhatsApp phone (international digits, e.g.
   * "2499XXXXXXXX") for direct Friday Check-In prefill via `wa.me`. Empty
   * until officially provided - when empty, Check-In uses Copy + WhatsApp
   * Share picker + the community link above.
   */
  challengeWhatsappPhone: '',

  /**
   * Official social media URLs.
   *
   * Empty until officially confirmed. Currently no consumer (the footer
   * chips were removed 2026-08-13); kept as the client placeholders.
   */
  social: {
    facebook: '',
    instagram: '',
  },

  /**
   * Official contact channels.
   *
   * Empty until officially provided - never invent an email address or a
   * phone number. Currently no consumer (see the header note); kept as the
   * client placeholders.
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
 * import (Vite hashes it into /assets on build); `logoWebp` is the same
 * artwork encoded as WebP (~40% smaller, see BrandLogo which serves it via
 * <picture> with the JPEG as fallback).
 *
 * Used by:
 * BrandLogo.jsx
 */
import logoUrl from '../assets/logo/Logo.jpeg'
import logoWebpUrl from '../assets/logo/Logo.webp'

export const brandAssets = {
  logo: logoUrl,
  logoWebp: logoWebpUrl,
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
