---
status: accepted
date: 2026-11-28
supersedes: ADR-0001 (frontend-only rule, Reading Challenge only)
---

# ADR-0002: Firebase Auth + Firestore for the Live Reading Challenge

## Context

ADR-0001 kept the whole site frontend-only: Gallery, Offices, Legal pages, and the Friday Reading Challenge all read Git-backed Markdown and use localStorage/WhatsApp for participation. That remains the right default for static content, but the initiative now needs a live Reading Challenge with a real Google sign-in, a single Book Editor who can change the weekly book, and a public Top-10 leaderboard that updates without a redeploy.

## Decision

Use Firebase Spark (free tier) for the live Reading Challenge only:

- **Auth:** Google Sign-In through the Firebase Auth web SDK. No passwords, no custom accounts.
- **Firestore:** two public/private data shapes enforced by `firestore.rules`:
  - `challengeConfig/current` — the active round and weekly book, publicly readable, writable only by the verified Book Editor.
  - `rounds/{roundId}/progress/{uid}` — public leaderboard entries containing only display name, page, completion, short reflection, hidden flag, and server timestamp.
  - `userProfiles/{uid}` — private email and profile metadata, readable only by the owner or Book Editor.
- **Server enforcement:** all schema, PII, moderation, and editor checks live in `firestore.rules`. The client never decides authorization.
- **Scope:** Gallery, Offices, Legal pages, and anonymous guest reading stay static or localStorage-backed exactly as ADR-0001 describes. No Cloud Functions, no server runtime, no payment or CMS backend.

This ADR supersedes ADR-0001's frontend-only rule only for the live Reading Challenge (Auth, Book Editor, and Top-10 Leaderboard). ADR-0001 still governs the rest of the site.

## Consequences

- Firebase project setup is now a deploy prerequisite: env vars, authorized domains, Google provider, deployed rules, and the composite `progress` index.
- The public leaderboard shows display names and reading progress by design; email addresses never leave `userProfiles`.
- CSP gains scoped Firebase/Google origins and drops Trusted Types, because the Auth SDK injects `apis.google.com`. The app keeps zero DOM string sinks.
- Spark quotas are sufficient for a volunteer initiative, but heavy growth would need a plan upgrade or a backend migration.
- The static site remains fully usable when Firebase env vars are absent; sign-in simply reports that the service is not connected yet.
