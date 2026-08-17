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
 * WhatWeDo.jsx (assigns the variant per list position and controls the
 * touch pin via `pinned` / `onActivate`)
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
// Text alignment lives on the article: centered on mobile (stacked cards
// read as centered blocks), back to start-aligned on md+ for regular/lead.
const sizes = {
  lead: { tile: 'h-16 w-16', glyph: 'h-8 w-8', heading: 'text-h2', text: 'mt-4 md:mt-0' },
  full: { tile: 'h-14 w-14', glyph: 'h-7 w-7', heading: 'text-h2', text: 'mt-4' },
  regular: { tile: 'h-12 w-12', glyph: 'h-6 w-6', heading: 'text-h3', text: '' },
}

export default function WhatWeDoCard({ item, variant = 'regular', pinned = false, onActivate }) {
  const isLead = variant === 'lead'
  const isFull = variant === 'full'
  const size = sizes[variant] ?? sizes.regular

  // Touch-only activation: a tap asks the parent to pin this card (the hover
  // look). The parent unpins on any tap outside the cards - tapping this card
  // again keeps it pinned. Desktop keeps plain CSS `:hover` (never pinned).
  const handleTap = () => {
    if (onActivate && window.matchMedia('(hover: none)').matches) {
      onActivate()
    }
  }

  // Pinned classes are mutually exclusive with the resting base classes, so
  // only one set is emitted (avoids Tailwind order-dependent conflicts).
  const cardState = pinned ? '-translate-y-1 ring-1 ring-accent/20' : ''
  const tileState = pinned ? 'bg-primary text-background' : 'bg-primary/10 text-primary ring-1 ring-primary/10'

  return (
    <article
      data-wwd-card
      onClick={handleTap}
      className={`group h-full rounded-card bg-card p-6 shadow-card transition-[translate,box-shadow,ring-width,ring-color] duration-300 hover:-translate-y-1 hover:ring-1 hover:ring-accent/20 active:-translate-y-1 active:ring-1 active:ring-accent/20 ${cardState} ${
        isFull ? 'flex flex-col items-center text-center' : 'text-center md:text-start'
      } ${isLead ? 'md:flex md:items-start md:gap-6 md:p-8' : ''}`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-card transition-colors group-hover:bg-primary group-hover:text-background group-active:bg-primary group-active:text-background ${tileState} ${size.tile}`}
      >
        <Icon name={item.icon} className={size.glyph} />
      </span>
      <div className={`w-full ${size.text}`}>
        <h3 className={`mt-4 font-bold text-heading ${size.heading}`}>{item.title}</h3>
        <p className="mt-3 text-foreground/80">{item.description}</p>
      </div>
    </article>
  )
}
