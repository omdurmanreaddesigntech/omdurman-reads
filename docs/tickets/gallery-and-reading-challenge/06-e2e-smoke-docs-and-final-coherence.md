# 06: E2E smoke tests, documentation sync, and final coherence check

**What to build:** Lock down the end-to-end quality of the Gallery and Reading Challenge additions by extending the Playwright smoke test suite, updating project documentation and the internal content-status handoff manifest, and verifying bundle splitting, CSP integrity, and zero regressions across the full site.

**Blocked by:** 04: Sudan-time Friday Window countdown and WhatsApp Check-In handoff, 05: Initiative Gallery preview strip, `/gallery` Event Albums archive, and Lightbox.

**Status:** verified

- [x] Playwright smoke tests cover `/gallery` and `/challenge` rendering, dual theme toggling, empty/populated states, and Friday Check-In validation using clock control.
- [x] Project `README.md` documents the `/gallery` and `/challenge` routes, the `src/content/` Markdown blog-post workflow, same-origin image guidelines (`public/images/gallery/`), and corrects the stale "light-only in v1" note.
- [x] `src/data/contentStatus.js` tracks official Gallery photography and Reading Challenge Season 1 status without being imported into the production bundle.
- [x] Full verification gates pass (`npm run lint`, `npm test`, `npm run build`), `dist/assets/` confirms separate lazy chunks for `GalleryPage` and `ChallengePage`, and zero `dangerouslySetInnerHTML`/`innerHTML`/`console.*` sinks exist in `src/`.
