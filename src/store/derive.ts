/** Pure derivations over orders/customers. No state, no side effects: shared by seed and selectors. */
import type { Customer, MenuItem, Order, OrderLine, SegmentId } from '../data/types'

export const DAY = 86_400_000

export interface CustomerStats {
  visits: number
  spendJPY: number
  firstVisitAt: number | null
  lastVisitAt: number | null
}

/** A visit happens when an order is approved. */
export const visitTime = (o: Order): number => o.approvedAt ?? o.createdAt

export function statsFrom(orders: Order[], customerId: string, at = Infinity): CustomerStats {
  let visits = 0
  let spendJPY = 0
  let first: number | null = null
  let last: number | null = null
  for (const o of orders) {
    if (o.customerId !== customerId || o.status !== 'approved') continue
    const t = visitTime(o)
    if (t > at) continue
    visits++
    spendJPY += o.totalJPY
    if (first === null || t < first) first = t
    if (last === null || t > last) last = t
  }
  return { visits, spendJPY, firstVisitAt: first, lastVisitAt: last }
}

export function inSegment(stats: CustomerStats, c: Customer, segment: SegmentId, at: number): boolean {
  switch (segment) {
    case 'all':
      return true
    case 'regulars':
      return stats.visits >= 3
    case 'lapsed':
      return stats.visits >= 1 && stats.lastVisitAt !== null && stats.lastVisitAt < at - 30 * DAY
    case 'new':
      return stats.firstVisitAt !== null && stats.firstVisitAt >= at - 30 * DAY
    case 'overseas':
      return c.language !== 'ja'
  }
}

/** Customers in a segment as of time `at` (only orders up to `at` count). */
export function segmentAt(
  customers: Customer[],
  orders: Order[],
  segment: SegmentId,
  at: number,
  messageableOnly: boolean,
): Customer[] {
  return customers.filter((c) => {
    if (c.createdAt > at) return false
    if (messageableOnly && !c.marketingConsent) return false
    return inSegment(statsFrom(orders, c.id, at), c, segment, at)
  })
}

export function calcTotal(menu: MenuItem[], items: OrderLine[]): number {
  let total = 0
  for (const l of items) {
    const m = menu.find((x) => x.id === l.menuItemId)
    if (m) total += m.priceJPY * l.qty
  }
  return total
}
