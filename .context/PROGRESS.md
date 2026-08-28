# Progress Log

Append-only. One line per change, newest last. Format: `date | file(s) | what changed | why/ref`.

---

- 2026-08-16 | `src/components/BackToTop.jsx` | Replaced window scroll listener with a zero-size sentinel + IntersectionObserver (600px root margin) | SCROLL_LISTENER HIGH fix (D-02N)
- 2026-08-16 | `src/components/Navbar.jsx` | Replaced scroll listener + resize listener with IO: 4px sentinel for scrolled state, 40%-band observer for the scroll-spy | SCROLL_LISTENER HIGH fix (D-02N)
- 2026-08-16 | `src/components/GoalCard.jsx`, `WhatWeDoCard.jsx`, `OfficeDetail.jsx` | `transition-all` → `transition-[transform,border-color,box-shadow]` (ring props on WhatWeDoCard) | TRANSITION_ALL HIGH fix (D-03N)
- 2026-08-16 | `src/index.css`, `src/components/About.jsx` | New `--color-on-panel-deep` token; hardcoded white on the About slab → token with opacity modifiers | token purity + D-04N
- 2026-08-16 | `src/index.css` | `text-rendering: optimizeLegibility` on body | sharper Arabic glyph edges
- 2026-08-16 | `src/components/Navbar.jsx` | `focus-visible:outline-2 outline-offset-2 outline-ring` on brand/desktop links/mobile links/hamburger | visible keyboard focus (WCAG)
- 2026-08-16 | `src/components/ErrorBoundary.jsx` | Capture default title at module scope; reset a stuck error title when a fresh (keyed) boundary mounts | stuck "حدث خطأ غير متوقع" tab title after navigating home (D-05N)
- 2026-08-16 | `src/components/OfficeCard.jsx` | Added the GoalCard/WhatWeDoCard hover language: lift 4px, accent border tint, card shadow; explicit transition list | consistent card hover; TRANSITION_ALL compliance
- 2026-08-16 | `design-system/omdurman-reads/tokens.json` + `tokens.light.json` | Machine-checkable token files for both themes | gate can now verify contrast/budget (was vacuous)
- 2026-08-16 | `design-system/omdurman-reads/MASTER.md` | Shipped-token mirror of `.design-lock.md` | design-system persistence + gate reference
- 2026-08-16 | `.context/DECISIONS.md` | D-00N glass + D-01N chip exceptions (owner-approved 2026-08-16), D-02N..D-05N | muaz-skill memory-system
- 2026-08-16 | `src/data/offices.json` | Official social-media office copy added to `details[]` (intro, رؤيتنا/رسالتنا/أهدافنا, اختصاصات ومهام المكتب, أنشطة مخططة, دورنا باختصار). Emoji glyphs stripped per design rule; wording verbatim | client-supplied copy for مكتب السوشيال ميديا
- 2026-08-16 | `GoalCard.jsx`, `OfficeCard.jsx`, `WhatWeDoCard.jsx`, `BackToTop.jsx` | transition lists: `transform` → `translate` | Tailwind v4 compiles `-translate-y-1`/`translate-y-*` to the CSS `translate` property, not `transform`; explicit lists omitting it made hover lifts / BackToTop slide jump instantly (the old `transition-all` masked this)
- 2026-08-27 | `src/data/offices.json` | Official activities office copy added to `details[]` (الرؤية/الرسالة/الأهداف, ordered list). Wording verbatim; spelling normalized (تغدوا→تغدو, ام درمان→أم درمان) | client-supplied copy for مكتب الأنشطة المصاحبة
- 2026-08-27 | `src/data/offices.json` | Official media office copy added to `details[]` (من نحن/مهامنا/قيمنا/شعارنا). Wording verbatim; spelling normalized (تقراء→تقرأ, خلف→خلق, فرقا→فرقاً, اجل→أجل); «الجهود الفرية بالمقابل» reconstructed as «الجهود الفردية المتكاملة» (dictation slip — original preserved here for traceability) | client-supplied copy for المكتب الإعلامي
- 2026-08-28 | `src/data/offices.json` | Official membership office copy added to `details[]` (رؤية المكتب/رسالة المكتب/أهداف المكتب, 11 ordered goals); description replaced with the client's official نبذة | client-supplied copy for مكتب العضوية
- 2026-08-28 | `src/data/offices.json` | New office added: المكتب الاجتماعي (`id: social`, after membership) with official copy (نبذة/رؤية/رسالة/أهداف). Colloquial source normalized to readable Arabic; «بي اعتبارو الاب الذي يوجهه ابنه» reconstructed as «باعتباره الأب الذي يوجّه ابنه» (original preserved here) | client-supplied copy for a new 10th office; grid lands 3,3,3 (partial-row path dormant)
- 2026-08-28 | `src/data/offices.json` | Membership + social card descriptions shortened to match sibling cards; full official نبذات moved to `details[]` as headingless intro paragraphs (media-style) | card-length consistency (owner request)
- 2026-08-28 | `src/data/offices.json` | Official projects office copy added to `details[]` (رؤية المكتب/رسالة المكتب/أهداف المكتب/اختصاصات ومهام المكتب/أهم الأنشطة المخطط لها; 5 ordered goals + 6 ordered activities); description replaced with the client's official الوصف | client-supplied copy for مكتب المشاريع
- 2026-08-28 | `src/data/offices.json` | Official libraries office copy added to `details[]` (نبذة/رؤية/رسالة/أهداف/اختصاصات/أنشطة/خاتمة). Spelling normalized (مسئول→مسؤولة, وادارة→وإدارة, اليها→إليها, ايضا→أيضاً, ان يكون→أن يكون, مركزا→مركزاً); gender unified to feminine (جهة); spaces added after periods in the closing | client-supplied copy for مكتب المكتبات
- 2026-08-28 | `src/data/offices.json` | Social-media `details[]` replaced with the client's updated official data sheet (نبذة/رؤية/رسالة/أهداف 8/اختصاصات 10/أنشطة 9/خاتمة); supersedes the 2026-08-16 copy (incl. its dialect «دورنا باختصار» line); heading «أهم الأنشطة أو الأعمال التي يخطط المكتب لتنفيذها» standardized to «أهم الأنشطة المخطط لها» | client-supplied copy for مكتب السوشيال ميديا
