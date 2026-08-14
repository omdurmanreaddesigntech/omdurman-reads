/**
 * Footer
 *
 * Purpose:
 * Closes the page with the brand, quick navigation, confirmed social
 * links, and copyright.
 *
 * Why it exists:
 * A landing page needs a stable ending point: repeated navigation for
 * users who scrolled to the bottom, and a home for future contact/social
 * links without touching other components.
 *
 * Used by:
 * App.jsx
 *
 * Data:
 * Reads the initiative name/tagline (src/data/initiative.json),
 * navigation items (same source as Navbar), and siteConfig/brandAssets
 * (src/config/site.js).
 *
 * Important behavior:
 * Contact and social chips render only for values that are officially
 * configured. Empty values are hidden entirely  -  the site never links to
 * a guessed page, number, or address.
 */
import initiative from '../data/initiative.json'
import { siteConfig } from '../config/site'
import BrandLogo from './BrandLogo'

const navigation = initiative.navigation

// Each key must match a slot in siteConfig.social. Empty values render
// nothing, so confirmed URLs appear automatically without code changes.
const socialLinks = [
  { key: 'facebook', label: 'فيسبوك', iconPath: 'M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z' },
  { key: 'instagram', label: 'إنستغرام', iconPath: 'M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1-3.2 0-3.6 0-4.8-.1-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 2.4c-3.1 0-3.4 0-4.6.1-2.4.1-3.4 1.1-3.5 3.5-.1 1.2-.1 1.5-.1 4.6s0 3.4.1 4.6c.1 2.4 1.1 3.4 3.5 3.5 1.2.1 1.5.1 4.6.1s3.4 0 4.6-.1c2.4-.1 3.4-1.1 3.5-3.5.1-1.2.1-1.5.1-4.6s0-3.4-.1-4.6c-.1-2.4-1.1-3.4-3.5-3.5-1.2-.1-1.5-.1-4.6-.1zm0 2.1a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zm0 2.4a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8zm5.6-2.9a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z' },
]

// Contact channels mirror siteConfig.contact. `prefix` turns the raw value
// into a working href (mailto:/tel:); `kind: 'stroke'` renders these as
// outline icons (matching the site's stroke style) instead of solid fills.
const contactLinks = [
  { key: 'email', label: 'البريد الإلكتروني', prefix: 'mailto:', kind: 'stroke', iconPath: 'M2 4h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 3 10 7 10-7' },
  { key: 'phone', label: 'الهاتف', prefix: 'tel:', kind: 'stroke', iconPath: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 4.12 4.18 2 2 0 0 1 6.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z' },
]

// All reachable chips (social + contact) share one render path; a chip
// appears only when its configured value is non-empty.
const contactChips = [
  ...socialLinks.map((link) => ({ ...link, kind: 'fill', value: siteConfig.social[link.key], prefix: '' })),
  ...contactLinks.map((link) => ({ ...link, value: siteConfig.contact[link.key] })),
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border-soft bg-muted-surface py-12">
      <div className="container-page">
        <div className="flex flex-col items-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-start">
          <div className="max-w-sm">
            <BrandLogo className="h-12 w-auto" />
            <p className="mt-3 text-sm leading-relaxed text-muted-ink">{initiative.tagline}</p>
          </div>

          <nav aria-label="روابط الصفحة">
            <ul className="space-y-2">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-block py-1.5 text-sm text-muted-ink transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <ul className="flex items-center gap-4 md:justify-start justify-center">
              {contactChips.map(({ key, label, iconPath, value, prefix, kind }) => {
                if (!value) return null
                // External (social) chips open in a new tab with noopener
                // noreferrer; mailto:/tel: chips act in place (no target).
                const isStroke = kind === 'stroke'
                return (
                  <li key={key}>
                    <a
                      href={`${prefix}${value}`}
                      target={prefix ? undefined : '_blank'}
                      rel={prefix ? undefined : 'noopener noreferrer'}
                      aria-label={label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-card bg-background text-muted-ink transition-colors hover:bg-primary hover:text-background"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill={isStroke ? 'none' : 'currentColor'}
                        stroke={isStroke ? 'currentColor' : 'none'}
                        strokeWidth={isStroke ? 2 : 0}
                        strokeLinecap={isStroke ? 'round' : undefined}
                        strokeLinejoin={isStroke ? 'round' : undefined}
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d={iconPath} />
                      </svg>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-border-soft pt-6 text-center text-sm text-muted-ink">
          © {currentYear} {initiative.name}  -  {initiative.descriptor}
        </p>
      </div>
    </footer>
  )
}
