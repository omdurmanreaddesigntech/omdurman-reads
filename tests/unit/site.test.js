import { describe, it, expect, afterEach } from 'vitest'
import { isWhatsappAvailable, siteConfig } from '../../src/config/site'

// site.js imports the logo assets; Vitest (built on Vite) resolves those
// to URL strings, so importing the real module is safe here.

const originalUrl = siteConfig.whatsappCommunityUrl

afterEach(() => {
  siteConfig.whatsappCommunityUrl = originalUrl
})

describe('isWhatsappAvailable', () => {
  it('returns true when the official URL is configured', () => {
    siteConfig.whatsappCommunityUrl = 'https://chat.whatsapp.com/abc123'
    expect(isWhatsappAvailable()).toBe(true)
  })

  it('returns false when the URL is empty', () => {
    siteConfig.whatsappCommunityUrl = ''
    expect(isWhatsappAvailable()).toBe(false)
  })

  it('returns false for the placeholder sentinel', () => {
    siteConfig.whatsappCommunityUrl = 'REPLACE_WITH_OFFICIAL_WHATSAPP_LINK'
    expect(isWhatsappAvailable()).toBe(false)
  })

  it('returns false for whitespace-only input', () => {
    siteConfig.whatsappCommunityUrl = '   '
    expect(isWhatsappAvailable()).toBe(false)
  })
})