import type { Allergen, Category, Dietary, MenuItem } from '../../data/types'

export type SectionId = 'popular' | Category
export const SECTIONS: SectionId[] = ['popular', 'mains', 'sides', 'desserts', 'drinks']

export interface Filters {
  diet: Dietary[]
  avoid: Allergen[]
}

export const noFilters: Filters = { diet: [], avoid: [] }
export const hasFilters = (f: Filters) => f.diet.length > 0 || f.avoid.length > 0

/** Filters combine with AND. */
export function matches(item: MenuItem, f: Filters): boolean {
  return f.diet.every((d) => item.dietary.includes(d)) && !f.avoid.some((a) => item.allergens.includes(a))
}

export function sectionItems(menu: MenuItem[], section: SectionId, f: Filters): MenuItem[] {
  return menu.filter((m) => (section === 'popular' ? !!m.popular : m.category === section) && matches(m, f))
}
