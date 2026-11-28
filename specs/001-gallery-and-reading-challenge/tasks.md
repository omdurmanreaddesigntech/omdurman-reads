---
description: "Dependency-ordered task list for Gallery, Weekly Reading Challenge & Markdown Content Workflow"
---

# Tasks: Gallery, Weekly Reading Challenge & Blog-Post Content Workflow

**Input**: Design documents from `specs/001-gallery-and-reading-challenge/`
**Prerequisites**: `spec.md`, `plan.md`, `checklist.md`, `.specify/memory/constitution.md`, `GLOSSARY.md`, `docs/adr/0001-frontend-only-markdown-content-and-friday-checkin.md`
**Execution**: Handed sequentially via `/to-tickets` local slices to OpenCode (`opencode/deepseek-v4.1-flash-free`), independently reviewed & gate-checked by orchestrator after each slice.

---

## Phase 1: Prefactoring & Shared Foundations (Blocking Prerequisites)

**Purpose**: Remove existing cross-page duplication and prepare route-aware navigation & CSS cascade before adding new routes.

- [x] T001 Create shared boot-captured page metadata hook in `src/hooks/usePageMeta.js` (also exporting `DEFAULT_DOCUMENT_TITLE`)
- [x] T002 [P] Refactor `src/components/OfficeDetail.jsx`, `src/components/LegalPage.jsx`, `src/components/NotFound.jsx`, and `src/components/ErrorBoundary.jsx` to use `src/hooks/usePageMeta.js`
- [x] T003 [P] Add shared SVG icons (`chevron`, `calendar`, `trophy`, `flame`, `camera`, `copy`, `check`, `close`) to `src/components/icons.jsx` and replace duplicated inline `ChevronIcon` in `src/components/OfficeDetail.jsx` and `src/components/LegalPage.jsx`
- [x] T004 [P] Extend `.stagger > li` cascade delays through `nth-child(9)` in `src/index.css`
- [x] T005 Update `src/components/Navbar.jsx` to support standalone route `path` nav entries alongside `/#id` anchor links with accurate `aria-current` active styling on both `/` and dedicated routes

**Checkpoint**: Existing site passes `npm run lint`, `npm test`, and `npm run build` with zero behavioral regressions.

---

## Phase 2: Zero-Dependency Markdown Content Engine (Foundational — US4)

**Purpose**: Enable blog-post-style Markdown authoring for both Gallery Albums and Challenge Rounds with zero new npm dependencies and strict contract tests.

- [x] T006 Write unit tests for Markdown frontmatter, prose paragraphs, bullet media items, and pipe tables in `tests/unit/markdownContent.test.js`
- [x] T007 Implement zero-dependency structured Markdown parser in `src/lib/markdownContent.js` (returns plain text objects — zero HTML strings)
- [x] T008 [P] Create volunteer authoring guide in `src/content/README.md`
- [x] T009 [P] Create commented Album template in `src/content/gallery/_template.md`
- [x] T010 [P] Create Season config in `src/content/challenges/season.json` and commented Round template in `src/content/challenges/rounds/_template.md`

**Checkpoint**: `npm test` validates parser edge cases (Arabic text, tables, missing fields, `_template.md` ignoring).

---

## Phase 3: User Story 1 — Weekly Book & Season Leaderboard (`/challenge`) (Priority: P1)

**Goal**: Dedicated lazy-loaded `/challenge` page displaying active Season, Weekly Book, per-Participant page progress/completion, Season Leaderboard, Past Rounds archive, and honest pre-launch empty state.

- [x] T011 [P] [US1] Write unit & data-contract tests for Round loading, progress percentage calculation, Season aggregation, and deterministic tie-breaking in `tests/unit/challengeContent.test.js`
- [x] T012 [US1] Implement challenge loader & Season Leaderboard aggregator in `src/lib/challengeContent.js`
- [x] T013 [P] [US1] Create Arabic UI chrome copy for Reading Challenge in `src/data/challenge.json`
- [x] T014 [P] [US1] Build responsive RTL leaderboard & progress bar component in `src/components/LeaderboardTable.jsx`
- [x] T015 [US1] Build lazy-loaded `src/components/ChallengePage.jsx` with active Weekly Book hero card, Current Round / Season Leaderboard / Past Rounds tabs, and honest empty state
- [x] T016 [US1] Wire `/challenge` across `src/App.jsx`, `src/data/initiative.json` (navigation), `netlify.toml` (200 rule before `/*` 404), and `public/_headers` (no-cache shell list)

**Checkpoint**: `/challenge` renders cleanly in both Navy and Paper-White themes and compiles into its own lazy chunk.

---

## Phase 4: User Story 2 — Sudan-Time Friday Window & WhatsApp Check-In (Priority: P1)

**Goal**: Live `Africa/Khartoum` (`UTC+2`) Friday Window with Sat–Thu countdown and Friday Check-In form generating a validated, copyable / WhatsApp-shareable progress message.

- [x] T017 [P] [US2] Write boundary unit tests for `Africa/Khartoum` Friday Window (`Thu 21:59:59Z`, `Thu 22:00:00Z`, `Fri 21:59:59Z`, `Fri 22:00:00Z`), countdown calculation, input validation, and formatted WhatsApp Check-In text in `tests/unit/fridayWindow.test.js`
- [x] T018 [US2] Implement pure Friday Window & WhatsApp Check-In builder in `src/lib/fridayWindow.js`
- [x] T019 [P] [US2] Add optional `challengeWhatsappPhone: ''` placeholder to `src/config/site.js`
- [x] T020 [US2] Build `src/components/FridayCheckInCard.jsx` (closed countdown vs. open Check-In form, `reading`/`finished` toggle, page bounds validation, live message preview, clipboard copy with accessible inline confirmation + fallback, WhatsApp share/community buttons)
- [x] T021 [US2] Integrate `src/components/FridayCheckInCard.jsx` into `src/components/ChallengePage.jsx`

**Checkpoint**: Friday Window transitions accurately on Sudan midnight boundaries, and Check-In copy/WhatsApp handoff works with zero `window.alert()` and zero CSP edits.

---

## Phase 5: User Story 3 — Initiative Gallery Preview & `/gallery` Archive (Priority: P2)

**Goal**: Compact landing-page Gallery preview strip + dedicated lazy `/gallery` Event Albums page with Office filter pills, lazy-loaded images, accessible Lightbox, and honest empty state.

- [x] T022 [P] [US3] Write unit & referential-integrity tests for Album loading, date sorting, `_template.md` exclusion, and `officeId` validation against `offices.json` in `tests/unit/galleryContent.test.js`
- [x] T023 [US3] Implement Gallery Album loader in `src/lib/galleryContent.js`
- [x] T024 [P] [US3] Create Arabic UI chrome copy for Gallery in `src/data/gallery.json`
- [x] T025 [P] [US3] Build accessible keyboard-navigable photo viewer in `src/components/LightboxModal.jsx` (`Escape`, arrow keys, focus restore, 44px touch targets)
- [x] T026 [US3] Build lazy-loaded `src/components/GalleryPage.jsx` (Office filter pills, Album cards, Photo grid, Lightbox integration, honest empty state)
- [x] T027 [US3] Build compact landing-page preview strip in `src/components/GalleryPreview.jsx` (max 3 recent Albums or honest empty state + `/gallery` link)
- [x] T028 [US3] Wire `GalleryPreview` and `/gallery` across `src/App.jsx`, `src/data/initiative.json`, `netlify.toml` (200 rule before `/*` 404), and `public/_headers` (no-cache shell list)

**Checkpoint**: Both `/` preview and `/gallery` work cleanly with zero stock photos and zero impact on landing initial JS bundle.

---

## Phase 6: Polish, Docs & End-to-End Verification

- [x] T029 Update `tests/e2e/smoke.spec.js` to cover `/gallery`, `/challenge`, theme parity, and Friday Check-In validation
- [x] T030 [P] Update `README.md` (document new routes, `src/content/` Markdown workflow, and fix stale "light-only in v1" note) and `src/data/contentStatus.js` (track `galleryPhotos` and `challengeSeason1`)
- [x] T031 Run full verification gates (`npm run lint`, `npm test`, `npm run build`) and verify `dist/assets/` chunk separation + CSP integrity
