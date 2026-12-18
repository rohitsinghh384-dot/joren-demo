import type { MenuItem } from '../../data/types'

/** Japanese first (18px/500), English small and muted below. */
export function ItemName({ item }: { item: MenuItem }) {
  return (
    <span className="staff-item">
      <span className="staff-item__ja">{item.name.ja}</span>
      <span className="staff-item__en">{item.name.en}</span>
    </span>
  )
}
