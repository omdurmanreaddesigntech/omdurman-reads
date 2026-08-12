/**
 * WhatWeDoCard
 *
 * Purpose:
 * Presents one activity area of the initiative (icon + title + description).
 *
 * Why it exists:
 * The six activity areas share an identical visual format, so the card
 * keeps markup consistent and reads its icon straight from the data.
 *
 * Used by:
 * WhatWeDo.jsx
 *
 * Data:
 * Receives one item ({ id, title, description, icon }) from
 * initiative.whatWeDo.items (src/data/initiative.json). The icon key is
 * resolved by components/icons.jsx, which falls back to the book icon for
 * unknown keys.
 */
import Icon from './icons'

export default function WhatWeDoCard({ item }) {
  return (
    <article className="h-full rounded-card bg-card p-6 shadow-card">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-card bg-primary/10 text-primary">
        <Icon name={item.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-h3 font-bold text-foreground">{item.title}</h3>
      <p className="mt-3 text-foreground/80">{item.description}</p>
    </article>
  )
}
