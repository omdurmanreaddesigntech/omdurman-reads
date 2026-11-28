/**
 * Zero-dependency Markdown content engine.
 *
 * Why it exists:
 * Volunteers author Gallery Albums and Friday Reading Challenge Rounds as
 * plain Markdown blog posts inside `src/content/`. This module turns those
 * files into structured plain-text objects only - never HTML strings - so the
 * strict CSP (`require-trusted-types-for 'script'`) stays intact and no
 * `dangerouslySetInnerHTML` sink is ever needed.
 *
 * Scope:
 * Flat `---` frontmatter, blank-line separated prose, `-` / `*` bullet media
 * entries (`src | caption`), and standard GFM pipe tables. Anything richer
 * (nested lists, inline emphasis) stays literal text on purpose.
 *
 * Used by:
 * `src/lib/galleryContent.js` and `src/lib/challengeContent.js` (later
 * tickets), plus `tests/unit/markdownContent.test.js`.
 */

const FRONTMATTER_DELIMITER = '---'
const HEADING_PATTERN = /^##\s+(.+)$/
const BULLET_PATTERN = /^[-*]\s+(.*)$/
const SEPARATOR_CELL_PATTERN = /^:?-{3,}:?$/

/**
 * Normalizes line endings and strips a leading UTF-8 BOM.
 *
 * @param {string} text Raw file contents.
 * @returns {string} Normalized text.
 */
function normalizeText(text) {
  return text.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '')
}

/**
 * Removes one pair of matching outer double or single quotes.
 *
 * @param {string} value Trimmed frontmatter value.
 * @returns {string} Value without matching outer quotes.
 */
function stripOuterQuotes(value) {
  if (value.length < 2) {
    return value
  }

  const first = value[0]
  const last = value[value.length - 1]
  const isDoubleQuoted = first === '"' && last === '"'
  const isSingleQuoted = first === "'" && last === "'"

  return isDoubleQuoted || isSingleQuoted ? value.slice(1, -1) : value
}

/**
 * Parses flat `key: value` frontmatter lines into a plain object.
 *
 * Blank lines and `#` comment lines are skipped. Each line splits on the
 * first colon so Arabic values may contain colons safely.
 *
 * @param {string[]} lines Lines between the two `---` delimiters.
 * @returns {Record<string, string>} Parsed frontmatter values.
 */
function parseFrontmatterLines(lines) {
  const frontmatter = {}

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed === '' || trimmed.startsWith('#')) {
      continue
    }

    const colonIndex = line.indexOf(':')

    if (colonIndex === -1) {
      continue
    }

    const key = line.slice(0, colonIndex).trim()

    if (key === '') {
      continue
    }

    frontmatter[key] = stripOuterQuotes(line.slice(colonIndex + 1).trim())
  }

  return frontmatter
}

/**
 * Extracts the heading text from a `## ` line.
 *
 * @param {string} line Raw Markdown line.
 * @returns {string | null} Trimmed heading text, or null when not a section.
 */
function parseHeading(line) {
  const match = HEADING_PATTERN.exec(line.trim())
  return match ? match[1].trim() : null
}

/**
 * Groups blank-line separated lines into paragraphs.
 *
 * Soft line wraps inside one paragraph are joined with a single space so
 * volunteers can hard-wrap Arabic copy in their editor without changing the
 * rendered text.
 *
 * @param {string[]} lines Raw Markdown lines.
 * @returns {string[]} Plain text paragraphs.
 */
function parseParagraphs(lines) {
  const paragraphs = []
  let buffer = []

  const flush = () => {
    if (buffer.length > 0) {
      paragraphs.push(buffer.join(' '))
      buffer = []
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed === '') {
      flush()
      continue
    }

    buffer.push(trimmed)
  }

  flush()

  return paragraphs
}

/**
 * Splits one pipe-table row into trimmed cells, dropping optional outer pipes.
 *
 * @param {string} line Raw table row.
 * @returns {string[]} Trimmed cells.
 */
function splitTableRow(line) {
  let trimmed = line.trim()

  if (trimmed.startsWith('|')) {
    trimmed = trimmed.slice(1)
  }

  if (trimmed.endsWith('|')) {
    trimmed = trimmed.slice(0, -1)
  }

  return trimmed.split('|').map((cell) => cell.trim())
}

/**
 * Whether a line is a GFM separator row (`| --- | :---: |`).
 *
 * @param {string} line Raw Markdown line.
 * @returns {boolean} True when every cell is a dash/alignment marker.
 */
function isSeparatorRow(line) {
  if (!line.includes('|')) {
    return false
  }

  const cells = splitTableRow(line)

  return cells.length > 0 && cells.every((cell) => SEPARATOR_CELL_PATTERN.test(cell))
}

/**
 * Whether a line may belong to a table (not a blank line, bullet, or heading).
 *
 * @param {string} line Raw Markdown line.
 * @returns {boolean} True when the line is a pipe-table candidate.
 */
function isTableRowCandidate(line) {
  const trimmed = line.trim()

  if (trimmed === '' || !trimmed.includes('|')) {
    return false
  }

  return !BULLET_PATTERN.test(trimmed) && !trimmed.startsWith('#')
}

/**
 * Locates the first valid GFM pipe table inside a block of lines.
 *
 * @param {string[]} lines Raw Markdown lines.
 * @returns {{ startIndex: number, endIndex: number, headers: string[], rows: string[][] } | null}
 *   Table location plus parsed content, or null when no valid table exists.
 */
function locateMarkdownTable(lines) {
  for (let index = 0; index < lines.length - 1; index += 1) {
    if (!isTableRowCandidate(lines[index]) || !isSeparatorRow(lines[index + 1])) {
      continue
    }

    const headers = splitTableRow(lines[index])
    const separatorCells = splitTableRow(lines[index + 1])

    if (headers.length === 0 || headers.length !== separatorCells.length) {
      continue
    }

    if (headers.every((cell) => cell === '')) {
      continue
    }

    const rows = []
    let endIndex = index + 1

    for (let rowIndex = index + 2; rowIndex < lines.length; rowIndex += 1) {
      if (!isTableRowCandidate(lines[rowIndex]) || isSeparatorRow(lines[rowIndex])) {
        break
      }

      const cells = splitTableRow(lines[rowIndex])

      while (cells.length < headers.length) {
        cells.push('')
      }

      rows.push(cells)
      endIndex = rowIndex
    }

    return { startIndex: index, endIndex, headers, rows }
  }

  return null
}

/**
 * Parses one `## ` section body into prose, bullets, and an optional table.
 *
 * @param {string[]} rawLines Lines between this heading and the next.
 * @returns {{ rawLines: string[], paragraphs: string[], bullets: string[], table: { headers: string[], rows: string[][] } | null }}
 *   Structured section content.
 */
function parseSection(rawLines) {
  const tableBlock = locateMarkdownTable(rawLines)
  const tableLineIndexes = new Set()

  if (tableBlock) {
    for (let index = tableBlock.startIndex; index <= tableBlock.endIndex; index += 1) {
      tableLineIndexes.add(index)
    }
  }

  const paragraphs = []
  const bullets = []
  let buffer = []

  const flush = () => {
    if (buffer.length > 0) {
      paragraphs.push(buffer.join(' '))
      buffer = []
    }
  }

  rawLines.forEach((line, index) => {
    if (tableLineIndexes.has(index)) {
      return
    }

    const trimmed = line.trim()

    if (trimmed === '') {
      flush()
      return
    }

    const bulletMatch = BULLET_PATTERN.exec(trimmed)

    if (bulletMatch) {
      flush()

      const content = bulletMatch[1].trim()

      if (content !== '') {
        bullets.push(content)
      }

      return
    }

    buffer.push(trimmed)
  })

  flush()

  return {
    rawLines: rawLines.slice(),
    paragraphs,
    bullets,
    table: tableBlock ? { headers: tableBlock.headers, rows: tableBlock.rows } : null,
  }
}

/**
 * Parses a Markdown document into frontmatter, intro prose, and sections.
 *
 * @param {string} rawText Raw Markdown file contents.
 * @returns {{ frontmatter: Record<string, string>, intro: string[], sections: Record<string, { rawLines: string[], paragraphs: string[], bullets: string[], table: { headers: string[], rows: string[][] } | null }> }}
 *   Structured document. Non-string input yields an empty document.
 */
export function parseMarkdownDocument(rawText) {
  const text = typeof rawText === 'string' ? normalizeText(rawText) : ''
  const lines = text.split('\n')

  let cursor = 0

  while (cursor < lines.length && lines[cursor].trim() === '') {
    cursor += 1
  }

  let frontmatter = {}
  let bodyStart = cursor

  if (cursor < lines.length && lines[cursor].trim() === FRONTMATTER_DELIMITER) {
    let closingIndex = -1

    for (let index = cursor + 1; index < lines.length; index += 1) {
      if (lines[index].trim() === FRONTMATTER_DELIMITER) {
        closingIndex = index
        break
      }
    }

    if (closingIndex !== -1) {
      frontmatter = parseFrontmatterLines(lines.slice(cursor + 1, closingIndex))
      bodyStart = closingIndex + 1
    }
  }

  const bodyLines = lines.slice(bodyStart)
  const firstHeadingIndex = bodyLines.findIndex((line) => parseHeading(line) !== null)
  const introLines = firstHeadingIndex === -1 ? bodyLines : bodyLines.slice(0, firstHeadingIndex)
  const sectionLines = firstHeadingIndex === -1 ? [] : bodyLines.slice(firstHeadingIndex)

  const sections = {}
  let currentHeading = null
  let currentLines = []

  const flushSection = () => {
    if (currentHeading !== null) {
      sections[currentHeading] = parseSection(currentLines)
    }

    currentLines = []
  }

  for (const line of sectionLines) {
    const heading = parseHeading(line)

    if (heading !== null) {
      flushSection()
      currentHeading = heading
      continue
    }

    if (currentHeading !== null) {
      currentLines.push(line)
    }
  }

  flushSection()

  return {
    frontmatter,
    intro: parseParagraphs(introLines),
    sections,
  }
}

/**
 * Extracts bullet media entries (`src | caption`) from raw or pre-extracted lines.
 *
 * When any line still carries a `-` / `*` marker, only marker lines are used so
 * surrounding prose is ignored. Otherwise every supplied line is treated as a
 * pre-extracted bullet entry.
 *
 * @param {string[]} lines Raw Markdown lines or already-unwrapped bullet lines.
 * @returns {Array<{ src: string, caption: string }>} Media items with empty sources removed.
 */
export function parseBulletMediaItems(lines) {
  if (!Array.isArray(lines)) {
    return []
  }

  const trimmedLines = lines
    .filter((line) => typeof line === 'string')
    .map((line) => line.trim())
    .filter((line) => line !== '')

  const hasBulletMarkers = trimmedLines.some((line) => BULLET_PATTERN.test(line))
  const items = []

  for (const line of trimmedLines) {
    let entry = line

    if (hasBulletMarkers) {
      const match = BULLET_PATTERN.exec(line)

      if (!match) {
        continue
      }

      entry = match[1].trim()
    }

    if (entry === '') {
      continue
    }

    const pipeIndex = entry.indexOf('|')
    const src = (pipeIndex === -1 ? entry : entry.slice(0, pipeIndex)).trim()
    const caption = (pipeIndex === -1 ? '' : entry.slice(pipeIndex + 1)).trim()

    if (src === '') {
      continue
    }

    items.push({ src, caption })
  }

  return items
}

/**
 * Parses the first standard GFM pipe table in a block of lines.
 *
 * @param {string[]} lines Raw Markdown lines.
 * @returns {{ headers: string[], rows: string[][] } | null} Parsed table or null.
 */
export function parseMarkdownTable(lines) {
  if (!Array.isArray(lines)) {
    return null
  }

  const located = locateMarkdownTable(lines)

  return located ? { headers: located.headers, rows: located.rows } : null
}

const FINISHED_STATUSES = new Set([
  'finished',
  'done',
  'complete',
  'completed',
  'أنهى',
  'أنهى الكتاب',
  'مكتمل',
  'تم',
])

const READING_STATUSES = new Set([
  'reading',
  'in_progress',
  'in-progress',
  'قيد القراءة',
  'يقرأ',
])

/**
 * Normalizes a leaderboard progress status to `finished`, `reading`, or null.
 *
 * Accepts canonical English values plus friendly Arabic aliases so volunteers
 * can write the table in the language that feels natural.
 *
 * @param {string} rawStatus Raw status cell.
 * @returns {'finished' | 'reading' | null} Normalized status or null.
 */
export function normalizeProgressStatus(rawStatus) {
  if (typeof rawStatus !== 'string') {
    return null
  }

  const normalized = rawStatus.trim().toLowerCase()

  if (FINISHED_STATUSES.has(normalized)) {
    return 'finished'
  }

  if (READING_STATUSES.has(normalized)) {
    return 'reading'
  }

  return null
}

const EMPTY_BADGE_VALUES = new Set(['-', '—', 'لا يوجد', 'none'])

/**
 * Parses a badge cell into a list of badge names.
 *
 * Empty markers (`-`, `—`, `لا يوجد`, `none`) normalize to an empty list.
 * Multiple badges split on ASCII `,` or Arabic `،`.
 *
 * @param {string} rawCell Raw badge cell.
 * @returns {string[]} Non-empty badge names.
 */
export function parseBadgesCell(rawCell) {
  if (typeof rawCell !== 'string') {
    return []
  }

  const trimmed = rawCell.trim()

  if (trimmed === '' || EMPTY_BADGE_VALUES.has(trimmed.toLowerCase())) {
    return []
  }

  return trimmed
    .split(/[,،]/)
    .map((badge) => badge.trim())
    .filter((badge) => badge !== '')
}

/**
 * Whether a content path points at an authoring template (`_template.md`).
 *
 * Runtime loaders skip these files so volunteers can keep a guide beside real
 * content without publishing it.
 *
 * @param {string} filePath POSIX or Windows content path.
 * @returns {boolean} True when the file name starts with `_`.
 */
export function isTemplateFile(filePath) {
  if (typeof filePath !== 'string') {
    return false
  }

  const segments = filePath.split(/[\\/]/)
  const fileName = segments[segments.length - 1]

  return fileName.startsWith('_')
}
