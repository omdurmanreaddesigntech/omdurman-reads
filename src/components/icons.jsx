/**
 * Icon
 *
 * Purpose:
 * Renders a small inline SVG icon by a short name key. Each icon is drawn
 * as a 24x24 stroke path in `currentColor`, so any text color utility
 * applied to the parent styles it automatically.
 *
 * Why it exists:
 * The initiative content identifies its six areas by icon keys
 * (book, library, conversation, hands, pen, code). Keeping the SVG paths
 * in one map avoids an icon library dependency for six small icons, and
 * lets cards reference an icon by a plain string from the JSON data.
 * The remaining keys are UI icons added to the same map so the component
 * stays the single icon source: `arrow-up` (BackToTop), `chevron` (detail
 * and card links), plus the gallery/challenge affordances (calendar,
 * trophy, flame, camera, copy, check, close).
 *
 * Used by:
 * WhatWeDoCard.jsx, Hero.jsx (both pass an icon key from the data),
 * BackToTop.jsx, OfficeCard.jsx, OfficeDetail.jsx, LegalPage.jsx.
 *
 * Data:
 * `name`  -  one of the keys below; falls back to the book icon when the
 * key is unknown so a data typo never renders an empty card.
 *
 * Accessibility:
 * Icons here are decorative (aria-hidden, focusable=false)  -  the card
 * title already provides the accessible name.
 */
const icons = {
  book: (
    <>
      <path d="M12 6.5C10 5 6.8 4.3 4 4.8v14c2.8-.5 6 .2 8 1.7 2-1.5 5.2-2.2 8-1.7v-14c-2.8-.5-6 .2-8 1.7z" />
      <path d="M12 6.5v14" />
    </>
  ),
  library: (
    <>
      <path d="M6 6h3v14H6z" />
      <path d="M10 4h3v16h-3z" />
      <path d="M14 7h3v13h-3z" />
      <path d="M4 20h16" />
    </>
  ),
  conversation: (
    <>
      <path d="M4 13a8 8 0 0 1 16 0 8 8 0 0 1-8 8c-1.4 0-2.8-.3-4-1L4 21l1-4.4A7.9 7.9 0 0 1 4 13z" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </>
  ),
  hands: (
    <>
      <path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M10 10V4.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M13 10V5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6 7 7 0 0 1-7-7v-3a1.5 1.5 0 0 1 3 0" />
    </>
  ),
  pen: (
    <>
      <path d="M14.5 5.5l4 4L7 21H3v-4L14.5 5.5z" />
      <path d="M11.5 8.5l4 4" />
    </>
  ),
  code: (
    <>
      <path d="M8 8l-4 4 4 4" />
      <path d="M16 8l4 4-4 4" />
      <path d="M13 4l-2 16" />
    </>
  ),
  'arrow-up': (
    <>
      <path d="M12 19V5" />
      <path d="M5 12l7-7 7 7" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  calendar: (
    <>
      <path d="M7 3v3" />
      <path d="M17 3v3" />
      <path d="M5 8h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <path d="M4 12h16" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
      <path d="M8 5H5v2a3 3 0 0 0 3 3" />
      <path d="M16 5h3v2a3 3 0 0 1-3 3" />
      <path d="M12 13v4" />
      <path d="M10 17h4" />
      <path d="M8 21h8" />
    </>
  ),
  flame: (
    <>
      <path d="M12 21a5 5 0 0 0 5-5c0-4-5-9-5-9S7 12 7 16a5 5 0 0 0 5 5z" />
      <path d="M12 21a2 2 0 0 0 2-2c0-1.5-2-4-2-4s-2 2.5-2 4a2 2 0 0 0 2 2z" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  copy: (
    <>
      <path d="M9 9h10v11H9z" />
      <path d="M15 9V4H5v11h4" />
    </>
  ),
  check: <path d="M5 13l4 4L19 7" />,
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  medal: (
    <>
      <circle cx="12" cy="14" r="5" />
      <path d="M9 9L6 3h5l1 3 1-3h5l-3 6" />
      <path d="M12 12v2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />
    </>
  ),
}

export default function Icon({ name = 'book', className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {icons[name] ?? icons.book}
    </svg>
  )
}
