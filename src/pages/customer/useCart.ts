import { useCallback, useEffect, useState } from 'react'
import type { OrderLine } from '../../data/types'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown): void {
  try {
    if (value === null || value === undefined) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

/** Cart for one table, kept in sessionStorage so it survives a refresh and the /me round trip. */
export function useCart(table: number) {
  const key = `joren-cart-${table}`
  const [lines, setLines] = useState<OrderLine[]>(() => read<OrderLine[]>(key, []))
  useEffect(() => write(key, lines.length ? lines : null), [key, lines])

  const qtyOf = useCallback((id: string) => lines.find((l) => l.menuItemId === id)?.qty ?? 0, [lines])
  const setQty = useCallback((id: string, qty: number) => {
    setLines((ls) => {
      if (qty <= 0) return ls.filter((l) => l.menuItemId !== id)
      return ls.some((l) => l.menuItemId === id)
        ? ls.map((l) => (l.menuItemId === id ? { ...l, qty } : l))
        : [...ls, { menuItemId: id, qty }]
    })
  }, [])
  const add = useCallback((id: string) => {
    setLines((ls) =>
      ls.some((l) => l.menuItemId === id)
        ? ls.map((l) => (l.menuItemId === id ? { ...l, qty: l.qty + 1 } : l))
        : [...ls, { menuItemId: id, qty: 1 }],
    )
  }, [])
  const setNote = useCallback((id: string, note: string) => {
    setLines((ls) => ls.map((l) => (l.menuItemId === id ? { ...l, note } : l)))
  }, [])
  const clear = useCallback(() => setLines([]), [])
  return { lines, qtyOf, setQty, add, setNote, clear }
}

/** Current order id for this table, kept in sessionStorage so a refresh keeps the status view. */
export function useCurrentOrder(table: number) {
  const key = `joren-order-${table}`
  const [id, setId] = useState<string | null>(() => read<string | null>(key, null))
  const set = useCallback(
    (next: string | null) => {
      write(key, next)
      setId(next)
    },
    [key],
  )
  return [id, set] as const
}
