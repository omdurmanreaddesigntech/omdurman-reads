/**
 * Reading Challenge content loader and Season Leaderboard aggregator.
 *
 * Purpose:
 * Loads `src/content/challenges/season.json` and every non-template Markdown
 * round file under `src/content/challenges/rounds/*.md`, normalizes participant
 * progress entries, and computes the cumulative Season Leaderboard.
 *
 * Why it exists:
 * Keeps all Reading Challenge parsing, validation, sorting, and tie-breaking
 * logic in one pure module so UI components stay declarative and Vitest can
 * verify every content contract before deployment.
 *
 * Used by:
 * ChallengePage.jsx, tests/unit/challengeContent.test.js
 */
import season from '../content/challenges/season.json'
import {
  isTemplateFile,
  normalizeProgressStatus,
  parseBadgesCell,
  parseMarkdownDocument,
} from './markdownContent'

const roundModules = import.meta.glob('../content/challenges/rounds/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const RANKING_SECTION_HEADING = 'الترتيب'

/**
 * Parses a single Reading Challenge Round Markdown file into a domain object.
 *
 * @param {string} rawMarkdown Raw Markdown file contents.
 * @param {string} [filePath=''] Optional source path for diagnostics.
 * @returns {{
 *   id: string,
 *   seasonId: string,
 *   roundNumber: number,
 *   fridayDate: string,
 *   status: string,
 *   book: { title: string, author: string, totalPages: number },
 *   summary: string[],
 *   entries: Array<{
 *     name: string,
 *     currentPage: number,
 *     progressPercent: number,
 *     status: 'finished' | 'reading' | null,
 *     points: number,
 *     streak: number,
 *     badges: string[],
 *   }>,
 *   filePath: string,
 * }}
 */
export function parseChallengeRound(rawMarkdown, filePath = '') {
  const doc = parseMarkdownDocument(rawMarkdown)
  const fm = doc.frontmatter
  const roundNumber = Number.parseInt(fm.roundNumber ?? '', 10)
  const totalPages = Number.parseInt(fm.totalPages ?? '', 10)
  const safeTotalPages = Number.isFinite(totalPages) ? totalPages : 0

  const rows = doc.sections[RANKING_SECTION_HEADING]?.table?.rows ?? []
  const entries = rows
    .filter((row) => row.some((cell) => cell.trim() !== ''))
    .map((row) => {
      const [nameRaw = '', pageRaw = '', statusRaw = '', pointsRaw = '', streakRaw = '', badgesRaw = ''] = row
      const name = nameRaw.trim()
      const status = normalizeProgressStatus(statusRaw)
      const parsedPage = Number.parseInt(pageRaw, 10)
      const currentPage =
        status === 'finished' && safeTotalPages > 0
          ? safeTotalPages
          : Number.isFinite(parsedPage)
            ? parsedPage
            : 0
      const progressPercent =
        status === 'finished'
          ? 100
          : safeTotalPages > 0
            ? Math.min(100, Math.max(0, Math.round((currentPage / safeTotalPages) * 100)))
            : 0
      const parsedPoints = Number.parseInt(pointsRaw, 10)
      const points = Number.isFinite(parsedPoints)
        ? parsedPoints
        : status === 'finished'
          ? 100
          : progressPercent
      const parsedStreak = Number.parseInt(streakRaw, 10)
      const streak = Number.isFinite(parsedStreak) ? parsedStreak : 0
      const badges = parseBadgesCell(badgesRaw)

      return {
        name,
        currentPage,
        progressPercent,
        status,
        points,
        streak,
        badges,
      }
    })

  return {
    id: (fm.id ?? '').trim(),
    seasonId: (fm.seasonId ?? '').trim(),
    roundNumber: Number.isFinite(roundNumber) ? roundNumber : 0,
    fridayDate: (fm.fridayDate ?? '').trim(),
    status: (fm.status ?? 'published').trim() || 'published',
    book: {
      title: (fm.bookTitle ?? '').trim(),
      author: (fm.bookAuthor ?? '').trim(),
      totalPages: safeTotalPages,
    },
    summary: doc.intro,
    entries: sortRoundEntries(entries),
    filePath,
  }
}

/**
 * Validates a parsed Challenge Round and returns human-readable errors.
 *
 * @param {ReturnType<typeof parseChallengeRound>} round Parsed round object.
 * @param {string} [filePath] Source file path for error attribution.
 * @returns {string[]} Validation errors (empty array when valid).
 */
export function validateChallengeRound(round, filePath = round?.filePath ?? '') {
  const prefix = filePath ? `${filePath}: ` : ''
  const errors = []

  if (!round || typeof round !== 'object') {
    return [`${prefix}round object is required`]
  }

  if (!round.id) errors.push(`${prefix}missing required frontmatter field "id"`)
  if (!round.seasonId) errors.push(`${prefix}missing required frontmatter field "seasonId"`)
  if (!Number.isInteger(round.roundNumber) || round.roundNumber <= 0) {
    errors.push(`${prefix}frontmatter "roundNumber" must be a positive integer`)
  }
  if (!ISO_DATE_PATTERN.test(round.fridayDate)) {
    errors.push(`${prefix}frontmatter "fridayDate" must use YYYY-MM-DD format`)
  }
  if (!round.book?.title) {
    errors.push(`${prefix}missing required frontmatter field "bookTitle"`)
  }
  if (!Number.isInteger(round.book?.totalPages) || round.book.totalPages <= 0) {
    errors.push(`${prefix}frontmatter "totalPages" must be a positive integer`)
  }

  const seenParticipants = new Set()
  const maxPages = round.book?.totalPages ?? 0

  for (const [index, entry] of (round.entries ?? []).entries()) {
    const rowLabel = `${prefix}row ${index + 1}`

    if (!entry.name) {
      errors.push(`${rowLabel}: participant name is required`)
    } else if (seenParticipants.has(entry.name)) {
      errors.push(`${rowLabel}: duplicate participant "${entry.name}" in round`)
    } else {
      seenParticipants.add(entry.name)
    }

    if (entry.status !== 'finished' && entry.status !== 'reading') {
      errors.push(`${rowLabel}: unrecognized progress status for "${entry.name}"`)
    }

    if (!Number.isInteger(entry.currentPage) || entry.currentPage < 0 || (maxPages > 0 && entry.currentPage > maxPages)) {
      errors.push(`${rowLabel}: currentPage (${entry.currentPage}) must be between 0 and ${maxPages}`)
    }

    if (!Number.isInteger(entry.points) || entry.points < 0) {
      errors.push(`${rowLabel}: points (${entry.points}) must be a non-negative integer`)
    }

    if (!Number.isInteger(entry.streak) || entry.streak < 0) {
      errors.push(`${rowLabel}: streak (${entry.streak}) must be a non-negative integer`)
    }
  }

  return errors
}

/**
 * Sorts a single Round's entries deterministically: finished first, then
 * progress percentage desc, then points desc, then Arabic name asc.
 *
 * @param {Array<{ name: string, progressPercent: number, status: string | null, points: number }>} entries
 * @returns {Array} Sorted copy with 1-based rank.
 */
export function sortRoundEntries(entries) {
  return [...entries]
    .sort((a, b) => {
      const aFinished = a.status === 'finished' ? 1 : 0
      const bFinished = b.status === 'finished' ? 1 : 0
      if (bFinished !== aFinished) return bFinished - aFinished
      if (b.progressPercent !== a.progressPercent) return b.progressPercent - a.progressPercent
      if (b.points !== a.points) return b.points - a.points
      return a.name.localeCompare(b.name, 'ar')
    })
    .map((entry, index) => ({ ...entry, rank: index + 1 }))
}

/**
 * Aggregates cumulative Season standings across all provided rounds.
 *
 * Tie-breaking order: totalPoints desc -> booksFinished desc ->
 * currentStreak desc -> Arabic display name asc.
 *
 * @param {Array<ReturnType<typeof parseChallengeRound>>} rounds
 * @returns {Array<{
 *   rank: number,
 *   name: string,
 *   totalPoints: number,
 *   booksFinished: number,
 *   roundsParticipated: number,
 *   currentStreak: number,
 *   badges: string[],
 * }>}
 */
export function buildSeasonLeaderboard(rounds) {
  const chronological = [...rounds].sort((a, b) => {
    const dateCompare = a.fridayDate.localeCompare(b.fridayDate)
    return dateCompare !== 0 ? dateCompare : a.roundNumber - b.roundNumber
  })

  const standings = new Map()

  for (const round of chronological) {
    for (const entry of round.entries ?? []) {
      if (!entry.name) continue

      const existing = standings.get(entry.name) ?? {
        name: entry.name,
        totalPoints: 0,
        booksFinished: 0,
        roundsParticipated: 0,
        currentStreak: 0,
        badges: [],
      }

      existing.totalPoints += entry.points
      if (entry.status === 'finished') existing.booksFinished += 1
      existing.roundsParticipated += 1
      existing.currentStreak = entry.streak

      for (const badge of entry.badges ?? []) {
        if (!existing.badges.includes(badge)) {
          existing.badges.push(badge)
        }
      }

      standings.set(entry.name, existing)
    }
  }

  return [...standings.values()]
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints
      if (b.booksFinished !== a.booksFinished) return b.booksFinished - a.booksFinished
      if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak
      return a.name.localeCompare(b.name, 'ar')
    })
    .map((standing, index) => ({ ...standing, rank: index + 1 }))
}

/**
 * Loads the active Season, published Rounds (excluding `_*.md` templates),
 * and computed Season Leaderboard.
 */
export function getChallengeData() {
  const rounds = Object.entries(roundModules)
    .filter(([filePath]) => !isTemplateFile(filePath))
    .map(([filePath, raw]) => parseChallengeRound(raw, filePath))
    .sort((a, b) => {
      const dateCompare = b.fridayDate.localeCompare(a.fridayDate)
      return dateCompare !== 0 ? dateCompare : b.roundNumber - a.roundNumber
    })

  return {
    season,
    rounds,
    activeRound: rounds[0] ?? null,
    pastRounds: rounds.slice(1),
    seasonLeaderboard: buildSeasonLeaderboard(rounds),
  }
}
