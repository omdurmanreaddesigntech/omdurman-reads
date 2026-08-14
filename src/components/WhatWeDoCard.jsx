/**
 * WhatWeDoCard
 *
 * Purpose:
 * Presents one activity area of the initiative (icon + title + description)
 * in one of three bento variants.
 *
 * Why it exists:
 * The six activity areas share the same parts, but the grid is deliberately
 * not a flat row of equal cards. `variant` sizes the card: `lead` opens the
 * grid as a wide horizontal card, `full` closes it as a centered full-width
 * card, and `regular` fills the middle at one-third width.
 *
 * Used by:
 * WhatWeDo.jsx (assigns the variant per list position)
 *
 * Data:
 * Receives one item ({ id, title, description, icon }) from
 * initiative.whatWeDo.items (src/data/initiative.json). The icon key is
 * resolved by components/icons.jsx, which falls back to the book icon for
 * unknown keys.
 */
import Icon from './icons'

// Size map per variant: tile, glyph, title, and text block. Kept together so
// the three variants stay proportional and the hover fill is identical.
const sizes = {
  lead: { tile: 'h-16 w-16', glyph: 'h-8 w-8', heading: 'text-h2', text: 'mt-4 text-start md:mt-0' },
  full: { tile: 'h-14 w-14', glyph: 'h-7 w-7', heading: 'text-h2', text: 'mt-4' },
  regular: { tile: 'h-12 w-12', glyph: 'h-6 w-6', heading: 'text-h3', text: '' },
}

export default function WhatWeDoCard({ item, variant = 'regular' }) {
  const isLead = variant === 'lead'
  const isFull = variant === 'full'
  const size = sizes[variant] ?? sizes.regular

  return (
    <article
      className={`group h-full rounded-card bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-accent/20 ${
        isLead ? 'md:flex md:items-start md:gap-6 md:p-8' : ''
      } ${isFull ? 'flex flex-col items-center text-center' : ''}`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-card bg-primary/10 text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-primary group-hover:text-background ${size.tile}`}
      >
        <Icon name={item.icon} className={size.glyph} />
      </span>
      <div className={`w-full ${size.text}`}>
        <h3 className={`mt-4 font-bold text-foreground ${size.heading}`}>{item.title}</h3>
        <p className="mt-3 text-foreground/80">{item.description}</p>
      </div>
    </article>
  )
}
