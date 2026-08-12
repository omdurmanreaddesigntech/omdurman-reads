/**
 * SectionHeading
 *
 * Purpose:
 * Renders a consistent section heading treatment: a short amber rule above
 * an Arabic display heading.
 *
 * Why it exists:
 * Every content section shares this exact visual opener, so the heading
 * structure lives in one component instead of being repeated across
 * sections with slightly different markup.
 *
 * Used by:
 * About.jsx, Goals.jsx, WhatWeDo.jsx, Offices.jsx, Future.jsx, JoinUs.jsx
 *
 * Data:
 * `title`  -  the Arabic heading text, sourced from the section data files.
 * `className`  -  optional layout overrides from the caller.
 */
export default function SectionHeading({ title, className }) {
  return (
    <div className={className}>
      <span aria-hidden="true" className="mb-4 block h-1 w-12 rounded-full bg-accent" />
      <h2 className="text-h2 font-bold text-foreground">{title}</h2>
    </div>
  )
}
