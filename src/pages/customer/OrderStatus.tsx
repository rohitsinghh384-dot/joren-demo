import { Link } from 'react-router-dom'
import type { AppState, Lang, Order } from '../../data/types'
import { Button } from '../../components'
import { formatYen } from '../../lib/format'
import { pick, t } from '../../i18n/strings'

export function OrderStatus({
  state, order, lang, onOrderMore,
}: { state: AppState; order: Order; lang: Lang; onOrderMore: () => void }) {
  const customer = order.customerId ? state.customers.find((c) => c.id === order.customerId) : undefined
  // A signup reward issued by approveOrder for this customer, created after this order.
  const issued =
    order.status === 'approved' && customer
      ? state.rewards.find((r) => r.customerId === customer.id && r.kind === 'signup' && r.issuedAt >= order.createdAt)
      : undefined
  const usedReward = order.rewardId ? state.rewards.find((r) => r.id === order.rewardId) : undefined

  return (
    <section className="cust-status" aria-live="polite">
      <h2 className="cust-status__title">{t(lang, 'status.title')} · {t(lang, 'header.table', { n: order.table })}</h2>

      {order.status === 'pending' && (
        <div className="cust-status__hero">
          <span className="cust-pulse" aria-hidden="true" />
          <p className="cust-status__main">{t(lang, 'status.pending')}</p>
          <p className="muted small">{t(lang, 'status.pendingHelp')}</p>
        </div>
      )}
      {order.status === 'approved' && (
        <div className="cust-status__hero cust-status__hero--ok">
          <span className="cust-check" aria-hidden="true">✓</span>
          <p className="cust-status__main">{t(lang, 'status.approved')}</p>
        </div>
      )}
      {order.status === 'rejected' && (
        <div className="cust-status__hero cust-status__hero--no">
          <p className="cust-status__main">{t(lang, 'status.rejected')}</p>
          {order.rejectReason && <p className="small">{t(lang, 'status.reason', { reason: order.rejectReason })}</p>}
        </div>
      )}

      {issued && customer && (
        <div className="cust-rewardcard">
          <p className="cust-rewardcard__title">🎁 {t(lang, customer.channel === 'line' ? 'status.rewardSent.line' : 'status.rewardSent.email')}</p>
          <p className="small muted">{pick(issued.label, lang)} · {issued.code}</p>
          <Link to={`/inbox?customer=${customer.id}`}>{t(lang, 'status.rewardLink')}</Link>
        </div>
      )}

      <div className="cust-summary card">
        <h3 className="cust-summary__title">{t(lang, 'status.summary')}</h3>
        <ul>
          {order.items.map((l) => {
            const item = state.menu.find((m) => m.id === l.menuItemId)
            return (
              <li key={l.menuItemId}>
                <span>{item ? `${item.emoji} ${pick(item.name, lang)}` : l.menuItemId} × {l.qty}</span>
                {l.note && <span className="muted small cust-block">“{l.note}”</span>}
              </li>
            )
          })}
        </ul>
        {usedReward && <p className="small">{t(lang, 'status.rewardUsed', { label: `${pick(usedReward.label, lang)} (${usedReward.code})` })}</p>}
        <p className="cust-cart__total"><span>{t(lang, 'cart.total')}</span><strong>{formatYen(order.totalJPY)}</strong></p>
      </div>

      <Button block onClick={onOrderMore}>{t(lang, 'status.orderMore')}</Button>
    </section>
  )
}
