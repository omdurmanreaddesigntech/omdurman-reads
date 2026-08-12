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
 * Social icons render only for URLs that are officially configured. Empty
 * URLs are hidden entirely  -  the site never links to a guessed page.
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

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border-soft bg-background py-12">
      <div className="container-page">
        <div className="flex flex-col items-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-start">
          <div className="max-w-sm">
            <BrandLogo className="text-h3 font-bold text-foreground" />
            <p className="mt-3 text-sm leading-relaxed text-muted-ink">{initiative.tagline}</p>
          </div>

          <nav aria-label="روابط الصفحة">
            <ul className="space-y-2">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-sm text-muted-ink transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <ul className="flex items-center gap-4 md:justify-start justify-center">
              {socialLinks.map(({ key, label, iconPath }) => {
                const url = siteConfig.social[key]
                if (!url) return null
                return (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-card bg-muted-surface text-muted-ink transition-colors hover:bg-primary hover:text-white"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true" focusable="false">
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
          © {currentYear} {initiative.name}  -  مبادرة مجتمعية تطوعية
        </p>
      </div>
    </footer>
  )
}
