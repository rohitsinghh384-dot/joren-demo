import { useState, type ReactNode } from 'react'
import { Badge, Button } from '../../components'
import type { AppState, Order } from '../../data/types'
import { customerStats } from '../../store/store'
import { formatTime, formatYen, ordinal } from '../../lib/format'
import { ItemName } from './ItemName'

const REASONS = ['Sold out', 'Kitchen closed', 'Duplicate order', 'Other']
const LANG_BADGE = { en: 'EN', ja: 'JA', ko: 'KO', zh: 'ZH' } as const

function fmtElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

interface Props {
  order: Order
  state: AppState
  now: number
  flash: boolean
  leaving: boolean
  onApprove: (o: Order) => void
  onReject: (o: Order, reason: string) => void
}

export function OrderCard({ order, state, now, flash, leaving, onApprove, onReject }: Props) {
  const [picking, setPicking] = useState(false)
  const elapsed = now - order.createdAt
  const level = elapsed > 6 * 60_000 ? 'danger' : elapsed > 3 * 60_000 ? 'warn' : 'ok'
  const customer = order.customerId ? state.customers.find((c) => c.id === order.customerId) : null
  const reward = order.rewardId ? state.rewards.find((r) => r.id === order.rewardId) : null

  let who: ReactNode
  if (!customer) {
    who = <Badge tone="neutral">Guest</Badge>
  } else {
    const visits = customerStats(state, customer.id).visits
    const isLine = customer.channel === 'line'
    const visitText = visits > 0 ? `${ordinal(visits + 1)} visit` : isLine ? 'New customer' : 'new customer'
    who = (
      <>
        <Badge tone="neutral">
          {isLine && <span className="staff-dot" aria-hidden="true" />}
          {isLine ? 'LINE' : 'Email'}
        </Badge>
        <span className="staff-card__name">{customer.displayName}</span>
        <span className="staff-card__muted">{isLine || visits > 0 ? visitText : `· ${visitText}`}</span>
      </>
    )
  }

  return (
    <article className={`staff-card staff-card--${level}${flash ? ' staff-card--flash' : ''}${leaving ? ' staff-card--leaving' : ''}`}>
      <div className="staff-card__top">
        <h3 className="staff-card__table">Table {order.table}</h3>
        <div className="staff-card__time">
          <span className="staff-card__placed">Placed {formatTime(order.createdAt)}</span>
          <span className={`staff-card__timer staff-card__timer--${level}`} aria-label="Elapsed time">{fmtElapsed(elapsed)}</span>
        </div>
      </div>

      <div className="staff-card__who">
        {who}
        {order.language !== 'ja' && <Badge tone="accent">{LANG_BADGE[order.language]}</Badge>}
      </div>

      <ul className="staff-card__lines">
        {order.items.map((l, i) => {
          const item = state.menu.find((m) => m.id === l.menuItemId)
          return (
            <li key={i} className="staff-line">
              <span className="staff-line__qty">{l.qty} ×</span>
              <div className="staff-line__body">
                {item ? <ItemName item={item} /> : <span>{l.menuItemId}</span>}
                {l.note && <em className="staff-line__note">{l.note}</em>}
              </div>
            </li>
          )
        })}
      </ul>

      {reward && (
        <div className="staff-card__reward">
          Apply reward: <strong>{reward.label.en}</strong> · <span className="staff-card__code">{reward.code}</span>
        </div>
      )}

      <div className="staff-card__total"><span>Total</span><strong>{formatYen(order.totalJPY)}</strong></div>

      {picking ? (
        <div className="staff-reasons">
          <p className="staff-reasons__q">Reason for rejecting</p>
          <div className="staff-reasons__row">
            {REASONS.map((r) => (
              <Button key={r} variant="secondary" size="lg" onClick={() => onReject(order, r)}>{r}</Button>
            ))}
          </div>
          <Button variant="ghost" onClick={() => setPicking(false)}>Cancel</Button>
        </div>
      ) : (
        <div className="staff-card__actions">
          <Button size="lg" block onClick={() => onApprove(order)} disabled={leaving}>Approve</Button>
          <p className="staff-card__help">Then enter it into your till.</p>
          <Button variant="secondary" className="staff-card__reject" onClick={() => setPicking(true)} disabled={leaving}>Reject</Button>
        </div>
      )}
    </article>
  )
}
