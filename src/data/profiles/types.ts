import type { MenuItem, Offer, Restaurant, SegmentId } from '../types'

/** Everything that makes one demo restaurant different: its record, menu, seed shape and owner templates. */
export interface Profile {
  /** Short owner-facing kind, shown on the hub switcher ("Restaurant", "Cafe"). */
  kind: string
  restaurant: () => Restaurant
  buildMenu: () => MenuItem[]
  seed: {
    /** Visit times: an early slot (lunch / morning) or a late slot (dinner / afternoon), hours inclusive. */
    early: [number, number]
    late: [number, number]
    earlyShare: number
    /** Alcoholic drinks are only ordered from this hour. */
    alcoholFrom: number
    /** Per person: main picked from these ids (repeat an id to weight it). */
    mainWeights: string[]
    mainChance: number
    sideChance: number
    dessertChance: number
    drinkChance: number
    notes: string[]
    campaigns: { id: string; name: string; segment: SegmentId; offer: Offer; body: string; daysAgo: number; responseRate: number }[]
  }
  /** Owner message templates in the Messages tab. */
  templates: { id: string; label: string; name: string; body: string }[]
}
