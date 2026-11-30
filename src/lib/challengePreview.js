/**
 * challengePreview
 *
 * Purpose:
 * Provides 10 realistic mock Reading Challenge participants scaled dynamically
 * to any active book's total pages and 7-day stages. Designed to merge live
 * with signed-in Firestore readers so real readers immediately climb and
 * naturally displace mock entries as the community grows.
 *
 * Why it exists:
 * Keeps mock fillers isolated behind one switch (`ENABLE_MOCK_LEADERBOARD_FILLERS`)
 * so flipping it to `false` cleanly shows live Firestore entries only without
 * touching production collections.
 *
 * Used by:
 * LandingLeaderboard.jsx, ChallengePage.jsx, tests/unit/challengeStore.test.js
 */
import { normalizeProgressRecord, sortLiveLeaderboard } from './challengeStore'
import { getStageEndPage } from './readingPace'

// Single-switch toggle for the 10 mock leaderboard fillers.
// Real signed-in readers automatically outrank and displace these fillers as they join.
export const ENABLE_MOCK_LEADERBOARD_FILLERS = true
export const FORCE_LEADERBOARD_PREVIEW = ENABLE_MOCK_LEADERBOARD_FILLERS

const PREVIEW_BOOK_TOTAL_PAGES = 170

// Spread across Days 1..6 (leaving Day 7 / 100% open for real finishers to claim #1,
// and allowing a Day-1 real reader to immediately enter the Top 10 and climb!).
const RAW_PREVIEW_READERS = [
  {
    id: 'preview-reader-01',
    displayName: 'سارة أحمد',
    completedDays: 6,
    reflection: 'أتممت ست مراحل وبقي القليل لختام الكتاب بالكامل.',
    streak: 3,
    updatedAtMs: 1700000100000,
  },
  {
    id: 'preview-reader-02',
    displayName: 'عمر خالد',
    completedDays: 5,
    reflection: 'تقسيم الكتاب على سبع مراحل تقدم جعل الالتزام أسهل بكثير.',
    streak: 3,
    updatedAtMs: 1700000200000,
  },
  {
    id: 'preview-reader-03',
    displayName: 'معاذ الدليل',
    completedDays: 5,
    reflection: 'أجمل ما في التحدي أننا نقرأ ونناقش الكتاب معاً كل أسبوع.',
    streak: 3,
    isOwnerPreview: true,
    updatedAtMs: 1700000300000,
  },
  {
    id: 'preview-reader-04',
    displayName: 'آمنة علي',
    completedDays: 4,
    reflection: 'تجاوزت منتصف الكتاب بثبات وبانتظار المرحلة الخامسة.',
    streak: 2,
    updatedAtMs: 1700000400000,
  },
  {
    id: 'preview-reader-05',
    displayName: 'نورة إبراهيم',
    completedDays: 4,
    reflection: '',
    streak: 2,
    updatedAtMs: 1700000500000,
  },
  {
    id: 'preview-reader-06',
    displayName: 'مصعب الفاتح',
    completedDays: 3,
    reflection: 'ثلاثة أوسمة حتى الآن والوتيرة ممتازة هذا الأسبوع.',
    streak: 2,
    updatedAtMs: 1700000600000,
  },
  {
    id: 'preview-reader-07',
    displayName: 'رندا محمد',
    completedDays: 3,
    reflection: '',
    streak: 1,
    updatedAtMs: 1700000700000,
  },
  {
    id: 'preview-reader-08',
    displayName: 'أنس عبد الله',
    completedDays: 2,
    reflection: 'أتممت المرحلة الثانية وحماس القراءة في أعلى مستوى.',
    streak: 1,
    updatedAtMs: 1700000800000,
  },
  {
    id: 'preview-reader-09',
    displayName: 'مروة عثمان',
    completedDays: 1,
    reflection: 'انطلاقة موفقة في المرحلة الأولى مع وسام الانطلاقة.',
    streak: 1,
    updatedAtMs: 1700000900000,
  },
  {
    id: 'preview-reader-10',
    displayName: 'يوسف الصادق',
    completedDays: 1,
    reflection: '',
    streak: 1,
    updatedAtMs: 1700001000000,
  },
]

/**
 * Builds the 10 mock leaderboard entries dynamically scaled to `totalPages`.
 *
 * @param {number} [totalPages=PREVIEW_BOOK_TOTAL_PAGES]
 */
export function getMockLeaderboardEntries(totalPages = PREVIEW_BOOK_TOTAL_PAGES, ownerPhotoURL = '') {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 10 ? Math.floor(totalPages) : PREVIEW_BOOK_TOTAL_PAGES
  return sortLiveLeaderboard(
    RAW_PREVIEW_READERS.map((reader) => ({
      id: reader.id,
      isMock: true,
      isOwnerPreview: Boolean(reader.isOwnerPreview),
      streak: reader.streak,
      ...normalizeProgressRecord(
        {
          displayName: reader.displayName,
          photoURL: reader.isOwnerPreview ? ownerPhotoURL : '',
          completedDays: reader.completedDays,
          currentPage: getStageEndPage(reader.completedDays, safeTotal),
          reflection: reader.reflection,
          hidden: false,
          updatedAt: { toMillis: () => reader.updatedAtMs },
        },
        safeTotal,
      ),
    })),
  )
}

const DEFAULT_PREVIEW_ENTRIES = getMockLeaderboardEntries(PREVIEW_BOOK_TOTAL_PAGES)

export const PREVIEW_CHALLENGE_ROUND = {
  id: 'preview-round-05',
  roundNumber: 5,
  fridayDate: 'أسبوع التحدي الحالي',
  book: {
    title: 'موسم الهجرة إلى الشمال',
    author: 'الطيب صالح',
    totalPages: PREVIEW_BOOK_TOTAL_PAGES,
  },
  summary: [],
  entries: DEFAULT_PREVIEW_ENTRIES.map((entry) => ({
    id: entry.id,
    isMock: true,
    rank: entry.rank,
    name: entry.displayName,
    photoURL: entry.photoURL ?? '',
    completedDays: entry.completedDays,
    currentPage: entry.currentPage,
    progressPercent: entry.progressPercent,
    status: entry.finished ? 'finished' : 'reading',
    points: entry.finished ? 100 : entry.progressPercent,
    streak: entry.streak,
    badges: entry.completedDays > 0 ? [`${entry.completedDays}/7 أوسمة`] : [],
    reflection: entry.reflection,
  })),
}

export function getPreviewLandingEntries(totalPages = PREVIEW_BOOK_TOTAL_PAGES) {
  return getMockLeaderboardEntries(totalPages)
}

function buildArchiveRound({ id, roundNumber, fridayDate, book, readers }) {
  const ranked = sortLiveLeaderboard(
    readers.map((reader, idx) => ({
      id: `${id}-r${idx + 1}`,
      streak: reader.streak,
      ...normalizeProgressRecord(
        {
          displayName: reader.name,
          completedDays: reader.days,
          currentPage: getStageEndPage(reader.days, book.totalPages),
          hidden: false,
          updatedAt: { toMillis: () => 1700000000000 + idx * 1000 },
        },
        book.totalPages,
      ),
    })),
  )

  return {
    id,
    roundNumber,
    fridayDate,
    book,
    summary: [],
    entries: ranked.map((entry) => ({
      id: entry.id,
      rank: entry.rank,
      name: entry.displayName,
      completedDays: entry.completedDays,
      currentPage: entry.currentPage,
      progressPercent: entry.progressPercent,
      status: entry.finished ? 'finished' : 'reading',
      points: entry.finished ? 100 : entry.progressPercent,
      streak: entry.streak,
      badges: entry.finished ? ['أتمّ الكتاب', '7/7 أوسمة'] : [`${entry.completedDays}/7 أوسمة`],
    })),
  }
}

export const PREVIEW_PAST_ROUNDS = [
  buildArchiveRound({
    id: 'archive-round-04',
    roundNumber: 4,
    fridayDate: '2026-11-20',
    book: { title: 'عرس الزين', author: 'الطيب صالح', totalPages: 120 },
    readers: [
      { name: 'سارة أحمد', days: 7, streak: 4 },
      { name: 'عمر خالد', days: 7, streak: 4 },
      { name: 'آمنة علي', days: 7, streak: 3 },
      { name: 'طارق حسن', days: 6, streak: 3 },
      { name: 'نورة إبراهيم', days: 5, streak: 2 },
      { name: 'مصعب الفاتح', days: 4, streak: 2 },
    ],
  }),
  buildArchiveRound({
    id: 'archive-round-03',
    roundNumber: 3,
    fridayDate: '2026-11-13',
    book: { title: 'بندر شاه', author: 'الطيب صالح', totalPages: 160 },
    readers: [
      { name: 'عمر خالد', days: 7, streak: 3 },
      { name: 'آمنة علي', days: 7, streak: 2 },
      { name: 'سارة أحمد', days: 7, streak: 3 },
      { name: 'مصعب الفاتح', days: 6, streak: 2 },
      { name: 'رندا محمد', days: 5, streak: 2 },
      { name: 'أنس عبد الله', days: 4, streak: 1 },
    ],
  }),
  buildArchiveRound({
    id: 'archive-round-02',
    roundNumber: 2,
    fridayDate: '2026-11-06',
    book: { title: 'دومة ود حامد', author: 'الطيب صالح', totalPages: 110 },
    readers: [
      { name: 'سارة أحمد', days: 7, streak: 2 },
      { name: 'طارق حسن', days: 7, streak: 2 },
      { name: 'نورة إبراهيم', days: 7, streak: 2 },
      { name: 'عمر خالد', days: 6, streak: 2 },
      { name: 'مروة عثمان', days: 5, streak: 1 },
      { name: 'يوسف الصادق', days: 4, streak: 1 },
    ],
  }),
  buildArchiveRound({
    id: 'archive-round-01',
    roundNumber: 1,
    fridayDate: '2026-10-30',
    book: { title: 'الشوق إلى المعرفة', author: 'عبد الله الطيب', totalPages: 150 },
    readers: [
      { name: 'آمنة علي', days: 7, streak: 1 },
      { name: 'سارة أحمد', days: 7, streak: 1 },
      { name: 'عمر خالد', days: 6, streak: 1 },
      { name: 'طارق حسن', days: 6, streak: 1 },
      { name: 'رندا محمد', days: 5, streak: 1 },
      { name: 'أنس عبد الله', days: 3, streak: 1 },
    ],
  }),
]
