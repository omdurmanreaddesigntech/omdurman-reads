# أمدرمان تقرأ — Omdurman Reads

**أمدرمان تقرأ** مبادرة مجتمعية تطوعية تسعى إلى إحياء ثقافة القراءة وتعزيز حضور الكتاب والمعرفة والثقافة في مجتمع أمدرمان.

## Purpose

This repository contains the **public landing page** for the initiative. It is a single-page, Arabic-first (RTL), static website that tells the initiative's story and ends with a join call to action.

The project is intentionally a simple product with professional engineering: content is separated from UI, every component owns one responsibility, and future replacements (logo, WhatsApp link, social URLs, verified content) are designed to touch one obvious file.

## Stack

- [React 19](https://react.dev/) — UI library (JavaScript/JSX, no TypeScript)
- [Vite 8](https://vite.dev/) — build tool and dev server
- [Tailwind CSS 4](https://tailwindcss.com/) — styling via the `@tailwindcss/vite` plugin; design tokens live in `src/index.css` (`@theme`)
- [ESLint](https://eslint.org/) — linting (flat config)
- Fonts self-hosted via `@fontsource` — **Amiri** (headings) + **Tajawal** (body), Arabic subset only

No router, no state-management library, no icon library, no CSS framework beyond Tailwind. The site renders entirely from local JSON data.

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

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
│   ├── WhatWeDo.jsx        #   ماذا نفعل؟
│   ├── WhatWeDoCard.jsx
│   ├── Offices.jsx         #   مكاتبنا
│   ├── OfficeCard.jsx
│   ├── Future.jsx          #   إلى أين نتجه؟
│   ├── JoinUs.jsx          #   مكانك معانا / CTA
│   ├── Footer.jsx
│   ├── BrandLogo.jsx       #   official logo OR typographic fallback
│   ├── JoinButton.jsx      #   WhatsApp CTA (placeholder until link exists)
│   └── icons.jsx           #   hand-drawn SVG icon map
├── config/site.js          # siteConfig (WhatsApp/social), brandAssets, helpers
├── data/                   # content source of truth (JSON)
│   ├── initiative.json     #   name, nav, hero, about, vision, mission, whatWeDo, future, join
│   ├── goals.json          #   أهدافنا (proposed wording — see below)
│   └── offices.json        #   مكاتبنا: intro, closing, offices + confirmed leaders
├── App.jsx                 # page composition (narrative order)
├── main.jsx                # React entry + font imports
└── index.css               # design tokens, base styles, component classes
public/
├── assets/logo/            # drop the official logo SVG here
└── favicon.svg             # temporary brand favicon
```

**Data flow:** Content → `data/*.json` → components → page. Components never hardcode initiative text, links, or leadership.

## Content updates

Change **content only** in these files — never in components:

| What | Where |
|---|---|
| About / Vision / Mission / What we do / Future / Join copy | `src/data/initiative.json` |
| Goals | `src/data/goals.json` |
| Offices + leadership | `src/data/offices.json` |
| WhatsApp community link | `src/config/site.js` → `siteConfig.whatsappCommunityUrl` |
| Facebook / Instagram URLs | `src/config/site.js` → `siteConfig.social` |
| Official logo | drop SVG at `public/assets/logo/` + set `brandAssets.logo` in `src/config/site.js` |
| Section titles / nav labels | `src/data/initiative.json` |

## Assets

- **Logo:** not available yet — the site renders a typographic fallback. When the official logo arrives: put `omdurman-taqra-logo.svg` in `public/assets/logo/` and set `brandAssets.logo = '/assets/logo/omdurman-taqra-logo.svg'` in `src/config/site.js`. `BrandLogo.jsx` handles both cases.
- **Photography:** none used yet (deliberately — no unlicensed images). Official photos go in `src/assets/images/`.
- **Icons:** all inline SVG in `src/components/icons.jsx`; no icon library dependency.

## Important limitations

This is a **public static landing page**. There is currently:

- no backend;
- no authentication;
- no database;
- no content management system;
- no forms (the join CTA opens WhatsApp when a link is configured).

## Future integration

The content layer (`data/` + `config/`) is intentionally separated from the UI. When backend services arrive, the same data shapes can be served by an API without rewriting the components. No API layer exists yet by design.

## Content status & pending items

Some content is **proposed or missing** and must not be treated as official:

```text
TODO: verify official origin story
TODO: verify exact constitutional vision wording
TODO: verify exact constitutional mission wording
TODO: verify exact official goals wording
TODO: verify public "Why Omdurman?" wording
TODO: add official WhatsApp community URL
TODO: add official logo
TODO: add official Facebook URL
TODO: add official Instagram URL
TODO: confirm official slogan/tagline
TODO: confirm official English transliteration/name
TODO: add verified achievements when available
TODO: add verified partnerships/supporters when available
TODO: add official initiative photography when available
```

These notes are for developers/content owners only — nothing here renders on the public page. The goals wording in `src/data/goals.json` is proposed content awaiting final leadership approval.

## Possible future enhancements

- Scroll-spy active nav state (IntersectionObserver) — intentionally skipped in v1 to keep the page lightweight.
- Dark mode — light-only in v1.
