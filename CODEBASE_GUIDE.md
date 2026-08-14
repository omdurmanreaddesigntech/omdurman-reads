# CODEBASE_GUIDE - أمدرمان تقرأ

Documentation-first guide to the codebase: architecture, data contracts,
component relationships, feature flows, conventions, observations, and
unknowns. This file is documentation only. It never changes application
behavior; it is the map the comments in the source point to.

Language: English body with a short Arabic summary at the head of each
section (repo docs convention, AGENTS.md).

---

## 1. Overview - نظرة عامة

**ملخص:** صفحة هبوط عامة ثنائية الاتجاه (عربي RTL) لمبادرة مجتمعية في
أمدرمان. بنية Vite + React 19 + Tailwind v4 بلغة JavaScript فقط، بدون
نوع TypeScript. كل المحتوى في ملفات `src/data/*.json`، والروابط والهوية
في `src/config/site.js`. صفحة رئيسية بأقسام مُثبتة + صفحات مكاتب فرعية
بمسارات حقيقية، تُنشر على Netlify.

A multi-view, Arabic-first (RTL) public site for a community reading
initiative in Omdurman: the landing page tells the story, and each office
card opens its own detail page. The site is intentionally small in scope
and excellent in execution (.design-lock.md, global navy system).

- Stack: Vite (v8.2.1), React 19, Tailwind CSS v4 (via the
  `@tailwindcss/vite` plugin), React Router v7, ESLint flat config,
  JavaScript only.
- Package manager: npm. Node `>=20` (`package.json` engines, `.nvmrc`).
- Entry: `index.html` -> `src/main.jsx` (BrowserRouter) -> `src/App.jsx`.
- Rendering: static client-side SPA (React Router); no server, no state
  library, no tests. State is local `useState` in two components only.
- Routing: `/` (landing), `/offices/:officeId` (detail), `*` (not-found);
  Netlify SPA redirect serves deep links.
- Content: three JSON files under `src/data/`. Identity/links/contact:
  `src/config/site.js`. Design tokens: `src/index.css` `@theme`.
- Deploy: Netlify (`netlify.toml`, `public/_headers`, `dist/` publish).

---

## 2. Architecture map - خريطة البنية المعمارية

**ملخص:** التدفق خطي: من `index.html` إلى `main.jsx` (تحميل الخطوط
وأنماط CSS ثم `App` داخل `BrowserRouter`)، و`App` يحدد المسارات: `/` يركّب
الأقسام بالترتيب السردي، و`/offices/:officeId` يركّب صفحة المكتب، وأي مسار
آخر يعرض صفحة غير موجودة. كل قسم يقرأ شريحة بياناته من ملفات JSON مباشرة
(لا تمرير خصائص بين الأقسام). قاعدة ذهبية: المحتوى في البيانات، والروابط
في الإعدادات، والألوان في الرموز.

```
index.html (lang=ar dir=rtl, JSON-LD, noindex-free head)
  -> src/main.jsx            (BrowserRouter wraps App)
       -> src/fonts.js          preload 400/700 woff2 (?url hashed)
       -> @fontsource/...400/500/700.css  font-face declarations
       -> src/index.css         @theme tokens + base + components
       -> src/App.jsx           shared shell (skip link, Navbar, ScrollManager,
                                main + <Routes>, Footer)
            Routes:
            - "/"                   LandingPage
                 Navbar           (stateful: isScrolled, isMenuOpen, activeId)
                 Hero             (single h1; 3 area chips; CTAs)
                 7x <Reveal>      (IntersectionObserver fade+lift)
                     About, Vision, Goals, WhatWeDo, Offices, Future, JoinUs
            - "/offices/:officeId"  OfficeDetail (reads offices.json by id)
            - "*"                   NotFound
            Footer               (chips pipeline from site.js)
```

Layers (in dependency order):

1. Content layer - `src/data/*.json` (pure data, no logic) plus
   `src/data/contentStatus.js` (dev-only manifest, never imported).
2. Config layer - `src/config/site.js` (replaceable links/identity,
   `isWhatsappAvailable()`).
3. Design layer - `src/index.css` (`@theme` tokens, `@utility` helpers,
   `@layer` base/components, reveal + stagger motion).
4. Component layer - `src/components/*.jsx` (self-contained sections and
   shared pieces) and `src/App.jsx` as the only composition/routing root.
5. Fonts layer - `src/fonts.js` + self-hosted @fontsource arabic subsets.
6. Routing layer - `react-router-dom` v7 (`BrowserRouter` in `src/main.jsx`,
   `<Routes>` in `App.jsx`). In-site section links are Router `<Link to="/#id">`
   so they work from any route; `ScrollManager` (App.jsx) scrolls to the hash
   target or back to the top. Netlify rewrites unknown paths to `index.html`.
7. Entry - `src/main.jsx` + `index.html` + `public/` (favicon, _headers).

The separation rule (AGENTS.md): content ONLY in `src/data/*.json`, links
and identity ONLY in `src/config/site.js`, colors/type/spacing ONLY in
`@theme`. A component must never hardcode Arabic copy or invent a URL.

---

## 3. Directory and file roles - أدوار الدليل والملفات

**ملخص:** لكل ملف وظيفة واحدة واضحة: المكونات عرض فقط، والبيانات سرد
محتوى، والإعدادات روابط قابلة للاستبدال، والأنماط رموز تصميم، والمستندات
سجل القرارات وحالة المحتوى.

### Root

| Path | Role |
|---|---|
| `index.html` | HTML shell, `lang=ar dir=rtl`, meta, JSON-LD Organization, `#root` mount |
| `vite.config.js` | Vite plugins: react + tailwindcss; no extra Rollup input |
| `eslint.config.js` | Flat config; `no-unused-vars` ignores `^[A-Z_]` components |
| `package.json` | Scripts (dev/build/lint/preview), `engines >=20` |
| `netlify.toml` | Build `npm run build`, publish `dist`; `[[redirects]] /* -> /index.html 200` (SPA fallback for `/offices/*`) |
| `.nvmrc` | Node 20 |
| `public/_headers` | CSP, security headers, immutable `/assets/*` cache |
| `public/favicon.svg` | Branded navy book favicon |
| `README.md` | Project voice, content update guide, client handoff checklist |
| `AGENTS.md` | Agent + contributor rules (this guide's source of truth) |
| `.design-lock.md` | LOCKED design system: colors, type, motion, layout rules |
| `AUDIT-PLAN.md` / `AUDIT-REPORT.md` | Muaz-v3 audit record (decisions, findings, evidence) |
| `.context/PROJECT_BRIEF.md` | One-paragraph brief (L1 public) |
| `CODEBASE_GUIDE.md` | This document |

### src

| Path | Role |
|---|---|
| `src/main.jsx` | Entry: fonts, CSS, mount `<App/>` in StrictMode inside `<BrowserRouter>` |
| `src/fonts.js` | Injects preload links for the two hero-critical woff2 weights |
| `src/index.css` | Design tokens + Tailwind layers + reveal/stagger motion |
| `src/App.jsx` | Routing root: shared shell + `<Routes>` (`/` landing, `/offices/:officeId`, legal pages from `legal.json`, `*`); `ScrollManager`; skip link |
| `src/config/site.js` | `siteConfig`, `brandAssets`, `isWhatsappAvailable()` |
| `src/data/initiative.json` | name, descriptor, copyright, tagline, navigation, hero, about, vision, mission, whatWeDo, future, join |
| `src/data/goals.json` | Goals section: `{ title, items[] }` |
| `src/data/offices.json` | Offices section + detail pages: `{ title, intro[], closing, readMoreLabel, detailLabels, items[] }`; each item has `id` (detail slug), `name`, `description`, `icon`, `details[]`, `leaders[]` |
| `src/data/legal.json` | Legal/footer pages: `{ title, backLabel, pages[] }`; each page has `id`, `path` (route slug), `label`, `description`, `intro`, `sections[]` (heading + paragraphs[]). Provisional copy (see section 18) |
| `src/data/contentStatus.js` | Dev-only content manifest (never imported; see section 18) |
| `src/components/Navbar.jsx` | Fixed header, scrolled glass state, mobile menu (only stateful section) |
| `src/components/Hero.jsx` | h1, description, 3 area chips, primary + secondary CTA |
| `src/components/About.jsx` | عن المبادرة; paragraphs + emphasis pull-quote |
| `src/components/Vision.jsx` | رؤيتنا/رسالتنا quiet editorial columns, no accent kickers (owner-selected 31) |
| `src/components/Goals.jsx` + `GoalCard.jsx` | 6 quiet cards, hairline border, no numbers (owner-selected 06) |
| `src/components/WhatWeDo.jsx` + `WhatWeDoCard.jsx` | Bento grid of 6 activity areas |
| `src/components/Offices.jsx` + `OfficeCard.jsx` | 6 office cards; confirmed leadership only; "اقرأ المزيد" links to detail page |
| `src/components/OfficeDetail.jsx` | `/offices/:officeId` page: name, description, optional `details[]`, confirmed leadership, prev/next nav, not-found state; sets per-office title/meta |
| `src/components/LegalPage.jsx` | Legal pages `/privacy`, `/terms`, `/ip`, `/legal` (paths from `legal.json`): label, intro, sections; not-found state; sets per-page title/meta |
| `src/components/Future.jsx` | إلى أين نتجه؟ forward direction |
| `src/components/JoinUs.jsx` | Conversion climax; primary WhatsApp CTA |
| `src/components/Footer.jsx` | Minimal footer (owner-refined 06): copyright line + legal links row (`legal.json`); logo and quick nav removed per owner request |
| `src/components/JoinButton.jsx` | CTA with placeholder-when-no-WhatsApp logic |
| `src/components/Reveal.jsx` | IntersectionObserver fade+lift wrapper |
| `src/components/SectionHeading.jsx` | h2 shared by content sections (accent rule removed per owner request) |
| `src/components/BrandLogo.jsx` | Official logo image (asset from site.js) |
| `src/components/icons.jsx` | 6 inline SVG icons keyed by string (book, library, conversation, hands, pen, code) |
| `src/assets/logo/`, `src/assets/images/` | Placeholder dirs (.gitkeep) |

---

## 4. Component relationships - علاقات المكونات

**ملخص:** الشجرة أب: `App` يركّب الأقسام، والأقسام تستدعي عناصر مشتركة
(`SectionHeading`, `Reveal`, `JoinButton`, `BrandLogo`, `Icon`). لا تمرير
خصائص بين الأقسام؛ كل قسم يستورد شريحة بياناته بنفسه.

### Import graph (production files)

```
App.jsx
  -> ScrollManager (useLocation) - scroll-to-hash / scroll-to-top
  -> Routes: LandingPage, OfficeDetail, NotFound
  -> Navbar -> BrandLogo, JoinButton, initiative.json, react-router (Link/useLocation)
  -> Hero -> Icon, JoinButton, initiative.json
  -> Reveal (x7) wrapping: About, Vision, Goals, WhatWeDo, Offices, Future, JoinUs
     About      -> SectionHeading, initiative.json
     Vision     -> SectionHeading, initiative.json
     Goals      -> SectionHeading, GoalCard, goals.json
       GoalCard -> (props only: goal, index)
     WhatWeDo   -> SectionHeading, WhatWeDoCard, initiative.json
       WhatWeDoCard -> Icon
     Offices    -> SectionHeading, OfficeCard, offices.json
       OfficeCard -> react-router (Link), offices.json (id for the detail route)
     OfficeDetail -> react-router (Link/useParams), offices.json, initiative.json
     LegalPage   -> react-router (Link), legal.json, initiative.json
     Future     -> SectionHeading, initiative.json
     JoinUs     -> SectionHeading, JoinButton, initiative.json
  -> Footer -> BrandLogo, initiative.json, legal.json, site.js, react-router (Link)
       JoinButton -> site.js (isWhatsappAvailable, siteConfig)
```

### Who reads which data

| Component | Data source | Keys used |
|---|---|---|
| Navbar | initiative.json, site.js (via JoinButton) | `navigation[]`, `hero.ctaLabel` |
| Hero | initiative.json | `hero.*`, `whatWeDo.items[0..2]` |
| About | initiative.json | `about.*` |
| Vision | initiative.json | `vision.*`, `mission.*` |
| Goals | goals.json | `title`, `items[]` |
| WhatWeDo | initiative.json | `whatWeDo.title/intro/items[]` (bento grid is position-based and assumes exactly 6 items: index 0 = lead `lg:col-span-4`, indexes 1-4 = `lg:col-span-2`, last = full-width `lg:col-span-6`; a 7th item would leave holes in the `lg:grid-cols-6` grid) |
| Offices | offices.json | `title`, `intro[]`, `closing`, `readMoreLabel`, `items[]` |
| OfficeDetail | offices.json + initiative.json | `items[]` (find by `id`), `detailLabels`, `name`, `description`, `details[]`, `leaders[]`, `initiative.name` |
| LegalPage | legal.json + initiative.json | `pages[]` (find by `id`), `backLabel`, `label`, `description`, `intro`, `sections[]`, `initiative.name` |
| Future | initiative.json | `future.*` |
| JoinUs | initiative.json | `join.*` |
| Footer | initiative.json + legal.json | `copyright`, `legal.pages[]` (label + path) |
| JoinButton | site.js | `isWhatsappAvailable()`, `siteConfig.whatsappCommunityUrl` |
| BrandLogo | site.js + initiative.json | `brandAssets.logo`, `name` |

### Shared components and their callers

| Component | Called by | Job |
|---|---|---|
| `Reveal` | App (x7) | scroll fade+lift, never hides permanently |
| `SectionHeading` | Vision, Goals, WhatWeDo, Offices, Future, JoinUs | consistent h2 (accent rule removed per owner request) |
| `JoinButton` | Hero, JoinUs | placeholder vs real WhatsApp link |
| `BrandLogo` | Navbar, Footer | logo or typographic fallback |
| `Icon` | Hero, WhatWeDoCard, NotFound | inline SVG by key, book fallback |

Note: `Icon` is not used by Navbar, Offices (section), the office detail
pages, or the goal cards; the 6 `whatWeDo.items[].icon` keys map 1:1 to
the `icons` map keys.

---

## 5. Caller and callee map - خريطة الاستدعاء

**ملخص:** لا توجد وظائف تطبيقية كبيرة؛ الموقع ثابت. الوظائف الوحيدة
القابلة للاستدعاء: `isWhatsappAvailable()` يستدعيها `JoinButton` فقط،
وخطافات React (useState/useEffect/useCallback/useRef) في `Navbar` و`Reveal`.

Application-level functions (there are very few; the site is mostly static):

| Function | Defined in | Called by | Purpose |
|---|---|---|---|
| `isWhatsappAvailable()` | `src/config/site.js:74` | `JoinButton.jsx:26` | true only when a real WhatsApp URL is configured |
| `closeMenu()` | `Navbar.jsx:64` | Navbar Escape handler, mobile links, toggle | closes panel + returns focus to toggle |
| `onScroll` | `Navbar.jsx:48` | window `scroll` listener | flips `isScrolled` across the 4px threshold |

React lifecycle hooks by component:

- `Navbar`: `useState` (`isMenuOpen`, `isScrolled`, `activeId`), `useRef`
  (`toggleRef`, `headerRef`), `useCallback` (`closeMenu`), `useEffect`
  (scroll + resize for glass & scroll-spy (landing only), Escape listener,
  outside `pointerdown` listener). Cleanup removes all listeners. Uses
  `useLocation` to gate the scroll-spy on `/`.
- `Reveal`: `useRef` (node), `useState` (`visible`), `useEffect`
  (IntersectionObserver; `observer.disconnect()` after first reveal and on
  unmount).
- `OfficeDetail`: `useParams` (office id), `useEffect` (sets per-office
  `document.title` + meta description, restores the site title on unmount).
- `ScrollManager` (App.jsx): `useLocation` + `useEffect` - scrolls to the
  hash target after a hash navigation, otherwise back to the top.
- No context, no memo, no custom hooks, no `useReducer`.

Module-scope constants (computed once, static config): `navigation`
(Navbar, Footer), `socialLinks`/`contactLinks`/`contactChips` (Footer),
`heroAreas` slice is computed per-render inside `Hero`, `blocks` (Vision).

---

## 6. Feature flows - تدفقات الميزات

**ملخص:** ثمانية تدفقات رئيسية: الإقلاع، القائمة المتنقلة، تصلّب الشريط
عند التمرير، الظهور عند التمرير، زر الانضمام (حتى توفر رابط واتساب)،
رموز التذييل (تظهر فقط عند توفر قيمة)، التنقل عبر الروابط، وصفحة مكتب
فرعية (التوجيه).

### 6.1 Startup flow
`index.html` -> browser parses (RTL/Arabic) -> `main.jsx` imports
`fonts.js` first (injects 400/700 preload links), then the 3 @fontsource
weight stylesheets, then `index.css`, then `App`. StrictMode mounts App
twice in dev (React 19 behavior; harmless, observers clean up). Data JSON
files are statically imported, so all content ships in the JS bundle.

### 6.2 Mobile menu (Navbar)
Toggle button (`aria-expanded`/`aria-controls="primary-menu"`) flips
`isMenuOpen`. The panel is ALWAYS mounted (absolute under the fixed bar, so
a closed panel adds no height) and drops like a dropdown: a 300ms slide
from behind the bar on open and back up on close - no opacity fade. The
transition lists `translate,visibility` (Tailwind v4 translate utilities
animate the standalone `translate` property, NOT `transform` - listing
`transform` makes the slide snap instantly). `visibility` transitions discretely per the CSS spec
(visible through the slide, hidden at the end), which is what makes the
close animation visible. Closed state is
`invisible` (out of tab order + accessibility tree, WCAG 2.4.3). Open:
fully opaque panel (`bg-background`) so the page never shows through;
Escape and a `pointerdown` outside handler close it (touch has no Escape
key). Items are centered (`text-center`); the join item is a primary
full-width `JoinButton`.
Selecting a link calls `closeMenu()`, which also returns focus to the
toggle. A scroll-spy (probe line at 40% of the viewport; `top` is the
default since it wraps the whole page) paints the in-view section's item in
the primary color with `aria-current` on both the desktop and mobile lists.

### 6.3 Scroll-solidified navbar
`scroll` listener (passive) sets `isScrolled = window.scrollY > 4`.
Header class: transparent over the hero -> strong frosted glass
(`bg-background/60` + `backdrop-blur-xl` + `backdrop-saturate-150` +
hairline + shadow) once scrolled.
Sections reserve offset via `scroll-margin-top` in `index.css` base layer so
anchored jumps clear the fixed header.

### 6.4 Section reveal
Each below-fold section is wrapped in `Reveal`. IntersectionObserver
(threshold 0.15) sets `visible` once; observer disconnects. CSS `.reveal`
starts `opacity:0; translateY(1rem)`; `.is-visible` transitions to visible
(600ms premium ease). `prefers-reduced-motion` forces visibility. Staggered
card grids (`Goals`, `WhatWeDo`, `Offices`) use `.stagger > li` delays
(50-250ms) inside the revealed section.

### 6.5 Join CTA gating
`JoinButton` calls `isWhatsappAvailable()`. Empty config -> disabled
`<button>` (visible, focusable, never navigates); the "قريباً" pill was
removed 2026-08-13 per owner request. Configured URL -> real `<a>` with
`target=_blank` + `noopener noreferrer`.
Consumers: Hero, JoinUs, and the Navbar mobile menu join item (a primary
`btn-primary` full-width button; Navbar passes `closeMenu` as `onClick` so
the panel closes when the WhatsApp link opens). The Navbar desktop CTA is a
Router `<Link to="/#join">` (navigates home and scrolls to the join
section).

### 6.6 Footer chips
`socialLinks` (facebook/instagram, solid fills, `_blank`) and
`contactLinks` (email/phone, stroke icons, `mailto:`/`tel:`) are merged
into `contactChips` with a `kind` and a `prefix`. At render, a chip returns
`null` when its `siteConfig` value is empty, so nothing points at a guessed
URL. `target`/`rel` are set only for external (non-prefixed) links.

### 6.7 Anchor navigation
`navigation[]` ids match section ids (`about`, `vision`, `goals`,
`what-we-do`, `offices`, `future`, `join`) plus `top`. Navbar, Footer, and
the Hero secondary CTA render these as Router `<Link to="/#<id>">`, so a
click works from any route: on the landing page it scrolls to the section;
from a detail page it first navigates home, then `ScrollManager` (App.jsx)
scrolls to the target element. `scroll-behavior: smooth` is set on `html`
in the base layer and disabled under reduced motion. The skip link jumps to
`#main`.

### 6.8 Office detail page (routing)
The office card's "اقرأ المزيد" is a `<Link to="/offices/<office.id>">`.
`App.jsx` routes `/offices/:officeId` to `OfficeDetail`, which finds the
office in `offices.json` by `:officeId`. Found: it renders the office name,
description, optional `details[]`, confirmed `leaders[]`, and prev/next
links built from the data order; a `useEffect` sets `document.title` and the
meta description to the office. Not found (unknown id): the page stays on
the URL and renders the `detailLabels` not-found state with a link back to
`/#offices`  -  it never invents an office. `ScrollManager` scrolls to the
top on entry; the Navbar scroll-spy runs only on `/`. On Netlify the SPA
redirect (`/* -> /index.html 200`) serves the shell for deep links.

---

## 7. Data contracts - عقود البيانات

**ملخص:** ثلاثة ملفات JSON بمخططات ثابتة. لا يمكن وضع تعليقات داخل JSON،
لذا هذا القسم هو المرجع. مبدأ: أي تغيير في المحتوى = تعديل ملف واحد،
بدون أي تعديل على المكونات.

### 7.1 `src/data/initiative.json` (110 lines)

```jsonc
{
  "name": "أمدرمان تقرأ",                  // display name
  "descriptor": "مبادرة مجتمعية تطوعية",     // rendered in footer copyright
  "tagline": "مساحة يجتمع فيها الناس حول الكتاب، المعرفة، والثقافة.",
  "navigation": [{ "id": "about", "label": "عن المبادرة" }],
  "hero": { "headline", "description", "ctaLabel", "secondaryCtaLabel" },
  "about": { "title", "paragraphs[]", "emphasis" },
  "vision": { "title", "paragraphs[]" },
  "mission": { "title", "paragraphs[]" },
  "whatWeDo": {
    "title", "intro",
    "items": [{ "id", "title", "description", "icon" }]  // 6 items; icon in {book, library, conversation, hands, pen, code}
  },
  "future": { "title", "paragraphs[]" },
  "join": {
    "title", "lines[]", "opening", "body", "closing", "ctaLabel"
  },
  "notFound": { "title", "body", "ctaLabel" }  // generic 404 copy (App.jsx NotFound)
}
```

### 7.2 `src/data/goals.json` (35 lines)

```jsonc
{
  "title": "أهدافنا",
  "items": [{ "id", "title", "description" }]  // 6 items
}
```

### 7.3 `src/data/offices.json` (180 lines)

```jsonc
{
  "title": "مكاتبنا",
  "intro": [ "..." ],            // paragraphs before the grid
  "closing": "أن نجعل القراءة...",
  "readMoreLabel": "اقرأ المزيد",           // "اقرأ المزيد" link text (cards)
  "detailLabels": {              // OfficeDetail UI chrome (never hardcoded)
    "backToOffices", "leadership", "previousOffice",
    "nextOffice", "notFoundTitle", "notFoundBody", "browseOffices"
  },
  "items": [{
    "id",                        // detail-page slug -> /offices/<id>
    "name", "description",
    "details": [                 // detail-page blocks; official copy for finance + tech-design
      { "type": "paragraph", "text": "..." },
      { "type": "heading", "text": "..." },       // vision / mission / goals / tasks
      { "type": "list", "ordered": true, "items": ["..."] }  // `ordered` omitted = <ul>
    ],                           // empty [] for offices whose copy is not yet supplied
    "leaders": [{ "name", "role" }]   // empty [] = unconfirmed, renders name-only
  }]                                // 6 offices
}
```

Rules: `leaders` must be an array (may be empty). Office ids: executive,
finance, membership, tech-design, media, libraries. Verified leadership:
tech-design (آسيا عبد الباقي / رئيس المكتب، معاذ الدليل / نائب رئيس
المكتب) and finance (فاطمة سيف / المدير). مظفر متوكل is NOT the current
head and must not be added. Display name of the tech-design office is
**مكتب التصميم والتقنية** (renamed per official copy 2026-08-13). Blocks:
document numbering ("1.") is stripped at data entry and the list markup
provides it; paragraph text is rendered verbatim (`whitespace-pre-line`,
so embedded line breaks survive). Never paraphrase or restructure the
official copy in `details[]`.

### 7.4 `src/data/contentStatus.js`
Dev-only manifest, one entry per pending item with a status
(`CLIENT_REQUIRED` / `PROVISIONAL` / `NONE_PROVIDED`). **Never imported**
by any component, so it never reaches the bundle. README handoff checklist
mirrors it (16 items). Full ledger in section 18.

---

## 8. Config contract - عقد الإعدادات

**ملخص:** `src/config/site.js` هو الباب الوحيد للروابط والهوية القابلة
للتبديل. قيم فارغة = مُخفى تلقائياً. لا تُخترع أبداً أرقام/روابط/بريد.
الاستبدال = سطر واحد.

| Key | Type | Default | Effect when empty |
|---|---|---|---|
| `siteConfig.whatsappCommunityUrl` | string | `''` | JoinButton stays a disabled placeholder |
| `siteConfig.social.facebook` | string | `''` | Facebook chip hidden |
| `siteConfig.social.instagram` | string | `''` | Instagram chip hidden |
| `siteConfig.contact.email` | string | `''` | Email chip hidden |
| `siteConfig.contact.phone` | string | `''` | Phone chip hidden |
| `brandAssets.logo` | string | `''` | BrandLogo renders typographic fallback |

`isWhatsappAvailable()` returns true only for a non-empty trimmed URL that
is not the sentinel `REPLACE_WITH_OFFICIAL_WHATSAPP_LINK`. Consumed by
`JoinButton` only.

Actual config consumers (corrected header in the comment pass): `Footer`
(siteConfig), `JoinButton` (siteConfig + isWhatsappAvailable), `BrandLogo`
(brandAssets). `Navbar` and `JoinUs` do NOT import site.js.

---

## 9. Conventions - اتفاقيات الترميز

**ملخص:** عربي RTL بخصائص منطقية، محتوى من البيانات فقط، تعليقات توضح
القصد لا الصياغة، أيقونات SVG داخلية، بلا emoji ولا شرطات طويلة (em-dash).

1. RTL-first: logical properties only (`ms-`/`me-`, `ps-`/`pe-`,
   `start-`/`end-`); no `left`/`right` except in mirrored `ltr:`/`rtl:`
   clip-path variants (dev-only galleries, deleted pre-ship 2026-08-13).
2. Content only in data; links only in site.js; never invent facts,
   leaders, URLs, numbers, or contacts.
3. Every component has a doc header: Purpose / Why it exists / Used by /
   Data (and an Accessibility or Important behavior block where relevant).
   Comments explain intent, not syntax (AGENTS.md).
4. Icons: inline SVG only, no icon library, no emoji icons.
5. Anti-slop: no em-dashes, no Lorem ipsum, no gradients on text, no glass
   except the fixed navbar scrolled state, no default Inter font.
6. One card radius (`--radius-card`), one card shadow (`--shadow-card`).
7. Heading hierarchy: one `h1` (Hero), `h2` per section (SectionHeading,
   and Vision cards), `h3` for card titles. Decorative numerals/icons are
   `aria-hidden`.
8. Keys on lists: stable ids from data where available; text-prefix keys
   (`slice(0, 24)`) for paragraph arrays (see observation 13.3).
9. Lint: `npm run lint` (flat config). `varsIgnorePattern: '^[A-Z_]'`
   lets component files export components without unused-var noise.
10. Language of code comments and docs: English; visible strings: Arabic.

---

## 10. Design system - نظام التصميم

**ملخص:** نظام كحلي داكن (vignette: أزرق عميق في المركز يتلاشى إلى كحلي
غامق عند الأطراف)، خط IBM Plex Sans Arabic (مستضاف ذاتياً)، حركة 200ms +
كشف 600ms، وكل ذلك مقفل في `.design-lock.md`.

- Palette (global navy redesign 2026-08-13): background `#02102E`,
  foreground `#FFFFFF`, primary `#FFFFFF` (links/active/icons/focus),
  primary-hover `#DCE8FF`, accent `#FFFFFF` (decorative tints), muted-ink
  `#C9D4E8`, muted-surface `#0C3368`, card `#0F3D7E`, panel `#0B357C`,
  border-soft `rgb(255 255 255 / 0.14)`, ring `#FFFFFF`. CTAs are white
  pills with deep-navy text. All pairs verified AA (≥4.5), most AAA.
- Type: IBM Plex Sans Arabic, weights 700 (display/labels), 500 (nav),
  400 (body). Fluid `clamp()` scale, base 375px, no breakpoints for type.
  Hero `clamp(2rem,8vw,3.5rem)`, lead `clamp(1.125rem,2.5vw,1.25rem)`.
- Layout: mobile-first 375px, `py-section` = `clamp(3rem,10vw,6rem)`,
  `section-dvh` = `min-height: 100dvh`, `container-page` = `max-width: 72rem`.
- Motion: 200ms transitions; reveal 600ms premium ease; stagger 50-250ms;
  all disabled/neutralized under `prefers-reduced-motion`.
- Navbar: transparent -> strong frosted glass (`bg/60` + `backdrop-blur-xl`
  + `backdrop-saturate-150`) on scroll, more opaque (`bg/85`, menu panel
  `bg/90`, both blurred) while the menu is open. Glass is allowed here ONLY.

Tokens map to utilities: `--color-primary` -> `text-primary`/`bg-primary`,
`--radius-card` -> `rounded-card`, `--shadow-card` -> `shadow-card`,
`--text-hero`/`--text-lead`/`--text-h2`/`--text-h3` -> `text-hero` etc.
Custom utilities `py-section` and `section-dvh` are defined via `@utility`
in `src/index.css`.

---

## 11. Extension guide - دليل التوسعة

**ملخص:** العمليات الأكثر شيوعاً كلها تعديلات بيانات أو إعدادات أو سطر
واحد، لا تمس المكونات. القاعدة: معلومات مفقودة لا تمنع البناء ولا تُختلق.

### Change a goal / add a goal
Edit `src/data/goals.json` items (6). Numbering is automatic
(`index + 1` padded to `01`). Do not change wording to anything the client
has not approved (PROVISIONAL).

### Add or change an activity area
Edit `initiative.json.whatWeDo.items`. New `icon` key must exist in
`src/components/icons.jsx` (or it falls back to `book`). Hero chips use
`items[0..2]` automatically; the bento grid assigns lead/full/regular by
position, so adding items changes the grid pattern without code edits.

### Add an office leader
Edit `offices.json.items[].leaders` with `{ "name", "role" }`. Only
officially confirmed names. Empty array renders name-only. The header on
`OfficeCard` documents this.

### Add per-office detail-page copy
Edit `offices.json.items[].details` with structured blocks
(`paragraph` / `heading` / `list`, see contract 7.3). The blocks render on
the `/offices/<id>` page (OfficeDetail). Official client copy already
exists for finance + tech-design (verbatim, never paraphrase). Copy for the
other offices must come from the initiative; empty `[]` renders the
description-only page  -  never invent it. To reorder offices or change a
detail-page slug, edit the `items[]` order / `id` values -
`OfficeDetail`'s prev/next navigation and `OfficeCard`'s link derive from
them automatically.

### Wire up WhatsApp / socials / contact
Edit `src/config/site.js`. Set `whatsappCommunityUrl` and the CTA becomes a
live link everywhere with zero component changes. Social/contact chips
appear automatically. Never invent values; leave empty until official.

### Replace the logo
Drop the official asset into `src/assets/logo/` and set `brandAssets.logo`
to its imported path in `src/config/site.js` (e.g. `import logo from
'../assets/logo/Logo.jpeg'`). `BrandLogo` switches from the typographic
fallback automatically and frames the image in a white chip. Prefer a
transparent PNG/SVG: the current JPEG is an opaque navy/white banner whose
navy zones would vanish on the navy page without the chip.

### Add a section
1. Add a component with a doc header (`src/components/`).
2. Add its data to a JSON file (or extend `initiative.json`).
3. Import + place it in `App.jsx` in narrative order, wrapped in `<Reveal>`
   if below the fold.
4. Optionally add a `navigation` entry in `initiative.json.navigation`.
5. Run the quality gate (section 15).

### Add an icon
Add a key to the `icons` map in `src/components/icons.jsx` (24x24 stroke
paths in `currentColor`). Decorative (`aria-hidden`), the visible label is
the accessible name.

### Add a font weight
Add the `@fontsource` weight import in `src/main.jsx` and (only if
critical to first paint) a `?url` preload in `src/fonts.js`. Confirm the
weight is in the design lock first.

### Ship to Netlify
Commit, then push; Netlify builds `npm run build` and publishes `dist`
per `netlify.toml`. Before ship: run the quality gate (the dev-only demo
zone was deleted - see section 17).

---

## 12. Read order for new developers - ترتيب القراءة

**ملخص:** ابدأ من القواعد ثم البنية ثم البيانات ثم المكونات، وانتهِ
بالقرارات التاريخية وحالة المحتوى.

1. `AGENTS.md` - project rules and content status (5 min).
2. `README.md` - what the site is + what content is still missing.
3. `.design-lock.md` - the locked visual system.
4. `CODEBASE_GUIDE.md` - this file: the map.
5. `src/data/*.json` - the content the page renders.
6. `src/config/site.js` - the replaceable identity/links.
7. `src/App.jsx` then `src/main.jsx` - composition and entry.
8. `src/components/*.jsx` in narrative order: Navbar, Hero, About, Vision,
   Goals, WhatWeDo, Offices, Future, JoinUs, Footer.
9. `src/index.css` - tokens, base, components, motion.
10. `AUDIT-PLAN.md` / `AUDIT-REPORT.md` - history and pending decisions.
11. `src/data/contentStatus.js` + README handoff - what the client still
    owes.

---

## 13. Observations - documented, NOT fixed - ملاحظات موثقة (غير مُصلحة)

**ملخص:** ملاحظات حقيقية تحققت من الكود، أُدرجت هنا عمداً دون إصلاح حتى
لا تلمس هذه المهمة منطق التطبيق. بعضها خلافات توثيقية صُححت في تعليقات
المصدر.

1. **Demo zone was dev-only, deleted pre-ship.** The layout galleries
   (hero/about/vision/goals) existed only for owner review and were never
   in the build (verified: `dist/` lists a single `index.html`). The owner
   reviewed them and the files were deleted 2026-08-13; section 17 records
   which variants won (J5 / 02 / 31 / 06).
2. **`join.unavailableLabel` is unused.** RESOLVED 2026-08-13: the "قريباً"
   badge was removed from the disabled placeholder (owner request) and the
   JSON key was dropped. AUDIT-PLAN F5 closed.
3. **Text-prefix list keys.** `paragraph.slice(0, 24)` keys in
   About.jsx:32, Vision.jsx:55, Offices.jsx:40, Future.jsx:33,
   JoinUs.jsx:36. Two paragraphs sharing a 24-char prefix would collide;
   current copy is unique, so behavior is correct.
4. **`max-w-6xl` vs `container-page`.** Navbar uses `max-w-6xl`
   (Navbar.jsx:84, 153); `container-page` is also 72rem. Functionally
   identical; a stylistic inconsistency only.
5. **icons.jsx header** listed only WhatWeDoCard as a consumer; Hero.jsx:62
   also renders Icon. Corrected in the comment pass.
6. **SectionHeading header** omitted Vision.jsx:50 as a consumer.
   Corrected in the comment pass.
7. **site.js header** listed Navbar/JoinUs as consumers; neither imports
   it. Actual consumers: JoinButton, Footer, BrandLogo. Corrected in the
   comment pass.
8. **`contentStatus.js`** is intentionally unreferenced; AGENTS.md and the
   README handoff mirror it. Do not import it.
9. **JSON cannot carry comments**; schemas live in section 7 of this guide.
10. **Build sizes** (2026-08-13, post demo-zone deletion): JS 222.22 kB
    (gzip 68.88 kB), CSS 36.25 kB (gzip 6.79 kB) - under QD targets
    (200/50 kB gzip). The unreferenced manifest contributes nothing to
    the bundle. Deleting the dev-only galleries also shrank the CSS
    (~19 kB): their utility classes had been feeding Tailwind's content
    scan.
11. **Git state**: 13 commits at the audit baseline; the working tree was
    then consolidated into three commits (dev-only deletions, audit-era
    content pass, docs + infra baseline). AGENTS.md, .design-lock.md,
    AUDIT-*, netlify.toml, .nvmrc, .context/, contentStatus.js, Reveal.jsx
    are now tracked.
12. **Goal/office numbers** are Latin 01-06 via `padStart(2,'0')`
    (GoalCard.jsx:19, OfficeCard.jsx:22), decorative and aria-hidden -
    audit decision 8, kept intact.
13. **Footer social labels** (فيسبوك/إنستغرام) are hardcoded Arabic a11y
    chrome (F6, accepted) - not initiative content.
14. **Stray logs**: `dev-server.log`/`preview.log` were gitignored root
    artifacts; removed 2026-08-13 (an active dev server recreates
    `dev-server.log`, still gitignored).
15. **main.jsx had no doc header** - added in this pass.

---

## 14. Unknowns - نقاط غير مؤكدة

**ملخص:** أشياء لم يُكتب منطقها في أي مستند، سُجّلت لصانع القرار.

1. Why Navbar uses `max-w-6xl` instead of the shared `container-page`
   utility (functionally identical).
2. RESOLVED 2026-08-13: the owner reviewed the hero gallery (variants
   A-K); J5 (Corner blocks) is applied to production `Hero.jsx`, trimmed
   per owner (top-start primary block and the emphasis line removed). The
   gallery files were deleted pre-ship; section 17 records the outcome.
3. Official English name: working transliteration "Omdurman Taqra" is NOT
   CONFIRMED; "Omdurman Reads" is not official identity.
4. Production domain: TBD. Blocks canonical, `og:url`, sitemap, and HSTS
   `preload`.
5. Local Node version vs `engines >=20` (recorded at each verification
   run).
6. Whether `dev-server.log`/`preview.log` are intentional artifacts.
7. Rationale for some design-era details (exact `clamp()` ranges, the 4px
   scroll threshold) is not written down; only the audit era knows them.

---

## 15. Quality gate and verification - بوابة الجودة والتحقق

**ملخص:** قبل الشحن: `npm run lint` + `npm run build` نظيفان، فحص
مضاد-التكلف، RTL يدوي على 375/768/1024/1440، وWCAG AA، واحترام
reduced-motion. النتيجة المرجوة >= 96/120.

1. `npm run lint` - ESLint flat config, must be clean.
2. `npm run build` - Vite production build to `dist/`, must succeed.
3. Anti-slop check (Muaz-v3): buzzwords, em-dashes, hardcoded Arabic sweep,
   no invented facts/leaders/socials.
4. Manual RTL spot check at ~375 / 768 / 1024 / 1440 (header, cards, chips,
   menu, reveal motion).
5. WCAG AA spot checks: contrast from the lock palette, focus-visible,
   keyboard path incl. mobile menu + skip link, reduced-motion toggle.
6. No behavior-change proof: any documentation pass must show zero existing
   code lines modified (see the verification method used for this guide).

Automated checks that currently pass (verified 2026-08-13): one `h1`
(Hero.jsx:49), `h2` per section, heading order intact, skip link first
focusable (App.jsx:35-40), no `contentStatus` import in components, no
`og:url`/canonical/sitemap, no em-dashes in src/docs, no
`dangerouslySetInnerHTML`/`eval`, `rel=noopener noreferrer` on external
links.

---

## 16. Deployment - النشر

**ملخص:** Netlify: البناء `npm run build` والنشر من `dist/`. رؤوس أمنية
في `public/_headers` تُنسخ إلى `dist`. HSTS بدون `preload` حتى يتوفر نطاق
إنتاج.

- `netlify.toml`: `build = "npm run build"`, `publish = "dist"`.
- `.nvmrc`: Node 20 (matches `engines >=20`).
- `public/_headers`: strict CSP (`default-src 'self'`; no inline scripts,
  `style-src 'self' 'unsafe-inline'` for Tailwind-injected styles; no remote
  fonts/images), `nosniff`, `X-Frame-Options: DENY`, referrer policy,
  permissions policy, HSTS `max-age=31536000; includeSubDomains` (no
  `preload` until a production domain exists), and
  `Cache-Control: public, max-age=31536000, immutable` for `/assets/*`
  (hashed filenames).
- The JSON-LD Organization block in `index.html` is inert data (allowed by
  the CSP); no domain/URL is present until the client provides one.
- `dist/` is gitignored; a fresh build is produced by Netlify.

---

## 17. Demo / throwaway zone - المنطقة التجريبية

**STATUS (2026-08-13): DELETED pre-ship, re-opened, then re-deleted.**
The four `*-demo.html` entries and the four `src/*-gallery.jsx` files were
deleted per owner approval; nothing in the build referenced them. Three
further galleries (footer, JoinUs, Future) were created the same day and
then deleted again after the owner decided to keep the current designs
(footer kept as refined; JoinUs spacing tightened). This section is
retained as a historical record of the layout decisions (winner noted in
each block).

**ملخص (historical):** كانت ملفات مخصصة لاستعراض بدائل التصميم، تعمل
على الخادم المطور فقط ولا تُبنى في `dist/`.

- `hero-demo.html`: dev-only HTML entry (`noindex`), loads
  `src/hero-gallery.jsx`.
- `src/hero-gallery.jsx` (637 lines): renders 15 hero layout variants
  (A centered, B split, C editorial masthead, D book-jacket, E feature
  card, F floating tiles, G bottom cards, H feature spotlight, I steps
  journey, J1-J5 two-tone family, K bento) from the SAME data sources as
  the production hero (initiative.json, Icon, JoinButton). Nothing is
  invented; extra copy is pulled from existing data.
- Status: the owner selected **J5 - Corner blocks**; it is now the
  production `Hero.jsx` (2026-08-13), later trimmed per owner request:
  the top-start primary block and the emphasis line were removed, leaving
  the bottom-end accent block. The remaining variants stay here for
  reference until the demo zone is deleted pre-ship.
- `about-demo.html`: dev-only HTML entry (`noindex`), loads
  `src/about-gallery.jsx`.
- `src/about-gallery.jsx`: renders About layout variants (01-10 plus the
  02A-H deep-teal family) from the SAME data as the production About
  (initiative.json `about.title`, `about.paragraphs`, `about.emphasis`;
  tagline/descriptor/icons). Round 1 (18 variants A-R) was rejected by the
  owner as too samey with weak hierarchy; round 2 (2026-08-13) is rebuilt
  statement-led and structurally distinct (statement, teal panel, bookshelf
  rail, open-book spread, reading circle, watermark, white-on-teal split,
  corner blocks, numbered chapters, community banner). Nothing is invented.
  Status: owner selected **02 - Deep-teal panel** (2026-08-13); it is now
  the production `About.jsx`, restyled for the global navy redesign
  (bg-panel deep blue + white ring + shadow). The rest stay for reference
  until the demo zone is deleted pre-ship.
- `vision-demo.html`: dev-only HTML entry (`noindex`), loads
  `src/vision-gallery.jsx`.
- `src/vision-gallery.jsx`: renders 17 Vision layout variants from the SAME
  data as the production Vision (initiative.json `vision.*` and `mission.*`).
  Rounds 1-2 (About-echo panels, then card/band/column mixes) were rejected
  by the owner; round 3 (2026-08-13) breaks the shape language entirely:
  Sunrise, Rising curve, The whole, Horizon, Window (arched teal window +
  room band). Round 4 (2026-08-13) adds 11 more sculptural compositions
  (20-30): Bullseye, Fountain, Hourglass, Kite, Beacon, Constellation,
  Stepping stones, Lantern, Ladder, Compass, Tree. Round 5 (2026-08-13):
  owner asked for a quiet modern direction; 31 - Quiet added (two restrained
  editorial columns on muted-surface, ink headings, bold leads, muted
  support; no cards, no blocks, no teal fields). The accent hairline
  kickers were removed per owner request (2026-08-13). Data
  note: vision/mission have NO `emphasis`; `paragraphs[0]` is the lead,
  `paragraphs[1]` the support. The pair is always kept together. Nothing is
  invented.   Status: 31 - Quiet selected (2026-08-13) and applied to
  `Vision.jsx`, replacing 05 Window. Apply future picks to `Vision.jsx` and
  mark `SELECTED` in the gallery header here.
- `goals-demo.html`: dev-only HTML entry (`noindex`), loads
  `src/goals-gallery.jsx`.
- `src/goals-gallery.jsx`: renders 8 quiet-modern Goals layout variants
  (01-08) from the SAME data as the production Goals (goals.json `title`
  + `items[]`; numbering from the list index, never the data). Round 1
  (2026-08-13) follows the direction the owner chose for Vision (31 -
  Quiet): hairline index rows, ledger cells with accent top rules,
  outlined number circles, ghost magazine figures, rule-led cells, quiet
  cards (hairline border, no shadow), title/number split rows, tinted
  numeral chips. One h2 (goals.title) per variant, h3 per goal title,
  Latin 01-06 marker aria-hidden (mirrors GoalCard). Nothing is invented.
  Status: 06 - Quiet cards selected (2026-08-13), applied to `Goals.jsx` +
  `GoalCard.jsx` and repolished (numbers removed, padding tightened to
  p-5 / md:p-6, title-to-description mt-2, grid gap-4 / md:gap-5, content
  centered vertically + horizontally, three cards per row, equal-height
  cards, hover: -translate-y-1 + accent border + soft shadow in 300ms
  ease-out). Final polish: shared `SectionHeading` (accent rule removed
  across all sections per owner request - SectionHeading now renders the
  h2 only), provisional
  `goals.json` intro line, grid mt-10 (WhatWeDo rhythm), max-w-6xl. Apply
  future picks to
  `Goals.jsx`/`GoalCard.jsx` and mark `SELECTED` in the gallery header here.
- `offices-demo.html`: dev-only HTML entry (`noindex`), loads
  `src/offices-gallery.jsx`.
- `src/offices-gallery.jsx`: renders 18 Offices layout variants (01-18)
  from the SAME data as the production Offices (offices.json `title`,
  `intro`, `closing`, `items[]`). Direction (2026-08-13, after the owner
  removed the card numbers): 01 Quiet cards, 02 Registry, 03 Leadership,
  04 Icon-led, 05 Tinted (the then-current card, numbers removed),
  06 Three-column, 07 Org chart (executive office leads, branches below),
  08 Editorial, 09 Accordion, 10 People, 11 Staircase, 12 Corner-mark,
  13 Oversize, 14 Feature+list, 15 Snap scroll, 16 Alcoves,
  17 Roster table, 18 Role chips. One h2 (offices.title) per variant, h3
  per office name. Offices whose leaders are unconfirmed render name-only
  -  nothing is invented. A fixed top bar jumps between frames; each frame
  is a min-h-dvh strip with a corner label.
  Status: the owner selected **07 - Org chart** (2026-08-13); it is now the
  production `Offices.jsx` + `OfficeCard.jsx`. The lead node is the first
  data item (المكتب التنفيذي); a pure-CSS spine (two hairline drops + a
  horizontal rail) connects it to a two-column grid of branch cards, the
  last branch spanning both columns. Cards are hairline (border-border-
  soft, bg-card, no shadow at rest), centered, numbers removed; the lead
  card keeps its leader list dense (no hairline), branches separate
  leaders with a hairline rule.
- Pre-ship action DONE (2026-08-13): deleted `hero-demo.html`,
  `src/hero-gallery.jsx`, `about-demo.html`, `src/about-gallery.jsx`,
  `vision-demo.html`, `src/vision-gallery.jsx`, `goals-demo.html`,
  `src/goals-gallery.jsx` (nothing else referenced them). The offices
  gallery (`offices-demo.html` + `src/offices-gallery.jsx`) was deleted
  pre-ship the same day after the owner picked 07.
- Anti-slop state: the About, Vision, and Goals galleries are CLEAN (3-col
  layouts avoided / switched to equal flex or 2-col grids); the hero
  gallery intentionally triggers `EQUAL_3_COL` (2 hits) because some hero
  variants ARE 3-column grids by design. Documented exception, dev-only
  reference, deleted pre-ship. Production code stays CLEAN apart from the
  signed-off header `GLASS_BLUR` exception.
- `footer-demo.html` + `src/footer-gallery.jsx` + `vite.footer-demo.config.mjs`
  (DELETED 2026-08-13): 10 footer variants (01-10) from the same data as
  production. **06 - Compact bottom bar SELECTED** and applied to
  `src/components/Footer.jsx` with the legal links row (سياسة الخصوصية /
  الشروط والأحكام العامة / الملكية الفكرية / المسؤولية القانونية) pointing
  at the placeholder legal pages (`src/data/legal.json` +
  `src/components/LegalPage.jsx`, routed in App.jsx). Owner-refined: the
  logo and quick-navigation links were removed, leaving the copyright line
  + legal links row. The demo files were then deleted.
- `joinus-demo.html` + `src/joinus-gallery.jsx` (DELETED 2026-08-13): 8
  variants (01-08) of the join section "مكانك معانا" from the same data as
  production. No variant selected: the owner chose to keep the current
  design, so no production change beyond the spacing tightening below.
  The demo files were deleted.
- `future-demo.html` + `src/future-gallery.jsx` (DELETED 2026-08-13): 8
  variants (01-08) of the forward section "إلى أين نتجه؟" from the same
  data as production. No variant selected: the owner chose to keep the
  current design. The demo files were deleted.

---

## 18. Content status ledger - سجل حالة المحتوى

**ملخص:** 17 بنداً في انتظار العميل، تطابق `contentStatus.js` وقائمة
README. الاستبدال دائماً في ملف بيانات/إعداد واحد دون تعديل المكونات.

| # | Item | Status | Replace at |
|---|---|---|---|
| 1 | WhatsApp community link | CLIENT_REQUIRED | `site.js` `whatsappCommunityUrl` |
| 2 | Official logo SVG | CLIENT_REQUIRED | `src/assets/logo/` + `brandAssets.logo` |
| 3 | Facebook URL | CLIENT_REQUIRED | `siteConfig.social.facebook` |
| 4 | Instagram URL | CLIENT_REQUIRED | `siteConfig.social.instagram` |
| 5 | Origin/founding story | CLIENT_REQUIRED | `initiative.json.about` |
| 6 | Vision wording | PROVISIONAL | `initiative.json.vision` |
| 7 | Mission wording | PROVISIONAL | `initiative.json.mission` |
| 8 | Goals wording | PROVISIONAL | `src/data/goals.json` |
| 9 | Activity-areas (whatWeDo) wording | PROVISIONAL | `initiative.json.whatWeDo` |
| 10 | Slogan/tagline | PROVISIONAL (never official) | `initiative.json.tagline` |
| 11 | Per-office detail copy (`details[]`) | Official for finance + tech-design; PROVISIONAL/empty elsewhere | `offices.json.items[].details` (structured blocks; verbatim) |
| 12 | Verified achievements | NONE_PROVIDED | no section exists (none allowed until data) |
| 13 | Site domain | CLIENT_REQUIRED / TBD | head metadata later |
| 14 | English name | NOT CONFIRMED | docs + config later |
| 15 | Contact email | CLIENT_REQUIRED | `siteConfig.contact.email` |
| 16 | Contact phone | CLIENT_REQUIRED | `siteConfig.contact.phone` |
| 17 | Legal-page copy (privacy / terms / IP / liability) | PROVISIONAL | `src/data/legal.json` (official text replaces the placeholder wording) |

Verified leadership (do not change without client word): tech-design office
آسيا عبد الباقي (رئيس المكتب) + معاذ الدليل (نائب رئيس المكتب); finance
office فاطمة سيف (المدير). Office display name: مكتب التصميم والتقنية
(renamed from المكتب التقني والتصميم per official copy 2026-08-13). مظفر
متوكل is NOT the current head.

---

## Appendix - Files changed by the 2026-08-13 documentation passes

This guide plus comment-only additions to source files (no logic changes):
`src/main.jsx`, `src/App.jsx`, `src/fonts.js`, `src/index.css`,
`src/config/site.js`, and the components under `src/components/`. Data
JSON files are untouched (JSON has no comments). The dev-only demo zone
(section 17) was deleted pre-ship.
Verification: lint + build clean, and a per-file diff against a pre-pass
snapshot showing zero removed lines (no existing line altered).
