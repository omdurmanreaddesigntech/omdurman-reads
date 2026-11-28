# 04: Sudan-time Friday Window countdown and WhatsApp Check-In handoff

**What to build:** Add the live Friday Window (`نافذة الجمعة`) and Check-In workflow to `/challenge`. Saturday through Thursday, visitors see a live countdown to Friday `00:00` Sudan time (`Africa/Khartoum`, UTC+2) while keeping the Leaderboard readable. Every Friday (`00:00–23:59` Sudan time) when an active Round exists, the Check-In panel unlocks so Participants enter their display name, mark whether they finished the Weekly Book or enter their current page (`1..totalPages`), optionally add a short takeaway, preview the formatted Arabic message, copy it in one tap (with accessible inline confirmation and fallback), and open WhatsApp cleanly to send it to the initiative team.

**Blocked by:** 03: Reading Challenge page, Weekly Book progress, and Season Leaderboard.

**Status:** verified

- [x] Friday Window open/closed status and countdown compute strictly in `Africa/Khartoum` (`UTC+2`), transitioning accurately at Thursday/Friday and Friday/Saturday Sudan midnight regardless of the visitor's local device timezone.
- [x] Saturday–Thursday displays a clear closed state with a ticking countdown; Friday unlocks the Check-In card (or stays gracefully in upcoming mode if no active Round is published yet).
- [x] Toggling "أنهيت الكتاب" automatically sets page progress to the Weekly Book's `totalPages`; invalid empty names or out-of-range page numbers display clear Arabic inline validation messages.
- [x] Valid input renders a clean Arabic Check-In preview with one-tap copy (accessible inline confirmation, never `window.alert`, plus manual copy fallback if clipboard API is unavailable) and safe external WhatsApp share/community links.
- [x] Strict L1 CSP remains completely unchanged (`form-action 'none'`, `connect-src 'self'`, existing `script-src` hash intact).
- [x] Deterministic unit tests cover exact Sudan UTC+2 boundary timestamps, countdown math, validation, and message formatting; lint, tests, and build pass.
