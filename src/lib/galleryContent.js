/**
 * Gallery Album content loader and validator.
 *
 * Purpose:
 * Loads every non-template Event Album Markdown file under
 * `src/content/gallery/*.md`, resolves optional organizing Office names from
 * `src/data/offices.json`, sorts newest-first, and enforces same-origin photo
 * path hygiene (`img-src 'self'`).
 *
 * Why it exists:
 * Keeps album parsing and schema validation decoupled from UI components so
 * volunteers can drop a single Markdown file + optimized photos into the repo
 * and have `npm test` catch broken paths or unknown office IDs before deploy.
 *
 * Used by:
 * GalleryPreview.jsx, GalleryPage.jsx, tests/unit/galleryContent.test.js
 */
import offices from '../data/offices.json'
import {
  isTemplateFile,
  parseBulletMediaItems,
  parseMarkdownDocument,
} from './markdownContent'

const albumModules = import.meta.glob('../content/gallery/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const PHOTOS_SECTION_HEADING = 'الصور'
const GALLERY_PATH_PREFIX = '/images/gallery/'

export const OFFICE_NAME_BY_ID = Object.fromEntries(
  offices.items.map((office) => [office.id, office.name]),
)

export const VALID_OFFICE_IDS = new Set(Object.keys(OFFICE_NAME_BY_ID))

/**
 * Parses a single Gallery Album Markdown document into a domain object.
 *
 * @param {string} rawMarkdown Raw Markdown file contents.
 * @param {string} [filePath=''] Optional source path for diagnostics.
 * @returns {{
 *   id: string,
 *   title: string,
 *   date: string,
 *   location: string,
 *   officeId: string,
 *   officeName: string,
 *   cover: string,
 *   summary: string[],
 *   photos: Array<{ src: string, caption: string }>,
 *   filePath: string,
 * }}
 */
export function parseGalleryAlbum(rawMarkdown, filePath = '') {
  const doc = parseMarkdownDocument(rawMarkdown)
  const fm = doc.frontmatter
  const photos = parseBulletMediaItems(doc.sections[PHOTOS_SECTION_HEADING]?.rawLines ?? [])
  const officeId = (fm.officeId ?? '').trim()
  const cover = (fm.cover ?? '').trim() || photos[0]?.src || ''

  return {
    id: (fm.id ?? '').trim(),
    title: (fm.title ?? '').trim(),
    date: (fm.date ?? '').trim(),
    location: (fm.location ?? '').trim(),
    officeId,
    officeName: officeId ? OFFICE_NAME_BY_ID[officeId] ?? '' : '',
    cover,
    summary: doc.intro,
    photos,
    filePath,
  }
}

/**
 * Validates a parsed Gallery Album against domain & CSP rules.
 *
 * @param {ReturnType<typeof parseGalleryAlbum>} album Parsed album.
 * @param {Set<string>} [validOfficeIds=VALID_OFFICE_IDS] Allowed Office IDs.
 * @param {string} [filePath] Source file path for error attribution.
 * @returns {string[]} Validation errors (empty array when valid).
 */
export function validateGalleryAlbum(
  album,
  validOfficeIds = VALID_OFFICE_IDS,
  filePath = album?.filePath ?? '',
) {
  const prefix = filePath ? `${filePath}: ` : ''
  const errors = []

  if (!album || typeof album !== 'object') {
    return [`${prefix}album object is required`]
  }

  if (!album.id) errors.push(`${prefix}missing required frontmatter field "id"`)
  if (!album.title) errors.push(`${prefix}missing required frontmatter field "title"`)
  if (!ISO_DATE_PATTERN.test(album.date)) {
    errors.push(`${prefix}frontmatter "date" must use YYYY-MM-DD format`)
  }

  if (album.officeId && !validOfficeIds.has(album.officeId)) {
    errors.push(`${prefix}unknown officeId "${album.officeId}" (not found in offices.json)`)
  }

  if (!album.cover || !album.cover.startsWith(GALLERY_PATH_PREFIX)) {
    errors.push(`${prefix}cover path must be a same-origin path starting with "${GALLERY_PATH_PREFIX}"`)
  }

  if (!Array.isArray(album.photos) || album.photos.length === 0) {
    errors.push(`${prefix}album must include at least one photo under "## ${PHOTOS_SECTION_HEADING}"`)
  } else {
    for (const [index, photo] of album.photos.entries()) {
      if (!photo.src || !photo.src.startsWith(GALLERY_PATH_PREFIX)) {
        errors.push(
          `${prefix}photo ${index + 1} src ("${photo.src}") must start with "${GALLERY_PATH_PREFIX}"`,
        )
      }
    }
  }

  return errors
}

/**
 * Loads all published Gallery Albums (excluding `_*.md` templates), sorted newest-first.
 */
export function getGalleryAlbums() {
  return Object.entries(albumModules)
    .filter(([filePath]) => !isTemplateFile(filePath))
    .map(([filePath, raw]) => parseGalleryAlbum(raw, filePath))
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date)
      return dateCompare !== 0 ? dateCompare : a.title.localeCompare(b.title, 'ar')
    })
}
