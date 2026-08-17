# Decisions Log

Why not what. Read before making any architectural/design decision that
touches these areas. Format per muaz-skill v4.4 memory-system.

---

### [D-00N] Keep navbar frosted-glass — MEDIUM anti-slop exception — 2026-08-16
Context : `anti_slop.py` flags `backdrop-blur-xl backdrop-saturate-150` on the
          navbar's scrolled state (GLASS_BLUR, MEDIUM). The default rule bans
          decorative backdrop-blur.
Chose   : Keep the glass; run the gate with `--fail-on HIGH` (this stays a
          documented MEDIUM exception, not a hidden violation).
Over    : Solid `bg-background` scrolled bar; translucent bar without blur.
Because : The design lock explicitly approves glass for the fixed header only
          (owner sign-off 2026-08-12, `.design-lock.md` "Motion" + "Layout"),
          so removing it would deviate from a locked decision to satisfy a
          generic rule. The tool has no allow-list mechanism, so the
          exception must live in this log.
Revisit : If the owner changes the header surface, or the lock's glass
          exemption is removed.

### [D-01N] Keep the theme-toggle hover/focus label chip — MEDIUM anti-slop exception — 2026-08-16
Context : `anti_slop.py` flags the toggle's state chip (`opacity-0` +
          `group-hover:opacity-100`) as HOVER_ONLY_REVEAL (MEDIUM).
Chose   : Keep the chip; document as a MEDIUM exception.
Over    : Removing the chip; making the label permanently visible.
Because : The chip reveals on BOTH hover and `group-focus-visible`, so it is
          not hover-only in practice — keyboard users get it on focus. The
          icon + `aria-pressed` + `aria-label` already carry state, making
          the chip a redundant-but-harmless reinforcement the owner wants.
Revisit : If the toggle is redesigned or the owner drops the chip.

### [D-02N] IntersectionObserver instead of scroll listeners — 2026-08-16
Context : Three `window.addEventListener('scroll', …)` callbacks (BackToTop
          visibility, navbar scrolled state, navbar scroll-spy) tripped
          SCROLL_LISTENER (HIGH).
Chose   : IO everywhere: a zero-size sentinel at the document top with a
          4px/600px root margin for the two booleans; a 40%-viewport band
          observer that re-derives the active section for the spy.
Over    : rAF-throttled scroll handlers; CSS `animation-timeline: scroll()`.
Because : IO is the sanctioned replacement (compositor-friendly, fires only
          on change, re-evaluates on resize so the old resize listener also
          disappeared). The 600px threshold is approximated by the sentinel
          root margin; the spy band preserves the old 40% probe-line rule.
Revisit : If a newer API (scroll-driven animations) becomes the accepted
          cross-browser pattern.

### [D-03N] property-specific transitions instead of `transition-all` — 2026-08-16
Context : Four `transition-all` utilities (GoalCard, WhatWeDoCard,
          OfficeDetail prev/next) tripped TRANSITION_ALL (HIGH).
Chose   : `transition-[transform,border-color,box-shadow]` (and the matching
          ring props on WhatWeDoCard).
Over    : Keeping `transition-all`.
Because : Transitioning the full property set is a perf/INP smell and the
          rule bans it; the explicit list covers exactly the properties the
          hover states change, so the animation is visually identical.
Revisit : None.

### [D-04N] About slab ink becomes a token (`on-panel-deep`) — 2026-08-16
Context : About.jsx hardcoded `text-white`/`bg-white/10`/`bg-white/30` on the
          theme-invariant deep panel, which violates the "design tokens ONLY
          in index.css" rule.
Chose   : New `--color-on-panel-deep: #ffffff` in `@theme` (theme-invariant,
          paired with `--color-panel-deep`); components reference it with
          opacity modifiers.
Over    : Keeping raw Tailwind white; reusing `--color-primary` (turns navy
          in the light theme and would break the slab's invariant white).
Because : The slab is deliberately white-on-deep in BOTH themes, so it needs
          its own invariant ink role rather than borrowing a theme-aware one.
Revisit : If the slab becomes theme-aware.

### [D-05N] ErrorBoundary restores the document title on recovery — 2026-08-16
Context : After a render error set the title, navigating home (landing page
          never sets a title) left "حدث خطأ غير متوقع" stuck in the tab.
Chose   : Capture the default title at module scope; on a fresh (keyed)
          boundary mount, reset the title if it still holds the error title.
Over    : Every page always setting its own title; never restoring.
Because : The keyed boundary means recovery is a fresh mount, and child
          title effects run before the boundary's own — so checking the
          current title avoids clobbering a page that set its own.
Revisit : If the landing page starts setting its own title.
