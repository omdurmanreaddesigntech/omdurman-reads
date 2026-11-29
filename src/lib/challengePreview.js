/**
 * challengePreview
 *
 * Purpose:
 * Provides a temporary, single-switch local preview dataset of 10 ranked
 * Reading Challenge participants so the Owner can visually inspect the
 * Landing Page Top-10 Leaderboard (`#leaderboard`) and the `/challenge`
 * Podium + Table before live Firebase data is connected.
 *
 * Why it exists:
 * Keeps temporary preview fixtures 100% isolated from `src/content/` and
 * Firestore so flipping `FORCE_LEADERBOARD_PREVIEW` to `false` (or removing
 * this module) cleanly restores empty/live production behavior.
 *
 * Used by:
 * LandingLeaderboard.jsx, ChallengePage.jsx
 */
import { normalizeProgressRecord, sortLiveLeaderboard } from './challengeStore'

// Temporary local preview switch: populates 10 sample ranked readers on `/`
// and `/challenge` when no live Firebase or published Markdown round exists.
// Keep `false` for production / live Firebase testing.
export const FORCE_LEADERBOARD_PREVIEW = false

const PREVIEW_BOOK_TOTAL_PAGES = 170

const RAW_PREVIEW_READERS = [
  {
    id: 'preview-reader-01',
    displayName: 'سارة أحمد',
    currentPage: 170,
    reflection: 'رواية تُعيد قراءة الهوية والانتماء بعمق لا يُنسى في كل فصل.',
    streak: 3,
    badges: ['أتمّ الكتاب', 'سلسلة 3 جمعات'],
    updatedAtMs: 1700000100000,
  },
  {
    id: 'preview-reader-02',
    displayName: 'عمر خالد',
    currentPage: 170,
    reflection: 'لغة الطيب صالح تجعل النيل حاضراً في كل سطر.',
    streak: 3,
    badges: ['أتمّ الكتاب', 'قارئ الموسم'],
    updatedAtMs: 1700000200000,
  },
  {
    id: 'preview-reader-03',
    displayName: 'آمنة علي',
    currentPage: 170,
    reflection: 'أجمل ما في التحدي أننا نناقش الكتاب معاً كل جمعة.',
    streak: 2,
    badges: ['أتمّ الكتاب'],
    updatedAtMs: 1700000300000,
  },
  {
    id: 'preview-reader-04',
    displayName: 'طارق حسن',
    currentPage: 170,
    reflection: '',
    streak: 2,
    badges: ['أتمّ الكتاب'],
    updatedAtMs: 1700000400000,
  },
  {
    id: 'preview-reader-05',
    displayName: 'نورة إبراهيم',
    currentPage: 156,
    reflection: 'بقي فصل أخير وأُنهي الكتاب قبل منتصف ليل الجمعة.',
    streak: 2,
    badges: ['بداية قوية'],
    updatedAtMs: 1700000500000,
  },
  {
    id: 'preview-reader-06',
    displayName: 'مصعب الفاتح',
    currentPage: 143,
    reflection: '',
    streak: 2,
    badges: ['بداية قوية'],
    updatedAtMs: 1700000600000,
  },
  {
    id: 'preview-reader-07',
    displayName: 'رندا محمد',
    currentPage: 129,
    reflection: 'خطة الـ 4 مراحل ساعدتني ألتزم يومياً بدون ضغط.',
    streak: 1,
    badges: ['بداية قوية'],
    updatedAtMs: 1700000700000,
  },
  {
    id: 'preview-reader-08',
    displayName: 'أنس عبد الله',
    currentPage: 116,
    reflection: '',
    streak: 1,
    badges: [],
    updatedAtMs: 1700000800000,
  },
  {
    id: 'preview-reader-09',
    displayName: 'مروة عثمان',
    currentPage: 94,
    reflection: 'تجاوزت منتصف الكتاب اليوم والحماس في أعلى مستوى.',
    streak: 1,
    badges: [],
    updatedAtMs: 1700000900000,
  },
  {
    id: 'preview-reader-10',
    displayName: 'يوسف الصادق',
    currentPage: 71,
    reflection: '',
    streak: 1,
    badges: [],
    updatedAtMs: 1700001000000,
  },
]

const SORTED_PREVIEW_ENTRIES = sortLiveLeaderboard(
  RAW_PREVIEW_READERS.map((reader) => ({
    id: reader.id,
    streak: reader.streak,
    badges: reader.badges,
    ...normalizeProgressRecord(
      {
        displayName: reader.displayName,
        currentPage: reader.currentPage,
        reflection: reader.reflection,
        hidden: false,
        updatedAt: { toMillis: () => reader.updatedAtMs },
      },
      PREVIEW_BOOK_TOTAL_PAGES,
    ),
  })),
)

export const PREVIEW_CHALLENGE_ROUND = {
  id: 'preview-round-01',
  roundNumber: 1,
  fridayDate: 'معاينة تجريبية',
  book: {
    title: 'موسم الهجرة إلى الشمال',
    author: 'الطيب صالح',
    totalPages: PREVIEW_BOOK_TOTAL_PAGES,
  },
  summary: [
    'بيانات تجريبية مؤقتة لمعاينة شكل لوحة أفضل 10 قراء ومنصة المتصدرين قبل بدء الجولة الأولى.',
  ],
  entries: SORTED_PREVIEW_ENTRIES.map((entry) => ({
    rank: entry.rank,
    name: entry.displayName,
    currentPage: entry.currentPage,
    progressPercent: entry.progressPercent,
    status: entry.finished ? 'finished' : 'reading',
    points: entry.finished ? 100 : entry.progressPercent,
    streak: entry.streak,
    badges: entry.badges,
    reflection: entry.reflection,
  })),
}

export function getPreviewLandingEntries() {
  return SORTED_PREVIEW_ENTRIES
}
