# Project Brief

Goal       : Public site telling the initiative's story and closing with a join CTA
Stack      : Vite 8 + React 19 + Tailwind 4 + React Router 7 (JS/JSX, no TypeScript)
Pages      : "/" anchored landing (hero, about, vision/mission, goals, what-we-do, offices, future, join) + "/offices/:id" per-office pages + "*" not-found (Netlify SPA redirect)
Users      : Omdurman community, potential volunteers, cultural audience
Theme      : Dark navy vignette (deep blue `#0B357C` center -> navy `#02102E` edges, white ink, white CTA pills)
Auth       : None (L1 Public)
Content    : Static JSON in src/data/*.json; identity/links in src/config/site.js
Brand      : Official logo JPEG (src/assets/logo/Logo.jpeg) wired via brandAssets.logo; renders in header + footer
i18n       : Arabic (RTL) only; logical CSS properties
Hard reqs  : Content only in data files; client-supplied items never invented (see src/data/contentStatus.js); design per .design-lock.md
Security   : L1 Public (static, no auth, no forms)