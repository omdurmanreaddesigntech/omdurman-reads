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
  library, no tests. State is local `useState`/`useEffect` in Navbar,
  Reveal, BackToTop, and WhatWeDo, plus the `useTheme` hook (theme
  persistence) and the class-based ErrorBoundary.
- Routing: `/` (landing), `/offices/:officeId` (detail), legal page paths
  (`/privacy`, `/terms`, `/ip`, `/legal` from `legal.json`), `*`
  (not-found); Netlify rewrites known routes with 200 and everything else
  with a real 404.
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
                 Navbar           (stateful: isScrolled, isMenuOpen, activeId;
                                   IO sentinel + IO scroll-spy, no scroll listener)
                 Hero             (single h1; 3 area chips; mobile-only JoinButton)
                 7x <Reveal>      (IntersectionObserver fade+lift)
                     About, Vision, Goals, WhatWeDo, Offices, Future, JoinUs
            - "/offices/:officeId"  OfficeDetail (lazy; reads offices.json by id)
            - legal paths (from legal.json)  LegalPage (lazy)
            - "*"                   NotFound
            Footer               (minimal: copyright + legal links)
            BackToTop            (IO sentinel, 600px root margin)
            PageErrorBoundary    (keyed ErrorBoundary around the routed area)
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
   target or back to the top. Office detail + legal pages are lazy-loaded
   (`React.lazy` in App.jsx) so the landing bundle excludes them. Netlify
   rewrites known routes (`/offices/*`, legal paths) with 200 and unknown
   paths with a real 404.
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
| `netlify.toml` | Build `npm run build`, publish `dist`; `[[redirects]]`: known client routes (`/offices/*`, legal paths) -> `index.html` 200; catch-all `/* -> /index.html` `status = 404` renders the client NotFound for unknown paths |
| `.nvmrc` | Node 20 |
| `public/_headers` | CSP (pins the theme boot script's sha256), security headers, immutable `/assets/*` cache, no-cache for the SPA shell |
| `public/favicon.svg` | Branded navy book favicon |
| `public/404.html` | JS-free static fallback for rewrites Netlify cannot apply |
| `public/og-image.png` | Social share preview (meta in `index.html`) |
| `public/robots.txt` | Minimal allow-all; sitemap deferred until the domain exists |
| `deploy/` | `web.config.example` (IIS SPA rewrite + headers); never shipped to Netlify |
| `design-system/omdurman-reads/` | Design tokens (`tokens.json`, `tokens.light.json`) + `MASTER.md`, source for the quality gate |
| `README.md` | Project voice, content update guide, client handoff checklist |
| `AGENTS.md` | Agent + contributor rules (this guide's source of truth) |
| `.design-lock.md` | LOCKED design system: colors, type, motion, layout rules |
| `AUDIT-PLAN.md` / `AUDIT-REPORT.md` | Muaz-v3 audit record (decisions, findings, evidence) |
| `.context/PROJECT_BRIEF.md` | One-paragraph brief (L1 public) |
| `.context/DECISIONS.md` / `PROGRESS.md` | Owner decisions + ongoing work log (internal) |
| `CODEBASE_GUIDE.md` | This document |

### src

| Path | Role |
|---|---|
| `src/main.jsx` | Entry: fonts, CSS, mount `<App/>` in StrictMode inside `<BrowserRouter>` |
| `src/fonts.js` | Injects preload links for the two hero-critical woff2 weights |
| `src/index.css` | Design tokens + Tailwind layers + reveal/stagger motion + the themed (paper-white) override block + view-transition styles |
| `src/App.jsx` | Routing root: shared shell + `<Routes>` (`/` landing, `/offices/:officeId`, legal pages from `legal.json`, `*`); `ScrollManager`; skip link |
| `src/config/site.js` | `siteConfig`, `brandAssets`, `isWhatsappAvailable()` |
| `src/data/initiative.json` | name, descriptor, copyright, tagline, navigation, hero, about, vision, mission, whatWeDo, future, join |
| `src/data/goals.json` | Goals section: `{ title, items[] }` |
| `src/data/offices.json` | Offices section + detail pages: `{ title, intro[], closing, readMoreLabel, detailLabels, items[] }`; each item has `id` (detail slug), `name`, `description`, `icon`, `details[]`, `leaders[]` |
| `src/data/legal.json` | Legal/footer pages: `{ title, backLabel, pages[] }`; each page has `id`, `path` (route slug), `label`, `description`, `intro`, `sections[]` (heading + paragraphs[]). Provisional copy (see section 18) |
| `src/data/contentStatus.js` | Dev-only content manifest (never imported; see section 18) |
| `src/components/Navbar.jsx` | Fixed header, scrolled glass state, mobile menu, theme toggle (desktop beside CTA / mobile beside hamburger) |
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
| `src/components/BrandLogo.jsx` | Official logo image (asset from site.js, WebP + JPEG via `<picture>`); theme-invariant white chip (`bg-logo-chip`, `ring-logo-ring`) |
| `src/components/ThemeToggle.jsx` | Night/day switch (navy ⇄ paper-white): morphing sun/moon, hover/focus label chip, `aria-pressed` |
| `src/hooks/useTheme.js` | Theme state + persistence (`omdurman-reads-theme`), `data-theme` on `<html>`, `meta#theme-color` sync, View-Transition page-turn |
| `src/components/icons.jsx` | 7 inline SVG icons keyed by string (book, library, conversation, hands, pen, code, arrow-up) |
| `src/components/BackToTop.jsx` | Fixed "return to top" button; IO sentinel + 600px root margin, no scroll listener |
| `src/components/NotFound.jsx` | 404 page (App.jsx `*` route): sets title/meta, reads `initiative.notFound` |
| `src/components/ErrorBoundary.jsx` | Class-based top-level boundary around the routed page area (pathname-keyed in App.jsx) |
| `src/assets/logo/` | Official logo: `Logo.jpeg` (source, 3:2) + `Logo.webp` (~40% smaller, `<picture>` fallback) |
| `src/assets/images/` | Placeholder dir (.gitkeep); official photos go here later |

---

## 4. Component relationships - علاقات المكونات

**ملخص:** الشجرة أب: `App` يركّب الأقسام، والأقسام تستدعي عناصر مشتركة
(`SectionHeading`, `Reveal`, `JoinButton`, `BrandLogo`, `Icon`). لا تمرير
خصائص بين الأقسام؛ كل قسم يستورد شريحة بياناته بنفسه.

### Import graph (production files)

```
App.jsx
  -> ScrollManager (useLocation) - scroll-to-hash / scroll-to-top
  -> Routes: LandingPage, OfficeDetail (lazy), LegalPage (lazy), NotFound
  -> Navbar -> BrandLogo, JoinButton, ThemeToggle, initiative.json, react-router (Link/useLocation)
        ThemeToggle -> useTheme (localStorage, data-theme, meta#theme-color, View Transition)
  -> Hero -> Icon, JoinButton, initiative.json
  -> Reveal (x7) wrapping: About, Vision, Goals, WhatWeDo, Offices, Future, JoinUs
     About      -> SectionHeading, initiative.json
     Vision     -> SectionHeading, initiative.json
     Goals      -> SectionHeading, GoalCard, goals.json
       GoalCard -> (props only: goal)
     WhatWeDo   -> SectionHeading, WhatWeDoCard, initiative.json
       WhatWeDoCard -> Icon
     Offices    -> SectionHeading, OfficeCard, offices.json
       OfficeCard -> react-router (Link); office id prop for the detail route
     OfficeDetail (lazy) -> react-router (Link/useParams), offices.json, initiative.json
     LegalPage  (lazy) -> react-router (Link), legal.json, initiative.json
     Future     -> SectionHeading, initiative.json
     JoinUs     -> SectionHeading, JoinButton, initiative.json
  -> Footer -> initiative.json, legal.json, react-router (Link)
  -> BackToTop -> Icon (arrow-up)
  -> ErrorBoundary (class) -> react-router (Link); keyed by pathname
       JoinButton -> site.js (isWhatsappAvailable, siteConfig)
       BrandLogo -> site.js (brandAssets), initiative.json
```

### Who reads which data

| Component | Data source | Keys used |
|---|---|---|
| Navbar | initiative.json | `navigation[]` |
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
| BrandLogo | site.js + initiative.json | `brandAssets.logo`, `brandAssets.logoWebp`, `name` |

### Shared components and their callers

| Component | Called by | Job |
|---|---|---|
| `Reveal` | App (x7) | scroll fade+lift, never hides permanently |
| `SectionHeading` | Vision, Goals, WhatWeDo, Offices, Future, JoinUs | consistent h2 (accent rule removed per owner request) |
| `JoinButton` | Hero (every breakpoint), JoinUs, Navbar (mobile menu join item) | placeholder vs real WhatsApp link |
| `BrandLogo` | Navbar | logo or typographic fallback |
| `Icon` | Hero, WhatWeDoCard, BackToTop | inline SVG by key, book fallback |

Note: `Icon` is not used by Navbar, Offices (section), the office detail
pages (OfficeDetail/LegalPage define a local `ChevronIcon`), or the goal
cards; the 6 `whatWeDo.items[].icon` keys map 1:1 to the `icons` map keys,
and `arrow-up` is the BackToTop UI icon in the same map.

---

## 5. Caller and callee map - خريطة الاستدعاء

**ملخص:** لا توجد وظائف تطبيقية كبيرة؛ الموقع ثابت. الوظائف الوحيدة
القابلة للاستدعاء: `isWhatsappAvailable()` يستدعيها `JoinButton` فقط،
وخطافات React (useState/useEffect/useCallback/useRef) في `Navbar` و`Reveal`.

Application-level functions (there are very few; the site is mostly static):

| Function | Defined in | Called by | Purpose |
|---|---|---|---|
| `isWhatsappAvailable()` | `src/config/site.js:84` | `JoinButton.jsx:30` | true only when a real WhatsApp URL is configured |
| `closeMenu()` | `Navbar.jsx:110` | Navbar Escape handler, mobile links, toggle | closes panel + returns focus to toggle |
| `toggleTheme()` | `src/hooks/useTheme.js:63` | `ThemeToggle.jsx` | flips `data-theme` on `<html>` via View Transition when available |

React lifecycle hooks by component:

- `Navbar`: `useState` (`isMenuOpen`, `isScrolled`, `activeId`), `useRef`
  (`toggleRef`, `headerRef`, `scrolledSentinelRef`), `useCallback`
  (`closeMenu`), `useEffect` (IO sentinel for the frosted-glass flip, IO
  scroll-spy on `/` only, Escape listener, outside `pointerdown`
  listener). No `scroll`/`resize` listeners - both effects use
  IntersectionObserver. Uses `useLocation` to gate the scroll-spy on `/`.
- `Reveal`: `useRef` (node), `useState` (`visible`), `useEffect`
  (IntersectionObserver; `observer.disconnect()` after first reveal and on
  unmount).
- `BackToTop`: `useRef` (sentinel), `useState` (`isVisible`), `useEffect`
  (IO with `600px 0 0 0` root margin - flips past 600px of scroll, no
  scroll listener).
- `WhatWeDo`: `useState` (`pinnedId`), `useEffect` (touch-only pin
  pointerdown handler).
- `useTheme`: custom hook - `useState` (theme), `useEffect` (persist to
  `localStorage`, sync `data-theme` + `meta#theme-color`), View-Transition
  flip.
- `ErrorBoundary`: class component (no hooks); `getDerivedStateFromError`,
  `componentDidCatch` (sets error title), `componentDidMount` (restores the
  title after recovery).
- `OfficeDetail`: `useParams` (office id), `useEffect` (sets per-office
  `document.title` + meta description, restores the site title on unmount).
- `NotFound`: `useEffect` (sets 404 title + meta, restores on unmount).
- `ScrollManager` (App.jsx): `useLocation` + `useEffect` - scrolls to the
  hash target after a hash navigation, otherwise back to the top.
- No context, no `useMemo`/`memo`, no `useReducer`; `useTheme` is the only
  custom hook.

Module-scope constants (computed once, static config): `navigation`
(Navbar), `defaultDocumentTitle`/`defaultMetaDescription` (OfficeDetail,
NotFound), `defaultDocumentTitle`/`errorTitle` (ErrorBoundary),
`quickLinkIds` (NotFound), `icons` map (icons.jsx), `THEME_KEY` + light/dark
meta colors (useTheme), `heroAreas` slice is computed per-render inside
`Hero`, `blocks` (Vision).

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
toggle. A scroll-spy paints the in-view section's item in the primary color
with `aria-current` on both the desktop and mobile lists - implemented with
an IntersectionObserver over a thin band at 40% of the viewport
(`rootMargin: '-40% 0px -59% 0px'`), re-deriving the active id from live
geometry on change (no `scroll` listener; see Navbar.jsx).

### 6.3 Scroll-solidified navbar
The frosted-glass flip uses an IntersectionObserver on a zero-size sentinel
at the document top (`rootMargin: '4px 0px 0px 0px'`); the header is
transparent over the hero and flips to `isScrolled` (strong frosted glass:
`bg-background/60` + `backdrop-blur-xl` + `backdrop-saturate-150` + hairline
+ shadow) once the page scrolls past 4px. No `scroll`/`resize` listeners
anywhere (anti-slop). Sections reserve offset via `scroll-margin-top` in
`index.css` base layer so anchored jumps clear the fixed header.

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
Consumers: Hero (every breakpoint; the `lg:hidden` mobile-only gating was
reversed 2026-08-28), JoinUs, and the Navbar mobile menu join item (a
primary `btn-primary` full-width button; Navbar passes `closeMenu` as
`onClick` so the panel closes when the WhatsApp link opens). The Navbar
desktop CTA was removed 2026-08-15 and the desktop bar holds only the
theme toggle; the desktop join path is the hero button (direct WhatsApp),
with the nav "انضم إلينا" item scrolling to the #join section.

### 6.6 Footer (minimal)
The footer is a quiet, minimal ending: the copyright line from
`initiative.copyright` and a legal-links row from `legal.json` (`/privacy`,
`/terms`, `/ip`, `/legal`). The social/contact chips pipeline and the
BrandLogo + quick-navigation links were REMOVED per owner request
(2026-08-13), so `Footer.jsx` reads no `site.js` config at all and
`siteConfig.social` / `siteConfig.contact` currently have NO consumer
(see section 8). Legal links point at their real routes, which Netlify's
200-rules rewrite to `index.html`.

### 6.7 Anchor navigation
`navigation[]` ids match section ids (`about`, `vision`, `goals`,
`what-we-do`, `offices`, `future`, `join`) plus `top`. Navbar renders these
as Router `<Link to="/#<id>">`, so a click works from any route: on the
landing page it scrolls to the section; from a detail page it first
navigates home, then `ScrollManager` (App.jsx) scrolls to the target
element. The Hero secondary CTA no longer exists (removed with the J5 trim);
NotFound renders its own quick links to `/#offices` and `/#join`.
`scroll-behavior: smooth` is set on `html` in the base layer and disabled
under reduced motion. The skip link jumps to `#main`.

### 6.8 Office detail page (routing)
The office card's "اقرأ المزيد" is a `<Link to="/offices/<office.id>">`.
`App.jsx` routes `/offices/:officeId` to `OfficeDetail` (lazy), which finds
the office in `offices.json` by `:officeId`. Found: it renders the office
name, description, optional `details[]`, confirmed `leaders[]`, and prev/next
links built from the data order; a `useEffect` sets `document.title` and the
meta description to the office. Not found (unknown id): the page stays on
the URL and renders the `detailLabels` not-found state with a link back to
`/#offices`  -  it never invents an office. `ScrollManager` scrolls to the
top on entry; the Navbar scroll-spy runs only on `/`. On Netlify known
routes (`/offices/*`, legal paths) rewrite to `index.html` with 200; unknown
paths get a real 404 that renders the client NotFound.

### 6.9 Theme toggle (navy ⇄ paper-white)

`useTheme` (src/hooks/useTheme.js) reads `localStorage['omdurman-reads-
theme']` (default navy) and mirrors it onto `<html data-theme="...">`,
which the unlayered CSS override in `src/index.css` reads. The pre-paint
boot script in `index.html` sets the same attribute (and `meta#theme-color`)
before first paint so returning light-theme visitors never see a navy
flash - its `sha256` is pinned in the CSP in `public/_headers` (KEEP BOTH IN
SYNC). `toggleTheme()` flips via `document.startViewTransition` when the
API exists and `prefers-reduced-motion: reduce` is off, else instantly;
`html.theme-transitioning` (added for the animation) makes the fixed body
vignette scroll so it cannot glitch inside the transition snapshot. The
theme lives on `<html>`, so it persists across every route and deep link.

**Revert contract (remove the whole feature in ~2 min):** delete
`src/hooks/useTheme.js` + `src/components/ThemeToggle.jsx`; remove the
`ThemeToggle` import/usage in `Navbar.jsx`; drop the two `--color-logo-*`
tokens and the `html[data-theme="light"]` / view-transition /
`theme-transitioning` blocks in `src/index.css` (keep `color-scheme: dark`
on `html`); restore `BrandLogo` to `bg-primary ring-white/20`; remove the
boot script + `id="theme-color"` from `index.html`; drop the `sha256` from
`public/_headers`. The navy default is unchanged and the prior design is
committed in git (`c3e4d2e`), so this is fully reversible.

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
  "hero": { "headline", "description", "ctaLabel" },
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

### 7.2 `src/data/goals.json` (36 lines)

```jsonc
{
  "title": "أهدافنا",
  "items": [{ "id", "title", "description" }]  // 6 items
}
```

### 7.3 `src/data/offices.json` (427 lines)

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
    "details": [                 // detail-page blocks; official copy for all 10 offices
      { "type": "paragraph", "text": "..." },
      { "type": "heading", "text": "..." },       // vision / mission / goals / tasks
      { "type": "list", "ordered": true, "items": ["..."] }  // `ordered` omitted = <ul>
    ],                           // empty [] for offices whose copy is not yet supplied
    "leaders": [{ "name", "role" }]   // empty [] = unconfirmed, renders name-only
  }]                                // 10 offices
}
```

Rules: `leaders` must be an array (may be empty). Office ids: executive,
finance, membership, social, tech-design, media, libraries, social-media,
projects, activities. Verified leadership: tech-design (آسيا عبد الباقي / رئيس
المكتب، معاذ الدليل / نائب رئيس المكتب) and finance (فاطمة سيف / المدير).
مظفر متوكل is NOT the current head and must not be added. Display name of
the tech-design office is **مكتب التصميم والتقنية** (renamed per official
copy 2026-08-13). Blocks: document numbering ("1.") is stripped at data
entry and the list markup provides it; paragraph text is rendered verbatim
(`whitespace-pre-line`, so embedded line breaks survive). Never paraphrase
or restructure the official copy in `details[]`.

### 7.4 `src/data/contentStatus.js`
Dev-only manifest, one entry per content item with a status
(`CLIENT_REQUIRED` / `PROVISIONAL` / `NONE_PROVIDED` / `PROVIDED`).
**Never imported** by any component, so it never reaches the bundle.
README handoff checklist mirrors it (18 items). Full ledger in section 18.

---

## 8. Config contract - عقد الإعدادات

**ملخص:** `src/config/site.js` هو الباب الوحيد للروابط والهوية القابلة
للتبديل. لا تُخترع أبداً أرقام/روابط/بريد. الاستبدال = سطر واحد.

| Key | Type | Default | Consumer |
|---|---|---|---|
| `siteConfig.whatsappCommunityUrl` | string | `'https://chat.whatsapp.com/Fbum5u08RHIBwvb3HvIFYK'` | JoinButton (live external link; bare canonical invite URL, share-sheet params stripped 2026-08-28) |
| `siteConfig.social.facebook` | string | `''` | NO consumer since the footer chips were removed (2026-08-13) - unused until a consumer exists |
| `siteConfig.social.instagram` | string | `''` | same as above - unused |
| `siteConfig.contact.email` | string | `''` | same as above - unused |
| `siteConfig.contact.phone` | string | `''` | same as above - unused |
| `brandAssets.logo` / `brandAssets.logoWebp` | string | imported assets | BrandLogo (`<picture>` webp + jpeg) |

`isWhatsappAvailable()` returns true only for a non-empty trimmed URL that
is not the sentinel `REPLACE_WITH_OFFICIAL_WHATSAPP_LINK`. Consumed by
`JoinButton` only.

Actual config consumers: `JoinButton` (siteConfig + isWhatsappAvailable),
`BrandLogo` (brandAssets). The old `Footer (siteConfig)` consumer is GONE:
since the footer chips were removed (2026-08-13), `Footer.jsx` imports no
config, and `siteConfig.social` / `siteConfig.contact` have no reader until
a new consumer renders them (the keys are kept as the placeholders the
client will fill). `Navbar`, `Footer`, and `JoinUs` do NOT import site.js
directly.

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
غامق عند الأطراف)، خط Cairo (مستضاف ذاتياً، حلّ محل IBM Plex Sans Arabic
في 2026-08-15 بسبب خلل في تشكيل الياء)، حركة 200ms +
كشف 600ms، وكل ذلك مقفل في `.design-lock.md`.

- Palette (global navy redesign 2026-08-13): background `#02102E`,
  foreground `#FFFFFF`, primary `#FFFFFF` (links/active/icons/focus),
  primary-hover `#DCE8FF`, accent `#FFFFFF` (decorative tints), heading
  `#C4D5F5` (card h3 titles), muted-ink `#C9D4E8`, muted-surface `#0C3368`,
  card `#0F3D7E`, panel `#0B357C`, panel-deep `#0B357C` +
  on-panel-deep `#FFFFFF`, logo-chip `#FFFFFF` / logo-ring
  `rgb(255 255 255 / 0.2)` (theme-invariant white logo chip), border-soft
  `rgb(255 255 255 / 0.14)`, ring `#FFFFFF`. CTAs are white pills with
  deep-navy text. All pairs verified AA (≥4.5), most AAA.
- Type: Cairo, weights 700 (display/labels), 500 (nav),
  400 (body). Fluid `clamp()` scale, base 375px, no breakpoints for type.
  Hero `clamp(2rem,8vw,3.5rem)`, lead `clamp(1.125rem,2.5vw,1.25rem)`.
- Layout: mobile-first 375px, `py-section` = `clamp(3rem,10vw,6rem)`,
  `section-dvh` = `min-height: 100dvh`, `container-page` = `max-width: 72rem`.
- Motion: 200ms transitions; reveal 600ms premium ease; stagger 50-250ms;
  all disabled/neutralized under `prefers-reduced-motion`.
- Navbar: transparent -> strong frosted glass (`bg/60` + `backdrop-blur-xl`
  + `backdrop-saturate-150`) on scroll, more opaque (`bg/85`, menu panel
  `bg/90`, both blurred) while the menu is open. Glass is allowed here ONLY.
- Theme toggle (owner-approved 2026-08-14): navy (الليل, default) ⇄
  paper-white (النهار). The light theme is a pure CSS-variable override in
  an UNLAYERED `html[data-theme="light"]` block in `src/index.css` (unlayered
  beats Tailwind's layered `@theme` regardless of specificity), so every
  color-bearing rule (vignette, `.btn-primary`, `::selection`, navbar glass,
  footer) swaps with zero component changes. Brand navy is kept as
  the accent: CTAs become navy pills with paper-white text, ink is deep
  navy, `muted-ink` stays AA on paper and on the light bands. See the
  palette table in `.design-lock.md`. The flip animates via the View
  Transition API (old fades, new lifts in ~350ms) when supported and motion
  is allowed; otherwise it is instant.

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
Edit `src/data/goals.json` items (6). Cards render title + description only
(numbers were removed per owner request 2026-08-13). Do not change wording
to anything the client has not approved (PROVISIONAL).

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
the `/offices/<id>` page (OfficeDetail). Official client copy exists for
all 10 offices (verbatim, never paraphrase). Empty `[]` renders the
description-only page - never invent it. To reorder offices or change a
detail-page slug, edit the `items[]` order /
`id` values - `OfficeDetail`'s prev/next navigation and `OfficeCard`'s link
derive from them automatically.

### Wire up WhatsApp / socials / contact
Edit `src/config/site.js`. Set `whatsappCommunityUrl` and the JoinButton
CTA becomes a live link everywhere with zero component changes. Social /
contact values (`siteConfig.social`, `siteConfig.contact`) currently have
NO consumer - the footer chips were removed (2026-08-13) - so filling them
does nothing until a consumer is added; keep them as the placeholder keys
for the client. Never invent values; leave empty until official.

### Replace the logo
The official JPEG is already wired: `src/assets/logo/Logo.jpeg` +
`Logo.webp` are imported in `src/config/site.js` (`brandAssets.logo` /
`brandAssets.logoWebp`). To replace it, swap both files (or the imports)
in `src/assets/logo/`. `BrandLogo` serves WebP via `<picture>` with the
JPEG as fallback and frames the image in a white chip. Prefer a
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
   Goals, WhatWeDo, Offices, Future, JoinUs, Footer, JoinButton, BackToTop,
   NotFound, ErrorBoundary, ThemeToggle, SectionHeading, BrandLogo, Icon;
   then the lazy-loaded route pages: OfficeDetail, LegalPage.
9. `src/hooks/useTheme.js` - theme persistence + boot.
10. `src/index.css` - tokens, base, components, motion.
11. `AUDIT-PLAN.md` / `AUDIT-REPORT.md` - history and pending decisions.
12. `src/data/contentStatus.js` + README handoff - what the client still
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
   About.jsx:56, Vision.jsx:54, Offices.jsx:68, Future.jsx:33,
   JoinUs.jsx:36 (also LegalPage.jsx:111 and OfficeDetail.jsx:158/166).
   Two paragraphs sharing a 24-char prefix would collide; current copy is
   unique, so behavior is correct.
4. **`max-w-6xl` vs `container-page`.** Navbar uses `max-w-6xl`
   (Navbar.jsx:193, 280) and so do Offices.jsx:86 and Goals.jsx:46;
   `container-page` is also 72rem. Functionally identical; a stylistic
   inconsistency only.
5. **icons.jsx header** lists WhatWeDoCard + Hero as consumers; BackToTop
   (arrow-up) was added to the same map. Corrected in the comment pass.
6. **SectionHeading header** omitted Vision.jsx:50 as a consumer.
   Corrected in the comment pass.
7. **site.js header** listed Navbar/JoinUs as consumers; neither imports
   it directly (Navbar imports JoinButton, which reads site.js). Actual
   consumers: JoinButton, BrandLogo. The old `Footer (siteConfig)` consumer
   is gone - the footer chips were removed (2026-08-13) and Footer now
   imports no config. Corrected in the comment pass.
8. **`contentStatus.js`** is intentionally unreferenced; AGENTS.md and the
   README handoff mirror it. Do not import it.
9. **JSON cannot carry comments**; schemas live in section 7 of this guide.
10. **Build sizes** (2026-08-28, fresh `npm run build`): JS 295.76 kB
    (gzip 90.85 kB), CSS 44.32 kB (gzip 8.03 kB), HTML 3.66 kB (gzip
    1.43 kB) - under QD targets (200/50 kB gzip). Lazy chunks:
    OfficeDetail 4.57 kB (gzip 1.47 kB), LegalPage 2.18 kB (gzip
    0.87 kB). The unreferenced manifest contributes nothing to the
    bundle. (2026-08-13 baseline: JS 222.22 kB / gzip 68.88 kB, CSS
    36.25 kB / gzip 6.79 kB; the growth reflects the features added
    since: theme toggle + view transition, IO navbar, lazy detail pages,
    official copy for all 10 offices.)
11. **Git state**: 13 commits at the audit baseline; the working tree was
    then consolidated into three commits (dev-only deletions, audit-era
    content pass, docs + infra baseline). AGENTS.md, .design-lock.md,
    AUDIT-*, netlify.toml, .nvmrc, .context/, contentStatus.js, Reveal.jsx
    are now tracked.
12. **Goal/office numbers** were Latin 01-06 via `padStart(2,'0')`.
    RESOLVED 2026-08-13: numbers were removed from GoalCard/OfficeCard per
    owner request (headers document this), so there is no numbering code.
13. **Footer social labels** (فيسبوك/إنستغرام) hardcoded Arabic a11y
    chrome. RESOLVED 2026-08-13: the footer chips pipeline was removed with
    the minimal footer, so no such labels exist.
14. **Stray logs**: `dev-server.log`/`preview.log` were gitignored root
    artifacts; removed 2026-08-13 (an active dev server recreates
    `dev-server.log`, still gitignored).
15. **main.jsx had no doc header** - added in this pass.
16. **No scroll listeners.** Navbar (glass + scroll-spy) and BackToTop use
    IntersectionObserver sentinels/bands; the old `window.scrollY > 4` and
    probe-line mechanics were replaced (2026-08-16) and are documented in
    the Navbar/BackToTop headers.
17. **`siteConfig.social` / `siteConfig.contact` are dead config.** After
    the footer chips removal they have no consumer; the keys stay as the
    client placeholders (see section 8). Documented, not fixed, to avoid a
    component change.
18. **ErrorBoundary restores the document title.** The boundary captures
    `defaultDocumentTitle` at module scope and resets the error title on a
    recovered mount (D-05N) - a class component alongside the function
    components.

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
7. Rationale for some design-era details (exact `clamp()` ranges). The 4px
   scroll threshold is now documented in the Navbar header (the IO sentinel
   margin preserves the old rule); the `clamp()` ranges remain undocumented.

---

## 15. Quality gate and verification - بوابة الجودة والتحقق

**ملخص:** قبل الشحن: `npm run lint` + `npm run build` نظيفان، فحص
مضاد-التكلف، RTL يدوي على 375/768/1024/1440، وWCAG AA، واحترام
reduced-motion. بوابة Muaz-v4: النتيجة المرجوة >= 128/160.

1. `npm run lint` - ESLint flat config, must be clean.
2. `npm run build` - Vite production build to `dist/`, must succeed.
3. Anti-slop check (Muaz-v4): `python scripts/anti_slop.py <src> --fail-on
   HIGH` must be CLEAN (owner-approved exceptions D-00N/D-01N are MEDIUM
   only: navbar frosted glass, theme-toggle label chip; a new MEDIUM+ hit
   blocks shipping) + `python scripts/quality_gate.py <src> --tokens
   design-system/omdurman-reads/tokens.json --stack react --fail-on HIGH`
   must PASS tokens + budget (target >= 128/160; 160 is a perfect design).
   The `--fail-on HIGH` on BOTH scripts is what lets the two
   owner-approved MEDIUM exceptions pass; the default `--fail-on MEDIUM`
   fails on them (verified 2026-08-27). Gate scripts live in the muaz-skill
   (`C:\Users\muaza\Desktop\Tools\muaz-skill\scripts\`).
4. Manual RTL spot check at ~375 / 768 / 1024 / 1440 (header, cards, menu,
   reveal motion).
5. WCAG AA spot checks: contrast from the lock palette, focus-visible,
   keyboard path incl. mobile menu + skip link, reduced-motion toggle.
6. No behavior-change proof: any documentation pass must show zero existing
   code lines modified (see the verification method used for this guide).

Automated checks that currently pass (re-verified 2026-08-27): one `h1`
(Hero.jsx:61), `h2` per section, heading order intact, skip link first
focusable (App.jsx:167-172), no `contentStatus` import in components, no
`og:url`/canonical/sitemap, no em-dashes in src/docs, no
`dangerouslySetInnerHTML`/`eval`, `rel=noopener noreferrer` on external
links. Fresh gate run 2026-08-27: `npm run lint` CLEAN, `npm run build`
SUCCESS (62 modules), `anti_slop.py --fail-on HIGH` exit 0 (2 MEDIUM =
the D-00N/D-01N exceptions), `quality_gate.py --fail-on HIGH` PASS
(tokens + contrast + 91 kB initial budget).

### 15.1 Automated tests (added 2026-08-28)

Two suites, runnable locally and in CI (`.github/workflows/quality.yml`):

- `npm test` - Vitest unit + data-contract tests (`tests/unit/`):
  - `site.test.js` - `isWhatsappAvailable()` branches (configured / empty /
    placeholder sentinel / whitespace).
  - `data.test.js` - data contracts: 10 offices with unique ids and
    non-empty `details[]`, initiative hero + navigation integrity, legal
    pages have non-empty paths and labels (paths are intentionally
    slash-less - React Router relative routes resolved at root).
- `npm run test:e2e` - Playwright smoke suite (`tests/e2e/smoke.spec.js`)
  against a production build (`vite preview` on :4173, spawned by the
  webServer hook; the dev server on :5173 is never touched):
  - home: single h1, hero join CTA is a real WhatsApp link (scoped to
    `#main` - the nav has its own "انضم إلينا" scroll-link), theme toggle
    flips `html[data-theme]`.
  - every office detail page renders its name + h2 copy blocks.
  - every legal page renders its label; unknown routes render the 404.
  - mobile (390px): hamburger opens the menu, the join item is the WhatsApp
    link, clicking it opens a new tab and closes the menu.

Notes:
- `playwright.config.js` uses `vite preview` so tests exercise the shipped
  bundle; `reuseExistingServer: !process.env.CI` lets local runs reuse a
  running preview server.
- The e2e spec reads data via `readFileSync` (not import) because
  `src/config/site.js` imports image assets that Node cannot resolve; the
  WhatsApp URL is asserted as a literal so a config change fails loudly.
- First-time setup: `npx playwright install chromium` (one-time ~300 MB
  browser download, stored outside the repo in
  `%LOCALAPPDATA%\ms-playwright`).

---

## 16. Deployment - النشر

**ملخص:** Netlify: البناء `npm run build` والنشر من `dist/`. رؤوس أمنية
في `public/_headers` تُنسخ إلى `dist`. HSTS بدون `preload` حتى يتوفر نطاق
إنتاج.

- `netlify.toml`: `build = "npm run build"`, `publish = "dist"`.
  Redirects: known client routes (`/offices/*`, `/privacy`, `/terms`,
  `/ip`, `/legal` - mirrored from `legal.json`, KEEP IN SYNC) rewrite to
  `/index.html` with `status = 200`; a catch-all `/* -> /index.html` with
  `status = 404` gives unknown paths a real HTTP 404 that renders the
  client NotFound. `/offices/:unknown` stays 200 and shows OfficeDetail's
  own not-found state (standard SPA behavior). `public/404.html` is a
  JS-free static fallback for rewrites Netlify cannot apply.
- `.nvmrc`: Node 20 (matches `engines >=20`).
- `public/_headers`: strict CSP (`default-src 'self'`; `script-src 'self'`
  + the sha256 of the ONE inline theme boot script in `index.html` - KEEP
  IN SYNC with `_headers`; `style-src 'self' 'unsafe-inline'` for
  Tailwind-injected styles; no remote fonts/images; `object-src 'none'`;
  `base-uri 'self'`; `form-action 'none'`; `frame-ancestors 'none'`;
  `upgrade-insecure-requests`; `require-trusted-types-for 'script'`),
  `nosniff`, `X-Frame-Options: DENY`, referrer policy, permissions policy,
  `Cross-Origin-Resource-Policy: same-origin`, HSTS
  `max-age=31536000; includeSubDomains` (no `preload` until a production
  domain exists), and `Cache-Control: public, max-age=31536000, immutable`
  for `/assets/*` (hashed filenames). The SPA shell (/, /index.html,
  /offices/*, legal paths) is `public, max-age=0, must-revalidate` so a
  redeploy is visible immediately.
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

**ملخص:** بند 18 في انتظار العميل أو مؤكد، تطابق `contentStatus.js` وقائمة
README. الاستبدال دائماً في ملف بيانات/إعداد واحد دون تعديل المكونات.

| # | Item | Status | Replace at |
|---|---|---|---|
| 1 | WhatsApp community link | PROVIDED (2026-08-28, bare canonical invite URL) | `site.js` `whatsappCommunityUrl` |
| 2 | Official logo (transparent PNG/SVG preferred) | PROVIDED (JPEG + WebP wired) | `src/assets/logo/` + `brandAssets.logo` / `logoWebp` |
| 3 | Facebook URL | CLIENT_REQUIRED | `siteConfig.social.facebook` |
| 4 | Instagram URL | CLIENT_REQUIRED | `siteConfig.social.instagram` |
| 5 | Origin/founding story | CLIENT_REQUIRED | `initiative.json.about` |
| 6 | Vision wording | PROVISIONAL | `initiative.json.vision` |
| 7 | Mission wording | PROVISIONAL | `initiative.json.mission` |
| 8 | Goals wording | PROVISIONAL | `src/data/goals.json` |
| 9 | Activity-areas (whatWeDo) wording | PROVISIONAL | `initiative.json.whatWeDo` |
| 10 | Slogan/tagline | PROVISIONAL (never official) | `initiative.json.tagline` |
| 11 | Per-office detail copy (`details[]`) | Official for all 10 offices | `offices.json.items[].details` (structured blocks; verbatim) |
| 12 | Verified achievements | NONE_PROVIDED | no section exists (none allowed until data) |
| 13 | Site domain | CLIENT_REQUIRED / TBD | head metadata later |
| 14 | English name | CLIENT_REQUIRED / NOT CONFIRMED | docs + config later |
| 15 | Contact email | CLIENT_REQUIRED | `siteConfig.contact.email` |
| 16 | Contact phone | CLIENT_REQUIRED | `siteConfig.contact.phone` |
| 17 | Legal-page copy (privacy / terms / IP / liability) | PROVISIONAL | `src/data/legal.json` (official text replaces the placeholder wording) |
| 18 | Footer layout | PROVISIONAL (decision applied: minimal footer 2026-08-13) | `src/components/Footer.jsx` (owner-approved, not client copy) |

Verified leadership (do not change without client word): tech-design office
آسيا عبد الباقي (رئيس المكتب) + معاذ الدليل (نائب رئيس المكتب); finance
office فاطمة سيف (المدير). Office display name: مكتب التصميم والتقنية
(renamed from المكتب التقني والتصميم per official copy 2026-08-13). مظفر
متوكل is NOT the current head.

---

## Appendix - Files changed by documentation passes

### 2026-08-13 passes
This guide plus comment-only additions to source files (no logic changes):
`src/main.jsx`, `src/App.jsx`, `src/fonts.js`, `src/index.css`,
`src/config/site.js`, and the components under `src/components/`. Data
JSON files are untouched (JSON has no comments). The dev-only demo zone
(section 17) was deleted pre-ship.
Verification: lint + build clean, and a per-file diff against a pre-pass
snapshot showing zero removed lines (no existing line altered).

### 2026-08-16 documentation refresh
Brought this guide in sync with the working tree: Navbar IO observers (no
scroll listeners), the minimal footer (chips removed), `useTheme` as a
custom hook, the lazy-loaded detail pages, 10 offices + social-media detail
copy, the logo now PROVIDED, Muaz-v4 quality gate, the real Netlify
redirect semantics (known routes 200 + catch-all 404), the sha256-pinned
theme boot script in the CSP, and updated line references throughout.
Also corrected the `site.js` doc header (Footer is no longer a consumer)
and synced AGENTS.md + README (logo status, office copy list, footer
chips). No application logic changed.
Verification: `npm run lint` + `npm run build` clean; `git diff --stat`
shows edits limited to docs and comments.

### 2026-08-27 verification sweep
Fresh gates after a read-only codebase analysis: `npm run lint` CLEAN,
`npm run build` SUCCESS (62 modules), `anti_slop.py --fail-on HIGH` exit 0
(the 2 MEDIUM hits are the documented D-00N/D-01N exceptions),
`quality_gate.py --fail-on HIGH` PASS (tokens + contrast + 91 kB initial
budget). Corrected section 15: the quality_gate invocation now carries
`--fail-on HIGH` (the default MEDIUM fails on the owner-approved
exceptions) and the scripts path points at
`C:\Users\muaza\Desktop\Tools\muaz-skill\scripts\`. Refreshed section 13.10
build sizes and the section 15 automated-checks verification date. Deleted
the stale gitignored dev logs (`dev-server-err.log`, `dev-server.log`,
`preview.log`, `preview2.log` - historical artifacts of the 2026-08-13/14
demo-gallery era; the duplicate-key warnings in them came from the deleted
galleries, not production). No application logic changed.

### 2026-08-28 verification sweep
Official copy added for the last three offices (projects, libraries,
social-media) - all 10 offices now carry `details[]`; `officeDetails`
flipped to `PROVIDED` in the manifest. Fresh gates: `npm run lint` CLEAN,
`npm run build` SUCCESS (62 modules, JS gzip 90.85 kB - within the 91 kB
initial budget), `anti_slop.py --fail-on HIGH` exit 0 (the 2 MEDIUM hits
are the documented D-00N/D-01N exceptions), `quality_gate.py --fail-on
HIGH` PASS (tokens + contrast + budget). Refreshed section 13.10 build
sizes and the section 18 ledger row 11. No application logic changed.

### 2026-08-28 executive copy sweep
Official executive office copy added to `offices.json` (رؤية المكتب / رسالة
المكتب / أهداف المكتب ordered 3 / الاختصاصات والمهام / أهم الأنشطة; 10
blocks) - the last office without `details[]`, so the README/AGENTS/ledger
"all 10 offices" claims are now literally true. Description replaced with
the client's official نبذة (site pattern: membership/projects/social-media).
Headings normalized (الرؤية→رؤية المكتب, الرسالة→رسالة المكتب); sheet
numbering stripped; «متابعة تنفيذ قرارات المكتب التنفيذي» kept verbatim.
Fresh gates: `npm run lint` CLEAN, `npm run build` SUCCESS (62 modules, JS
gzip 91.04 kB - 0.19 kB over the documented 91 kB soft target, negligible,
gate budget heuristic unaffected), `anti_slop.py --fail-on HIGH` exit 0 (the
2 MEDIUM hits are the documented D-00N/D-01N exceptions), `quality_gate.py
--fail-on HIGH` PASS, HTTP 200 on /offices/executive with the served JSON
carrying 10 blocks. Removed the stale "remaining office `details[]`" clause
from AGENTS.md content status. No application logic changed.

### 2026-08-28 WhatsApp link sweep
Official WhatsApp community link wired into `siteConfig.whatsappCommunityUrl`
(bare canonical invite URL - the `?s=cl&p=a&ilr=4` share-sheet params were
stripped; the bare code is what WhatsApp's own "Invite via link" produces).
The join CTA (JoinButton) is now a live external link in all three render
sites (Hero mobile, Navbar mobile menu, JoinUs); the disabled-placeholder
path remains as the fallback if the URL is ever cleared. Link verified
reachable (HTTP 200). `contentStatus.whatsappCommunityUrl` flipped to
PROVIDED; README checkbox + TODO, AGENTS pending list, section 8 config
table, and ledger row 1 synced; JoinButton header comment updated (was
stale: "not available yet"). Fresh gates: `npm run lint` CLEAN, `npm run
build` SUCCESS, `anti_slop.py --fail-on HIGH` exit 0 (the 2 MEDIUM hits are
the documented D-00N/D-01N exceptions), `quality_gate.py --fail-on HIGH`
PASS. No CSP change needed (no `navigate-to`; outbound links unaffected).
