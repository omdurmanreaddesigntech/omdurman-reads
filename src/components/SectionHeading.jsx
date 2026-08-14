/**
 * SectionHeading
 *
 * Purpose:
 * Renders a consistent section heading: an Arabic display heading (h2).
 *
 * Why it exists:
 * Every content section shares this exact visual opener, so the heading
 * structure lives in one component instead of being repeated across
 * sections with slightly different markup.
 *
 * Used by:
 * Vision.jsx, Goals.jsx, WhatWeDo.jsx, Offices.jsx, Future.jsx, JoinUs.jsx
 * (About.jsx renders its own heading inside the deep-teal panel).
 *
 * Data:
 * `title`  -  the Arabic heading text, sourced from the section data files.
 * `className`  -  optional layout overrides from the caller.
 *
 * Note:
 * The accent rule above the heading was removed across all sections per
 * owner request (2026-08-13); Goals and Vision had already dropped it.
 */
export default function SectionHeading({ title, className }) {
  return (
    <div className={className}>
      <h2 className="text-h2 font-bold text-foreground">{title}</h2>
    </div>
  )
}
