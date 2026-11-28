import { describe, it, expect } from 'vitest'
import {
  getGalleryAlbums,
  parseGalleryAlbum,
  VALID_OFFICE_IDS,
  validateGalleryAlbum,
} from '../../src/lib/galleryContent'

const VALID_ALBUM_MD = `---
id: reading-night-2026
title: أمسية القراءة المجتمعية
date: 2026-11-20
location: أمدرمان - الموردة
officeId: activities
cover: /images/gallery/reading-night/cover.webp
---

ملخص الأمسية الثقافية وتفاعل القراء مع الكتب.

## الصور
- /images/gallery/reading-night/01.webp | جلسة النقاش
- /images/gallery/reading-night/02.webp
`

describe('parseGalleryAlbum', () => {
  it('parses frontmatter, resolves official officeName, and extracts photos with captions', () => {
    const album = parseGalleryAlbum(VALID_ALBUM_MD, 'reading-night.md')

    expect(album.id).toBe('reading-night-2026')
    expect(album.title).toBe('أمسية القراءة المجتمعية')
    expect(album.date).toBe('2026-11-20')
    expect(album.officeId).toBe('activities')
    expect(album.officeName).toBe('مكتب الأنشطة المصاحبة')
    expect(album.cover).toBe('/images/gallery/reading-night/cover.webp')
    expect(album.summary).toEqual(['ملخص الأمسية الثقافية وتفاعل القراء مع الكتب.'])
    expect(album.photos).toEqual([
      { src: '/images/gallery/reading-night/01.webp', caption: 'جلسة النقاش' },
      { src: '/images/gallery/reading-night/02.webp', caption: '' },
    ])
  })

  it('falls back to the first photo when cover is omitted', () => {
    const album = parseGalleryAlbum(
      `---
id: fallback-cover
title: فعالية المكتبة
date: 2026-11-21
---

## الصور
- /images/gallery/lib/01.webp | أول صورة
`,
    )
    expect(album.cover).toBe('/images/gallery/lib/01.webp')
    expect(validateGalleryAlbum(album)).toEqual([])
  })
})

describe('validateGalleryAlbum', () => {
  it('returns zero errors for a valid album', () => {
    const album = parseGalleryAlbum(VALID_ALBUM_MD)
    expect(validateGalleryAlbum(album)).toEqual([])
  })

  it('rejects unknown officeIds, external image URLs, and missing photos', () => {
    const bad = parseGalleryAlbum(
      `---
id: bad-album
title: ""
date: 2026/11/20
officeId: invented-office
cover: https://external.example.com/photo.jpg
---

## الصور
- https://external.example.com/01.jpg | رابط خارجي
`,
      'bad.md',
    )

    const errors = validateGalleryAlbum(bad)
    expect(errors.some((e) => e.includes('"title"'))).toBe(true)
    expect(errors.some((e) => e.includes('"date"'))).toBe(true)
    expect(errors.some((e) => e.includes('unknown officeId'))).toBe(true)
    expect(errors.some((e) => e.includes('cover path'))).toBe(true)
    expect(errors.some((e) => e.includes('photo 1 src'))).toBe(true)
  })
})

describe('repository gallery content contract', () => {
  it('excludes _template.md and validates every published album against offices.json', () => {
    const albums = getGalleryAlbums()

    expect(VALID_OFFICE_IDS.size).toBe(10)

    for (const album of albums) {
      expect(album.filePath).not.toMatch(/[/\\]_[^/\\]+$/)
      expect(validateGalleryAlbum(album)).toEqual([])
    }

    for (let i = 1; i < albums.length; i += 1) {
      expect(albums[i - 1].date >= albums[i].date).toBe(true)
    }
  })
})
