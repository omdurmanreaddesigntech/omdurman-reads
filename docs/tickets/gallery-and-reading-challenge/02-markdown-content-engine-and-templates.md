# 02: Zero-dependency Markdown content engine and volunteer blog-post templates

**What to build:** Give initiative volunteers a simple blog-post-style workflow to publish Gallery Albums and Friday Reading Challenge Rounds as plain Markdown files in the repository with zero backend, zero database, and zero custom CMS. Template files guide authoring without ever appearing on the live website, and automated unit tests verify safe plain-text parsing (including Arabic copy, Markdown tables, bulleted photo lists, and friendly status/empty-badge handling).

**Blocked by:** None (can start immediately; run after 01 for clean sequential commits).

**Status:** verified

- [x] Plain Markdown files with flat frontmatter, prose paragraphs, bulleted photo lists (`src | caption`), and pipe tables parse into clean structured data with zero new runtime dependencies and zero raw HTML injection.
- [x] Template files prefixed with `_` (for both Gallery Albums and Challenge Rounds) are ignored by runtime content loaders and documented in a concise Arabic/English authoring guide.
- [x] Leaderboard status values accept both canonical (`finished`, `reading`) and friendly Arabic aliases, and empty or `-` badge cells normalize to an empty list cleanly.
- [x] Unit tests cover happy paths, Arabic text, empty/optional cells, template exclusion, and malformed inputs.
- [x] Lint, unit tests, and production build pass cleanly.
