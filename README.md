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
- Fonts self-hosted via `@fontsource` - **IBM Plex Sans Arabic** (400/500/700, Arabic subset only), preloaded in `src/fonts.js`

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
for `/assets/*`). Netlify applies `_headers` automatically when it is in
the publish root; Vite copies it from `public/`. A `[[redirects]]` rule
rewrites unknown paths (`/offices/*`, any deep link) to `index.html` so
client-side routing resolves. HSTS intentionally has no `preload` directive
until a production domain is confirmed.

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
│   ├── OfficeDetail.jsx    #   /offices/:id page (driven by offices.json)
│   ├── Future.jsx          #   إلى أين نتجه؟
│   ├── JoinUs.jsx          #   مكانك معانا / CTA
│   ├── Footer.jsx
│   ├── BrandLogo.jsx       #   official logo OR typographic fallback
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
├── assets/logo/            # drop the official logo SVG here
└── favicon.svg             # temporary brand favicon (navy placeholder)
netlify.toml                # Netlify build config + SPA redirect (/* -> index.html)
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
| Office detail-page copy (per-office `details[]`) | `src/data/offices.json` -> `items[].details` (official for finance + tech-design; others empty) |
| WhatsApp community link | `src/config/site.js` -> `siteConfig.whatsappCommunityUrl` |
| Facebook / Instagram URLs | `src/config/site.js` -> `siteConfig.social` |
| Contact email / phone | `src/config/site.js` -> `siteConfig.contact` (footer chips appear when set) |
| Official logo | set `brandAssets.logo` in `src/config/site.js` (current: `src/assets/logo/Logo.jpeg`, rendered in header + footer on a white chip) |
| Section titles / nav labels | `src/data/initiative.json` |
| Content handoff status | `src/data/contentStatus.js` (internal only) |

## Assets

- **Logo:** wired from `src/assets/logo/Logo.jpeg` via `brandAssets.logo` in `src/config/site.js`; renders in the header + footer inside a white chip (its navy zones would otherwise vanish on the navy page). A transparent PNG/SVG is still the preferred final asset.
- **Photography:** none used yet (deliberately - no unlicensed images). Official photos go in `src/assets/images/`.
- **Icons:** all inline SVG in `src/components/icons.jsx`; no icon library dependency.

## Client-supplied content still required

Items below are tracked in `src/data/contentStatus.js` (internal) and are the
single handoff list. They must never be invented, guessed, or scraped. When the
initiative supplies an item, replace the data/config value listed next to it -
no component rewrite should be needed.

- [ ] Official WhatsApp community URL -> `src/config/site.js` -> `siteConfig.whatsappCommunityUrl` (Join CTA activates automatically)
- [ ] Official logo (transparent PNG/SVG preferred) -> `src/assets/logo/` + `brandAssets.logo` in `src/config/site.js` (current JPEG renders on a white chip)
- [ ] Official Facebook URL -> `src/config/site.js` -> `siteConfig.social.facebook` (icon is hidden while empty)
- [ ] Official Instagram URL -> `src/config/site.js` -> `siteConfig.social.instagram` (icon is hidden while empty)
- [ ] Official contact email -> `src/config/site.js` -> `siteConfig.contact.email` (footer chip is hidden while empty)
- [ ] Official contact phone -> `src/config/site.js` -> `siteConfig.contact.phone` (footer chip is hidden while empty)
- [ ] Official origin/founding story -> `src/data/initiative.json` -> `about.paragraphs` (current copy is philosophy, not official history)
- [ ] Approved vision wording -> `src/data/initiative.json` -> `vision.paragraphs` (current copy is provisional)
- [ ] Approved mission wording -> `src/data/initiative.json` -> `mission.paragraphs` (current copy is provisional)
- [ ] Approved goals wording -> `src/data/goals.json` -> `items` (current copy is provisional)
- [ ] Approved activity-areas wording -> `src/data/initiative.json` -> `whatWeDo.items` (current copy is provisional)
- [ ] Per-office detail-page copy -> `src/data/offices.json` -> `items[].details` (official copy supplied for finance + tech-design; the other four offices show description-only until supplied)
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
TODO: add official WhatsApp community URL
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

- Per-office detail pages could gain a lightbox/photography section when official images exist (currently text + confirmed leadership only).
- Dark mode - light-only in v1.
- OG image, canonical URL, and sitemap - blocked on the production domain (CLIENT_REQUIRED).
- Twitter card + apple-touch-icon - blocked on the official logo (CLIENT_REQUIRED).