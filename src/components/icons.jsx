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
 * `arrow-up` is a UI icon (BackToTop) added to the same map so the
 * component stays the single icon source.
 *
 * Used by:
 * WhatWeDoCard.jsx, Hero.jsx (both pass an icon key from the data).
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
