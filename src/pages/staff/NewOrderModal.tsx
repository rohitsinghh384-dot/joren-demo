import { useMemo, useState } from 'react'
import { Button, Modal } from '../../components'
import { CATEGORIES } from '../../data/constants'
import type { Customer } from '../../data/types'
import { formatYen } from '../../lib/format'
import { searchCustomers } from '../../store/store'
import { useStore } from '../../store/useStore'
import { ItemName } from './ItemName'

const CAT_LABEL = { mains: 'Mains', sides: 'Sides', desserts: 'Desserts', drinks: 'Drinks' } as const

interface Props {
  open: boolean
  onClose: () => void
  onPlaced: (table: number) => void
}

export function NewOrderModal({ open, onClose, onPlaced }: Props) {
  const { state, placeOrder, approveOrder } = useStore()
  const [table, setTable] = useState(1)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<Customer | null>(null)

  const matches = useMemo(() => (picked ? [] : searchCustomers(state, query).slice(0, 5)), [state, query, picked])
  const lines = Object.entries(qty).filter(([, n]) => n > 0)
  const total = lines.reduce((s, [id, n]) => s + n * (state.menu.find((m) => m.id === id)?.priceJPY ?? 0), 0)

  const bump = (id: string, d: number) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }))
  const reset = () => { setTable(1); setQty({}); setQuery(''); setPicked(null) }
  const close = () => { reset(); onClose() }

  const submit = () => {
    if (lines.length === 0) return
    const order = placeOrder({
      table,
      items: lines.map(([menuItemId, q]) => ({ menuItemId, qty: q })),
      customerId: picked?.id ?? null,
      language: picked?.language ?? 'ja',
      source: 'staff',
    })
    approveOrder(order.id)
    onPlaced(table)
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={close} title="New order for a customer">
      <div className="staff-new">
        <label className="staff-field">
          <span>Table</span>
          <select value={table} onChange={(e) => setTable(Number(e.target.value))}>
            {Array.from({ length: state.restaurant.tables }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>Table {n}</option>
            ))}
          </select>
        </label>

        {CATEGORIES.map((cat) => {
          const items = state.menu.filter((m) => m.category === cat)
          if (items.length === 0) return null
          return (
            <section key={cat} className="staff-new__cat">
              <h4>{CAT_LABEL[cat]}</h4>
              <div className="staff-new__grid">
                {items.map((m) => {
                  const n = qty[m.id] ?? 0
                  return (
                    <div key={m.id} className={`staff-pick${n > 0 ? ' staff-pick--on' : ''}${m.soldOut ? ' staff-pick--out' : ''}`}>
                      <button
                        type="button"
                        className="staff-pick__main"
                        disabled={m.soldOut}
                        onClick={() => bump(m.id, 1)}
                        aria-label={`Add ${m.name.en}`}
                      >
                        <ItemName item={m} />
                        <span className="staff-pick__price">{m.soldOut ? 'Sold out' : formatYen(m.priceJPY)}</span>
                      </button>
                      {n > 0 && (
                        <div className="staff-stepper">
                          <button type="button" onClick={() => bump(m.id, -1)} aria-label={`Remove one ${m.name.en}`}>−</button>
                          <span>{n}</span>
                          <button type="button" onClick={() => bump(m.id, 1)} aria-label={`Add one ${m.name.en}`}>+</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}

        <section className="staff-new__cust">
          <h4>Customer (optional)</h4>
          {picked ? (
            <div className="staff-new__picked">
              <span>{picked.displayName} · {picked.channel === 'line' ? 'LINE' : 'Email'}</span>
              <Button variant="ghost" onClick={() => { setPicked(null); setQuery('') }}>Change</Button>
            </div>
          ) : (
            <>
              <input
                className="staff-input"
                type="search"
                placeholder="Search by name or email, or leave as guest"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {matches.map((c) => (
                <button key={c.id} type="button" className="staff-new__match" onClick={() => setPicked(c)}>
                  <strong>{c.displayName}</strong>
                  <span>{c.email ?? 'LINE'}</span>
                </button>
              ))}
              {query.trim() && matches.length === 0 && <p className="staff-card__muted">No match. Order will be placed as Guest.</p>}
            </>
          )}
        </section>

        <div className="staff-new__foot">
          <strong>{formatYen(total)}</strong>
          <Button variant="secondary" size="lg" onClick={close}>Cancel</Button>
          <Button size="lg" onClick={submit} disabled={lines.length === 0}>Place &amp; approve</Button>
        </div>
      </div>
    </Modal>
  )
}
