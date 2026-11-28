# أمدرمان تقرأ - Omdurman Taqra

**أمدرمان تقرأ** مبادرة مجتمعية تطوعية تسعى إلى إحياء ثقافة القراءة وتعزيز حضور الكتاب والمعرفة والثقافة في مجتمع أمدرمان.

> English-name note: "Omdurman Taqra" is the working development transliteration.
> The official English name is NOT confirmed yet, so no English identity is
> treated as official until the initiative confirms one.

## Purpose

This repository contains the **public website** for the initiative: an
Arabic-first (RTL) landing page that tells the initiative's story and ends
with a join call to action, plus a per-office detail page (`/offices/:id`)
opened from each office card. It is a static, React Router SPA.

The project is intentionally a simple product with professional engineering: content is separated from UI, every component owns one responsibility, and future replacements (logo, WhatsApp link, social URLs, verified content) are designed to touch one obvious file.

## Stack

- [React 19](https://react.dev/) - UI library (JavaScript/JSX, no TypeScript)
- [Vite 8](https://vite.dev/) - build tool and dev server
- [Tailwind CSS 4](https://tailwindcss.com/) - styling via the `@tailwindcss/vite` plugin; design tokens live in `src/index.css` (`@theme`)
- [React Router 7](https://reactrouter.com/) - client-side routing (`/`, `/offices/:officeId`, `*`; Netlify rewrites unknown paths to `index.html`)
- [ESLint](https://eslint.org/) - linting (flat config)
- Fonts self-hosted via `@fontsource` - **Cairo** (400/500/700, Arabic subset only), preloaded in `src/fonts.js`. Replaced IBM Plex Sans Arabic (2026-08-15) whose Chrome shaping drops/corrupts ي after connectors.

No state-management library, no icon library, no CSS framework beyond Tailwind. The site renders entirely from local JSON data.

## Development

```bash
npm install
npm run dev
```

Node 20+ required (`engines` in `package.json`).

## Production build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

The output is a standard `dist/` folder. Deploy target: **Netlify** -
`netlify.toml` (build `npm run build`, publish `dist`) plus `.nvmrc`
(Node 20) and `public/_headers` (CSP, security headers, immutable caching
for `/assets/*`, no-cache for the SPA shell). Netlify applies `_headers`
automatically when it is in the publish root; Vite copies it from `public/`.
Redirects: known client routes (`/offices/*`, `/gallery`, `/challenge`, legal pages) rewrite to
`index.html` with 200 so deep links resolve; a catch-all `/* -> /index.html`
with `status = 404` returns a real HTTP 404 for unknown paths, which the
client renders as the styled NotFound page (`NotFound.jsx`).
`public/404.html` is a static JS-free fallback for rewrites Netlify cannot
apply. OfficeDetail, LegalPage, GalleryPage, and ChallengePage are lazy-loaded chunks, so the landing page
never ships their code. HSTS intentionally has no `preload` directive until
a production domain is confirmed. `public/robots.txt` is a minimal allow-all
file (no sitemap line until the domain exists - never invent URLs).

## Deploying with IIS (Windows only, optional)

Netlify is the primary target; IIS is only for local/on-prem hosting. Do NOT
repeat the steps here on Netlify.

1. `npm run build` and copy **only the contents of `dist/`** into the IIS
   site's physical path. Never point the site at this repo's root (that
   exposes `src/`, `node_modules/`, `package.json`, `.git`, ...) and never
   at a drive root such as `C:\` - with directory browsing on, `/` would
   list the whole drive.
2. Install the free **URL Rewrite** module for IIS (Web Platform Installer).
   The template's `<rewrite>` section 500s without it.
3. Copy `deploy/web.config.example` into the publish folder **as
   `web.config`**. It enables the SPA fallback (unknown paths serve the
   client-rendered NotFound page), disables directory browsing, sets
   `index.html` as the default document, adds the security headers that
   mirror `public/_headers`, and caches `/assets/*` immutably while keeping
   the HTML shell uncached.
4. Use a **root site** (not a virtual subdirectory): the app's in-page links
   are root-relative (`/`, `/#id`), exactly like the Netlify config.
5. Bind the site over HTTPS. HSTS and `upgrade-insecure-requests` assume
   https; HSTS is only honored over https anyway.

The template lives in `deploy/` and is deliberately **outside `public/`** so
it can never ship to Netlify (which would otherwise serve `/web.config`).
IIS cannot return a real HTTP 404 for unknown SPA paths (the rewrite returns
200 + the client NotFound page); Netlify's `status = 404` is stricter and is
the behavior relied on for the public site.

## Project structure

```
src/
├── assets/images/          # future official photography goes here
├── components/             # one file per UI component, each with a doc header
│   ├── Navbar.jsx          #   header + mobile menu
│   ├── Hero.jsx            #   intro hook + primary CTA
│   ├── SectionHeading.jsx  #   consistent section heading treatment
│   ├── About.jsx           #   عن المبادرة
│   ├── Vision.jsx          #   رؤيتنا / رسالتنا
│   ├── Goals.jsx           #   أهدافنا
│   ├── GoalCard.jsx
│   ├── WhatWeDo.jsx        #   ما نقدمه
│   ├── WhatWeDoCard.jsx
│   ├── Offices.jsx         #   مكاتبنا (org chart)
│   ├── OfficeCard.jsx
│   ├── OfficeDetail.jsx   #   /offices/:id page (lazy-loaded; driven by offices.json)
│   ├── LegalPage.jsx      #   legal/footer pages (lazy-loaded)
│   ├── NotFound.jsx       #   "*" route: real 404 + quick links
│   ├── BackToTop.jsx      #   fixed back-to-top button after scroll
│   ├── Future.jsx         #   إلى أين نتجه؟
│   ├── JoinUs.jsx          #   مكانك معانا / CTA
│   ├── Footer.jsx
│   ├── BrandLogo.jsx      #   official logo (WebP + JPEG fallback) OR typographic fallback
│   ├── JoinButton.jsx      #   WhatsApp CTA (disabled placeholder until link exists)
│   └── icons.jsx           #   hand-drawn SVG icon map
├── config/site.js          # siteConfig (WhatsApp/social), brandAssets, helpers
├── data/                   # content source of truth (JSON)
│   ├── initiative.json     #   name, descriptor, tagline, nav, hero, about, vision, mission, whatWeDo, future, join
│   ├── goals.json          #   أهدافنا: { title, items[] } (proposed wording, see below)
│   ├── offices.json        #   مكاتبنا: intro, closing, offices + leaders, detail copy + labels
│   └── contentStatus.js    #   internal manifest of client-required content (never imported)
├── App.jsx                 # routing root: shared shell + <Routes> (/ , /offices/:id, *)
├── main.jsx                # React entry + @fontsource imports + BrowserRouter
├── fonts.js                # runtime preload of the two critical woff2 weights
└── index.css               # design tokens, base styles, component classes
public/
├── _headers               # Netlify CSP / security / cache headers
├── 404.html               # static JS-free 404 fallback (navy brand)
├── og-image.png           # social share preview (1200x630, brand tokens)
├── robots.txt             # allow-all (sitemap deferred until the domain)
├── assets/logo/           # drop the official logo SVG here
└── favicon.svg            # temporary brand favicon (navy placeholder)
deploy/
└── web.config.example     # IIS template (SPA rewrite + security headers) - never copied into public/
netlify.toml                # Netlify build config + redirects (known routes 200, catch-all 404)
.nvmrc                      # pins Node 20 for Netlify builds
```

**Data flow:** Content -> `data/*.json` -> components -> page. Components never hardcode initiative text, links, or leadership.

## Content updates

Change **content only** in these files - never in components:

| What | Where |
|---|---|
| About / Vision / Mission / What we do / Future / Join copy | `src/data/initiative.json` |
| Initiative descriptor (e.g. "مبادرة مجتمعية تطوعية") | `src/data/initiative.json` -> `descriptor` |
| Goals | `src/data/goals.json` |
| Offices + leadership | `src/data/offices.json` |
| Office detail-page copy (per-office `details[]`) | `src/data/offices.json` -> `items[].details` (official for all 10 offices) |
| WhatsApp community link | `src/config/site.js` -> `siteConfig.whatsappCommunityUrl` |
| Challenge coordinator WhatsApp phone (optional direct prefill) | `src/config/site.js` -> `siteConfig.challengeWhatsappPhone` |
| Gallery Event Albums (blog-post Markdown) | `src/content/gallery/YYYY-MM-DD-slug.md` + photos in `public/images/gallery/<slug>/` (see `src/content/README.md`) |
| Reading Challenge Season & Friday Rounds (blog-post Markdown) | `src/content/challenges/season.json` + `src/content/challenges/rounds/YYYY-MM-DD-week-NN.md` (see `src/content/README.md`) |
| Facebook / Instagram URLs | `src/config/site.js` -> `siteConfig.social` |
| Contact email / phone | `src/config/site.js` -> `siteConfig.contact` (no consumer since the footer chips were removed; kept as client placeholders) |
| Official logo | set `brandAssets.logo` in `src/config/site.js` (current: `src/assets/logo/Logo.jpeg`, rendered in the header on a white chip) |
| Section titles / nav labels | `src/data/initiative.json` |
| Content handoff status | `src/data/contentStatus.js` (internal only) |

## Assets

- **Logo:** wired from `src/assets/logo/Logo.jpeg` via `brandAssets.logo` in `src/config/site.js`; renders in the header inside a white chip (its navy zones would otherwise vanish on the navy page). A transparent PNG/SVG is still the preferred final asset.
- **Photography:** none used yet (deliberately - no unlicensed images). Official photos go in `src/assets/images/`.
- **Icons:** all inline SVG in `src/components/icons.jsx`; no icon library dependency.

## Client-supplied content still required

Items below are tracked in `src/data/contentStatus.js` (internal) and are the
single handoff list. They must never be invented, guessed, or scraped. When the
initiative supplies an item, replace the data/config value listed next to it -
no component rewrite should be needed.

- [x] Official WhatsApp community URL -> `src/config/site.js` -> `siteConfig.whatsappCommunityUrl` (Join CTA activates automatically)
- [x] Official logo -> `src/assets/logo/` + `brandAssets.logo` in `src/config/site.js` (PROVIDED: JPEG + WebP wired; a transparent PNG/SVG remains the preferred final asset)
- [ ] Official Facebook URL -> `src/config/site.js` -> `siteConfig.social.facebook` (no current consumer; kept as a client placeholder)
- [ ] Official Instagram URL -> `src/config/site.js` -> `siteConfig.social.instagram` (no current consumer; kept as a client placeholder)
- [ ] Official contact email -> `src/config/site.js` -> `siteConfig.contact.email` (no current consumer; kept as a client placeholder)
- [ ] Official contact phone -> `src/config/site.js` -> `siteConfig.contact.phone` (no current consumer; kept as a client placeholder)
- [ ] Official origin/founding story -> `src/data/initiative.json` -> `about.paragraphs` (current copy is philosophy, not official history)
- [ ] Approved vision wording -> `src/data/initiative.json` -> `vision.paragraphs` (current copy is provisional)
- [ ] Approved mission wording -> `src/data/initiative.json` -> `mission.paragraphs` (current copy is provisional)
- [ ] Approved goals wording -> `src/data/goals.json` -> `items` (current copy is provisional)
- [ ] Approved activity-areas wording -> `src/data/initiative.json` -> `whatWeDo.items` (current copy is provisional)
- [x] Per-office detail-page copy -> `src/data/offices.json` -> `items[].details` (official copy supplied for all 10 offices)
- [ ] Official slogan/tagline -> `src/data/initiative.json` -> `tagline` (current line is proposed, not approved)
- [ ] Footer layout decision -> **done: minimal footer** (copyright + legal links; logo and quick nav removed per owner request, 2026-08-13) applied to `src/components/Footer.jsx`; gallery files deleted pre-ship
- [ ] Official legal copy (privacy / terms / IP / liability) -> `src/data/legal.json` -> pages `/privacy`, `/terms`, `/ip`, `/legal` (current copy is provisional placeholder text, must be replaced with the initiative's official wording before the site is promoted)
- [ ] Verified achievements -> new data + section ONLY after verified numbers exist (never invent volunteer/library/book/event counts)
- [ ] Production domain -> enables canonical URL, `og:url`, and sitemap later (TBD, do not assume one)
- [ ] Official English name/transliteration -> README + metadata (currently "Omdurman Taqra" is dev-only, NOT confirmed)

## Important limitations

This is a **public static landing page**. There is currently:

- no backend;
- no authentication;
- no database;
- no content management system;
- no forms (the join CTA opens WhatsApp when a link is configured);
- JavaScript required (Vite SPA - nothing renders without JS).

## Security posture

Classified **L1 (public static)** per the muaz-v3 security levels - no
backend, no cookies, no fetch calls, no user-supplied input - so the attack
surface is minimal. Verified on the shipped build: no
`dangerouslySetInnerHTML`/`eval`/`innerHTML`/`data:` sinks (all content
renders as React text nodes), no third-party scripts, a strict CSP in
`public/_headers` (only the sha256-hashed theme boot script is inline; the
hash pins the script, not the CSP string), `require-trusted-types-for
'script'` (safe - zero DOM string sinks need a policy), `img-src 'self'`
(every image is a same-origin file), `nosniff`, `X-Frame-Options: DENY`,
`frame-ancestors 'none'`, `Cross-Origin-Resource-Policy: same-origin`,
`upgrade-insecure-requests`, a route-keyed `ErrorBoundary` (generic Arabic
fallback, no stack traces, recovers on navigation), and `dist/` contains
only publishable artifacts (no `src/`, `node_modules/`, `.env`, or source
maps). Fresh `npm audit` shows 0 vulnerabilities; `package-lock.json` is
committed. CSP `report-to`/`report-uri` is intentionally deferred - a static
host has no reporting receiver, and pointing it at a fake endpoint is
theater; it becomes meaningful when a backend arrives. The "Index of C:\"
listing seen when opening `dist/*.html` by double-click is a **local
`file://` artifact** - root-relative links resolve to the drive root in your
own browser - not a server exposure; test over HTTP only. The only real
disclosure risk is an IIS site pointed at the repo/drive root with directory
browsing enabled - covered by the "Deploying with IIS" steps above (note
HSTS and the strict CSP remain Netlify-only there until a production domain
exists; the IIS template ships the non-CSP security headers).

## Future integration

The content layer (`data/` + `config/`) is intentionally separated from the UI. When backend services arrive, the same data shapes can be served by an API without rewriting the components. No API layer exists yet by design.

## Content status & pending items

Some content is **proposed or missing** and must not be treated as official.
The authoritative status of each item lives in `src/data/contentStatus.js` and
the checklist above. Developer TODOs (never rendered publicly):

```text
TODO: verify official origin story
TODO: verify exact constitutional vision wording
TODO: verify exact constitutional mission wording
TODO: verify exact official goals wording
TODO: confirm official slogan/tagline
TODO: confirm official English transliteration/name
TODO: replace logo JPEG with a transparent PNG/SVG
TODO: add official Facebook URL
TODO: add official Instagram URL
TODO: add official contact email and phone
TODO: add verified achievements when available
TODO: add verified partnerships/supporters when available
TODO: add official initiative photography when available
```

The goals wording in `src/data/goals.json` is proposed content awaiting final leadership approval.

## Possible future enhancements

- Per-office detail pages could gain a photography section pulling albums tagged with that `officeId` once official images exist (currently text + confirmed leadership only).
- Dual Navy / Paper-White theme is shipped (persisted in `localStorage` with a CSP-pinned no-FOUC boot script).
- OG image, canonical URL, and sitemap - blocked on the production domain (CLIENT_REQUIRED).
- Twitter card + apple-touch-icon - blocked on the official logo (CLIENT_REQUIRED).