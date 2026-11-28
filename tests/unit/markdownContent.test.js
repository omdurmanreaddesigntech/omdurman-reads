import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  parseMarkdownDocument,
  parseBulletMediaItems,
  parseMarkdownTable,
  normalizeProgressStatus,
  parseBadgesCell,
  isTemplateFile,
} from '../../src/lib/markdownContent'

/**
 * Parser contract tests.
 *
 * The content engine is the only bridge between volunteer-authored Markdown
 * and the public site, so these tests pin the exact plain-text shapes the
 * future Gallery and Challenge loaders will consume - including Arabic copy,
 * CRLF files, BOMs, friendly status aliases, and empty table cells.
 */

const CRLF_BOM_DOCUMENT = [
  '\uFEFF---',
  'id: evening-reading',
  'title: "أمسية قراءة في مكتبة أمدرمان"',
  'date: 2026-12-04',
  'location: مكتبة أمدرمان العامة',
  'note: "اللقاء يبدأ الساعة 5:30 مساءً"',
  '# هذا سطر تعليق لا يُقرأ',
  '---',
  '',
  'فقرة تمهيدية',
  'تمتد على أكثر من سطر.',
  '',
  '## الصور',
  '- /images/evening/01.webp | وصف الصورة الأولى',
  '* /images/evening/02.webp',
  '',
  '## التفاصيل',
  'نص تفصيلي عن الأمسية.',
  '',
  '| الاسم | الصفحة |',
  '| --- | --- |',
  '| سارة | 10 |',
  '| خالد |  |',
  '',
].join('\r\n')

describe('parseMarkdownDocument', () => {
  it('normalizes CRLF and a leading UTF-8 BOM', () => {
    const document = parseMarkdownDocument(CRLF_BOM_DOCUMENT)

    expect(document.frontmatter.id).toBe('evening-reading')
    expect(document.intro).toEqual(['فقرة تمهيدية تمتد على أكثر من سطر.'])
    expect(document.sections['الصور']).toBeDefined()
    expect(document.sections['التفاصيل']).toBeDefined()
  })

  it('strips matching outer quotes and preserves colons inside Arabic values', () => {
    const document = parseMarkdownDocument(CRLF_BOM_DOCUMENT)

    expect(document.frontmatter.title).toBe('أمسية قراءة في مكتبة أمدرمان')
    expect(document.frontmatter.note).toBe('اللقاء يبدأ الساعة 5:30 مساءً')
    expect(document.frontmatter.location).toBe('مكتبة أمدرمان العامة')
  })

  it('skips blank lines and # comments inside frontmatter', () => {
    const document = parseMarkdownDocument(CRLF_BOM_DOCUMENT)

    expect(Object.keys(document.frontmatter)).not.toContain('# هذا سطر تعليق لا يُقرأ')
    expect(document.frontmatter['# هذا سطر تعليق لا يُقرأ']).toBeUndefined()
    expect(Object.keys(document.frontmatter)).toEqual([
      'id',
      'title',
      'date',
      'location',
      'note',
    ])
  })

  it('parses bullet media entries without their markers', () => {
    const photos = parseMarkdownDocument(CRLF_BOM_DOCUMENT).sections['الصور']

    expect(photos.bullets).toEqual([
      '/images/evening/01.webp | وصف الصورة الأولى',
      '/images/evening/02.webp',
    ])
    expect(photos.paragraphs).toEqual([])
    expect(photos.table).toBeNull()
  })

  it('parses section paragraphs and pipe tables separately', () => {
    const details = parseMarkdownDocument(CRLF_BOM_DOCUMENT).sections['التفاصيل']

    expect(details.paragraphs).toEqual(['نص تفصيلي عن الأمسية.'])
    expect(details.bullets).toEqual([])
    expect(details.table).toEqual({
      headers: ['الاسم', 'الصفحة'],
      rows: [
        ['سارة', '10'],
        ['خالد', ''],
      ],
    })
  })

  it('keeps raw section lines for later media extraction', () => {
    const photos = parseMarkdownDocument(CRLF_BOM_DOCUMENT).sections['الصور']

    expect(parseBulletMediaItems(photos.rawLines)).toEqual([
      { src: '/images/evening/01.webp', caption: 'وصف الصورة الأولى' },
      { src: '/images/evening/02.webp', caption: '' },
    ])
  })

  it('supports CR-only line endings and single-quoted values', () => {
    const document = parseMarkdownDocument(
      "---\rid: album-1\rlocation: 'مكتبة أمدرمان'\r---\r\rمقدمة\r\r## الصور\r- /a.webp | صورة\r",
    )

    expect(document.frontmatter).toEqual({ id: 'album-1', location: 'مكتبة أمدرمان' })
    expect(document.intro).toEqual(['مقدمة'])
    expect(document.sections['الصور'].bullets).toEqual(['/a.webp | صورة'])
  })

  it('returns an empty document when no frontmatter is present', () => {
    const document = parseMarkdownDocument('مقدمة أولى\n\n## الصور\n- /a.webp\n')

    expect(document.frontmatter).toEqual({})
    expect(document.intro).toEqual(['مقدمة أولى'])
    expect(document.sections['الصور'].bullets).toEqual(['/a.webp'])
  })

  it('does not treat ### subheadings as sections', () => {
    const document = parseMarkdownDocument('## القسم\n### عنوان فرعي\nنص\n')

    expect(document.sections['القسم'].paragraphs).toEqual(['### عنوان فرعي نص'])
    expect(document.sections['عنوان فرعي']).toBeUndefined()
  })

  it('treats an unclosed frontmatter block as body text without throwing', () => {
    const document = parseMarkdownDocument('---\ntitle: بلا إغلاق\n\nمقدمة\n')

    expect(document.frontmatter).toEqual({})
    expect(document.intro.length).toBeGreaterThan(0)
  })

  it('returns empty structures for empty or non-string input', () => {
    expect(parseMarkdownDocument('')).toEqual({ frontmatter: {}, intro: [], sections: {} })
    expect(parseMarkdownDocument(null)).toEqual({ frontmatter: {}, intro: [], sections: {} })
  })
})

describe('parseBulletMediaItems', () => {
  it('extracts src and caption from raw bullet lines and ignores prose', () => {
    const items = parseBulletMediaItems([
      'فقرة ليست صورة',
      '- /images/a.webp | الصورة الأولى',
      '* /images/b.webp | الصورة الثانية',
      '',
    ])

    expect(items).toEqual([
      { src: '/images/a.webp', caption: 'الصورة الأولى' },
      { src: '/images/b.webp', caption: 'الصورة الثانية' },
    ])
  })

  it('defaults the caption to an empty string when no pipe is present', () => {
    expect(parseBulletMediaItems(['- /images/a.webp'])).toEqual([
      { src: '/images/a.webp', caption: '' },
    ])
  })

  it('accepts pre-extracted bullet lines without markers', () => {
    expect(parseBulletMediaItems(['/images/a.webp | أولى', '/images/b.webp'])).toEqual([
      { src: '/images/a.webp', caption: 'أولى' },
      { src: '/images/b.webp', caption: '' },
    ])
  })

  it('ignores entries with an empty src', () => {
    expect(parseBulletMediaItems(['-  | وصف بلا صورة', '- /images/a.webp | صورة'])).toEqual([
      { src: '/images/a.webp', caption: 'صورة' },
    ])
  })

  it('returns an empty list for non-array input', () => {
    expect(parseBulletMediaItems(null)).toEqual([])
  })
})

describe('parseMarkdownTable', () => {
  it('parses Arabic headers and rows', () => {
    const table = parseMarkdownTable([
      '| الاسم | الصفحة | الحالة |',
      '| --- | --- | --- |',
      '| سارة | 120 | finished |',
      '| خالد | 45 | reading |',
    ])

    expect(table).toEqual({
      headers: ['الاسم', 'الصفحة', 'الحالة'],
      rows: [
        ['سارة', '120', 'finished'],
        ['خالد', '45', 'reading'],
      ],
    })
  })

  it('preserves empty cells and pads short rows', () => {
    const table = parseMarkdownTable([
      '| a | b | c |',
      '| --- | --- | --- |',
      '| 1 |  | 3 |',
      '| 4 | 5 |',
    ])

    expect(table.headers).toEqual(['a', 'b', 'c'])
    expect(table.rows).toEqual([
      ['1', '', '3'],
      ['4', '5', ''],
    ])
  })

  it('accepts alignment markers in the separator row', () => {
    const table = parseMarkdownTable([
      '| الاسم | النقاط |',
      '| :--- | ---: |',
      '| سارة | 100 |',
    ])

    expect(table).toEqual({
      headers: ['الاسم', 'النقاط'],
      rows: [['سارة', '100']],
    })
  })

  it('finds a table surrounded by prose', () => {
    const table = parseMarkdownTable([
      'مقدمة',
      '',
      '| h1 | h2 |',
      '| --- | --- |',
      '| a | b |',
      '',
      'نهاية',
    ])

    expect(table).toEqual({ headers: ['h1', 'h2'], rows: [['a', 'b']] })
  })

  it('returns null when no valid table is present', () => {
    expect(parseMarkdownTable(['مقدمة فقط', '- /a.webp | وصف'])).toBeNull()
    expect(parseMarkdownTable([])).toBeNull()
    expect(parseMarkdownTable(null)).toBeNull()
  })

  it('does not treat bullet lines containing pipes as table rows', () => {
    expect(parseMarkdownTable(['- /a.webp | وصف', '- /b.webp | وصف'])).toBeNull()
  })
})

describe('normalizeProgressStatus', () => {
  it('normalizes every finished alias', () => {
    for (const status of ['finished', 'done', 'complete', 'completed', 'أنهى', 'أنهى الكتاب', 'مكتمل', 'تم']) {
      expect(normalizeProgressStatus(status)).toBe('finished')
    }
  })

  it('normalizes every reading alias', () => {
    for (const status of ['reading', 'in_progress', 'in-progress', 'قيد القراءة', 'يقرأ']) {
      expect(normalizeProgressStatus(status)).toBe('reading')
    }
  })

  it('trims whitespace and ignores case', () => {
    expect(normalizeProgressStatus('  FINISHED  ')).toBe('finished')
    expect(normalizeProgressStatus(' Reading ')).toBe('reading')
    expect(normalizeProgressStatus('  قيد القراءة  ')).toBe('reading')
  })

  it('returns null for unknown or non-string values', () => {
    expect(normalizeProgressStatus('paused')).toBeNull()
    expect(normalizeProgressStatus('')).toBeNull()
    expect(normalizeProgressStatus(null)).toBeNull()
    expect(normalizeProgressStatus(42)).toBeNull()
  })
})

describe('parseBadgesCell', () => {
  it('returns an empty list for empty cells and empty markers', () => {
    for (const value of ['', '   ', '-', '—', 'لا يوجد', 'none', 'NONE']) {
      expect(parseBadgesCell(value)).toEqual([])
    }
  })

  it('splits badges on an ASCII comma', () => {
    expect(parseBadgesCell('أتمّ الكتاب, سلسلة 3')).toEqual(['أتمّ الكتاب', 'سلسلة 3'])
  })

  it('splits badges on an Arabic comma', () => {
    expect(parseBadgesCell('أتمّ الكتاب، سلسلة 3')).toEqual(['أتمّ الكتاب', 'سلسلة 3'])
  })

  it('trims badges and drops empty entries', () => {
    expect(parseBadgesCell('  أتمّ الكتاب ,, سلسلة 3  ')).toEqual(['أتمّ الكتاب', 'سلسلة 3'])
  })

  it('returns a single badge unchanged', () => {
    expect(parseBadgesCell('أتمّ الكتاب')).toEqual(['أتمّ الكتاب'])
  })

  it('returns an empty list for non-string input', () => {
    expect(parseBadgesCell(null)).toEqual([])
  })
})

describe('isTemplateFile', () => {
  it('detects POSIX template paths', () => {
    expect(isTemplateFile('src/content/gallery/_template.md')).toBe(true)
    expect(isTemplateFile('src/content/challenges/rounds/_template.md')).toBe(true)
  })

  it('detects Windows template paths', () => {
    expect(isTemplateFile('src\\content\\gallery\\_template.md')).toBe(true)
    expect(isTemplateFile('C:\\content\\_template.md')).toBe(true)
  })

  it('returns false for real content files', () => {
    expect(isTemplateFile('src/content/gallery/2026-12-04-evening.md')).toBe(false)
    expect(isTemplateFile('src\\content\\challenges\\rounds\\2026-12-04-week-01.md')).toBe(false)
    expect(isTemplateFile('template.md')).toBe(false)
  })

  it('returns false for empty or non-string input', () => {
    expect(isTemplateFile('')).toBe(false)
    expect(isTemplateFile(null)).toBe(false)
  })
})

describe('real content templates', () => {
  const galleryTemplateUrl = new URL('../../src/content/gallery/_template.md', import.meta.url)
  const roundTemplateUrl = new URL(
    '../../src/content/challenges/rounds/_template.md',
    import.meta.url,
  )

  it('parses the Gallery Album template with every required frontmatter key', () => {
    const document = parseMarkdownDocument(readFileSync(galleryTemplateUrl, 'utf8'))

    expect(Object.keys(document.frontmatter)).toEqual(
      expect.arrayContaining(['id', 'title', 'date', 'location', 'officeId', 'cover']),
    )
    expect(document.intro.length).toBeGreaterThan(0)
    expect(document.intro[0].trim()).not.toBe('')
    expect(isTemplateFile(galleryTemplateUrl.pathname)).toBe(true)
  })

  it('extracts the Gallery template photo list with src and captions', () => {
    const document = parseMarkdownDocument(readFileSync(galleryTemplateUrl, 'utf8'))
    const photos = document.sections['الصور']

    expect(photos).toBeDefined()

    const mediaItems = parseBulletMediaItems(photos.rawLines)

    expect(mediaItems.length).toBeGreaterThan(0)

    for (const item of mediaItems) {
      expect(item.src).toMatch(/^\/images\/gallery\//)
      expect(item.caption).not.toBe('')
    }
  })

  it('parses the Round template table with the expected leaderboard columns', () => {
    const document = parseMarkdownDocument(readFileSync(roundTemplateUrl, 'utf8'))

    expect(Object.keys(document.frontmatter)).toEqual(
      expect.arrayContaining([
        'id',
        'seasonId',
        'roundNumber',
        'fridayDate',
        'bookTitle',
        'bookAuthor',
        'totalPages',
        'status',
      ]),
    )
    expect(document.intro.length).toBeGreaterThan(0)

    const ranking = document.sections['الترتيب']

    expect(ranking).toBeDefined()
    expect(ranking.table).not.toBeNull()
    expect(ranking.table.headers).toEqual([
      'الاسم',
      'الصفحة',
      'الحالة',
      'النقاط',
      'السلسلة',
      'الأوسمة',
    ])
    expect(ranking.table.rows).toHaveLength(2)
  })

  it('normalizes the Round template example statuses and empty badges', () => {
    const document = parseMarkdownDocument(readFileSync(roundTemplateUrl, 'utf8'))
    const rows = document.sections['الترتيب'].table.rows

    expect(normalizeProgressStatus(rows[0][2])).toBe('finished')
    expect(normalizeProgressStatus(rows[1][2])).toBe('reading')
    expect(parseBadgesCell(rows[0][5]).length).toBeGreaterThan(0)
    expect(parseBadgesCell(rows[1][5])).toEqual([])
  })
})
