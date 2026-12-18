import { Link } from 'react-router-dom'
import type { AppState, Customer, Lang } from '../../data/types'
import { LANG_LABEL } from '../../data/constants'
import { Badge, Button } from '../../components'
import { customerHistory, customerStats } from '../../store/store'
import { formatDate, formatDateTime, formatYen } from '../../lib/format'
import { pick, t } from '../../i18n/strings'

interface Props {
  state: AppState
  customer: Customer | null
  lang: Lang
  menuHref: string
  onSignUp: () => void
  onSignOut: () => void
}

export function Profile({ state, customer, lang, menuHref, onSignUp, onSignOut }: Props) {
  if (!customer) {
    return (
      <section className="cust-profile">
        <Link to={menuHref} className="cust-back">‹ {t(lang, 'me.back')}</Link>
        <h2>{t(lang, 'me.guestTitle')}</h2>
        <p className="muted">{t(lang, 'me.guestSub')}</p>
        <Button block onClick={onSignUp}>{t(lang, 'me.signUp')}</Button>
      </section>
    )
  }
  const stats = customerStats(state, customer.id)
  const hist = customerHistory(state, customer.id)
  return (
    <section className="cust-profile">
      <Link to={menuHref} className="cust-back">‹ {t(lang, 'me.back')}</Link>
      <h2>{t(lang, 'me.title')}</h2>

      <div className="card cust-card">
        <dl className="cust-dl">
          <dt>{t(lang, 'me.name')}</dt><dd>{customer.displayName}</dd>
          <dt>{t(lang, 'me.channel')}</dt>
          <dd>
            <Badge tone={customer.channel === 'line' ? 'line' : 'neutral'}>{t(lang, `me.channel.${customer.channel}`)}</Badge>
            {customer.email && <span className="muted small"> {customer.email}</span>}
          </dd>
          <dt>{t(lang, 'me.language')}</dt><dd>{LANG_LABEL[customer.language]}</dd>
        </dl>
        <div className="cust-stats">
          <div><span className="cust-stats__n">{stats.visits}</span><span className="muted small">{t(lang, 'me.visits')}</span></div>
          <div><span className="cust-stats__n">{formatYen(stats.spendJPY)}</span><span className="muted small">{t(lang, 'me.spend')}</span></div>
        </div>
      </div>

      <h3>{t(lang, 'me.rewards')}</h3>
      {hist.rewards.length === 0 ? <p className="muted">{t(lang, 'me.noRewards')}</p> : (
        <ul className="cust-list">
          {hist.rewards.map((r) => (
            <li key={r.id} className="card cust-card cust-list__row">
              <div>
                <p className="bold">{pick(r.label, lang)}</p>
                <p className="muted small">{t(lang, 'me.code')}: <code>{r.code}</code></p>
              </div>
              <Badge tone={r.status === 'issued' ? 'success' : 'neutral'}>{t(lang, r.status === 'issued' ? 'me.issued' : 'me.redeemed')}</Badge>
            </li>
          ))}
        </ul>
      )}

      <h3>{t(lang, 'me.history')}</h3>
      {hist.orders.length === 0 ? <p className="muted">{t(lang, 'me.noOrders')}</p> : (
        <ul className="cust-list">
          {hist.orders.map((o) => (
            <li key={o.id} className="card cust-card cust-list__row">
              <div>
                <p className="bold">{formatDate(o.createdAt, lang)} · {t(lang, 'header.table', { n: o.table })}</p>
                <p className="muted small">
                  {o.items.map((l) => `${pick(state.menu.find((m) => m.id === l.menuItemId)?.name ?? { en: '?', ja: '?', ko: '?', zh: '?' }, lang)} ×${l.qty}`).join(', ')}
                </p>
              </div>
              <div className="cust-list__side">
                <strong>{formatYen(o.totalJPY)}</strong>
                <Badge tone={o.status === 'approved' ? 'success' : o.status === 'rejected' ? 'danger' : 'warning'}>{t(lang, `me.status.${o.status}`)}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3>{t(lang, 'me.messages')}</h3>
      {hist.messages.length === 0 ? <p className="muted">{t(lang, 'me.noMessages')}</p> : (
        <ul className="cust-list">
          {hist.messages.map((m) => (
            <li key={m.id} className="card cust-card">
              <p className="bold">{m.subject}</p>
              <p className="small cust-pre">{m.body}</p>
              <p className="muted xs">{formatDateTime(m.sentAt, lang)}</p>
            </li>
          ))}
        </ul>
      )}

      <Button variant="secondary" block onClick={onSignOut}>{t(lang, 'me.signOut')}</Button>
    </section>
  )
}
