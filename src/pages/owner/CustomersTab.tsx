import { useEffect, useMemo, useState } from 'react'
import { Button, Chip } from '../../components'
import { useStore } from '../../store/useStore'
import { customerHistory, customerStats, segmentCounts, segmentMembers } from '../../store/store'
import { downloadCustomersCsv } from '../../lib/csv'
import { formatDate, formatYen, relativeTime } from '../../lib/format'
import type { AppState, Customer, SegmentId } from '../../data/types'
import { SEGMENT_LABEL } from './OverviewTab'

type SortKey = 'visits' | 'spend' | 'last'
const LANG_NAME = { en: 'English', ja: 'Japanese', ko: 'Korean', zh: 'Chinese' } as const
const SEGMENTS: SegmentId[] = ['all', 'regulars', 'lapsed', 'new', 'overseas']

function ChannelCell({ c }: { c: Customer }) {
  return (
    <span className="row">
      <i className="ow-dot" style={{ background: c.channel === 'line' ? 'var(--line-green)' : 'var(--muted)' }} />
      {c.channel === 'line' ? 'LINE' : 'Email'}
    </span>
  )
}

export function CustomersTab() {
  const { state } = useStore()
  const [segment, setSegment] = useState<SegmentId>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'last', dir: 'desc' })
  const [openId, setOpenId] = useState<string | null>(null)
  const counts = segmentCounts(state)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = segmentMembers(state, segment)
      .filter((c) => !q || c.displayName.toLowerCase().includes(q) || (c.email ?? '').toLowerCase().includes(q))
      .map((c) => ({ c, s: customerStats(state, c.id) }))
    const val = (r: (typeof list)[number]) =>
      sort.key === 'visits' ? r.s.visits : sort.key === 'spend' ? r.s.spendJPY : (r.s.lastVisitAt ?? -1)
    list.sort((a, b) => (sort.dir === 'asc' ? val(a) - val(b) : val(b) - val(a)))
    return list
  }, [state, segment, query, sort])

  const toggle = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))
  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : '')
  const ariaSort = (key: SortKey) => (sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')

  return (
    <div className="ow-stack">
      <div className="row">
        <h1 className="ow-h1">Customers</h1>
        <span className="spacer" />
        <Button variant="secondary" onClick={() => downloadCustomersCsv(state)}>Download CSV</Button>
      </div>
      <div className="ow-filters">
        <div className="ow-chips">
          {SEGMENTS.map((s) => (
            <Chip key={s} selected={segment === s} onClick={() => setSegment(s)}>
              {SEGMENT_LABEL[s]} · {counts[s].total}
            </Chip>
          ))}
        </div>
        <input
          type="search" className="ow-search" placeholder="Search name or email" aria-label="Search customers"
          value={query} onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <section className="ow-card ow-card--flush">
        <div className="ow-tablewrap">
          <table className="ow-table ow-table--click">
            <thead>
              <tr>
                <th>Name</th><th>Channel</th><th>Language</th>
                <th className="num" aria-sort={ariaSort('visits')}>
                  <button className="ow-sort" onClick={() => toggle('visits')}>Visits{arrow('visits')}</button>
                </th>
                <th className="num" aria-sort={ariaSort('spend')}>
                  <button className="ow-sort" onClick={() => toggle('spend')}>Total spend{arrow('spend')}</button>
                </th>
                <th aria-sort={ariaSort('last')}>
                  <button className="ow-sort" onClick={() => toggle('last')}>Last visit{arrow('last')}</button>
                </th>
                <th>Offers consent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, s }) => (
                <tr key={c.id} tabIndex={0} onClick={() => setOpenId(c.id)} onKeyDown={(e) => e.key === 'Enter' && setOpenId(c.id)}>
                  <td className="bold">{c.displayName}</td>
                  <td><ChannelCell c={c} /></td>
                  <td>{LANG_NAME[c.language]}</td>
                  <td className="num">{s.visits}</td>
                  <td className="num">{formatYen(s.spendJPY)}</td>
                  <td>{s.lastVisitAt ? relativeTime(s.lastVisitAt) : '—'}</td>
                  <td>{c.marketingConsent ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="ow-empty">No customers match.</p>}
      </section>

      {openId && <Drawer state={state} customerId={openId} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function Drawer({ state, customerId, onClose }: { state: AppState; customerId: string; onClose: () => void }) {
  const c = state.customers.find((x) => x.id === customerId)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  if (!c) return null
  const s = customerStats(state, c.id)
  const h = customerHistory(state, c.id)
  const orders = h.orders.filter((o) => o.status === 'approved')
  const rewardById = new Map(state.rewards.map((r) => [r.id, r]))

  return (
    <div className="ow-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="ow-drawer" role="dialog" aria-modal="true" aria-label={`Customer ${c.displayName}`}>
        <div className="row">
          <h2 className="ow-h2">{c.displayName}</h2>
          <span className="spacer" />
          <Button variant="ghost" onClick={onClose} aria-label="Close">✕</Button>
        </div>
        <div className="muted small row">
          <ChannelCell c={c} />{c.email && <span>· {c.email}</span>}<span>· {LANG_NAME[c.language]}</span>
        </div>
        <div className="ow-stats">
          <div><div className="ow-stat__v">{s.visits}</div><div className="xs muted">Visits</div></div>
          <div><div className="ow-stat__v">{formatYen(s.spendJPY)}</div><div className="xs muted">Total spend</div></div>
          <div><div className="ow-stat__v">{s.lastVisitAt ? relativeTime(s.lastVisitAt) : '—'}</div><div className="xs muted">Last visit</div></div>
        </div>
        <p className="small">
          Offers consent: <strong>{c.marketingConsent ? 'Yes' : 'No'}</strong>
          {c.consentAt ? ` (${formatDate(c.consentAt)})` : ''}
        </p>

        <h3 className="ow-h3">Order history</h3>
        {orders.length === 0 ? <p className="muted small">No visits yet.</p> : (
          <table className="ow-table ow-table--compact">
            <thead><tr><th>Date</th><th className="num">Items</th><th className="num">Total</th><th>Reward used</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{formatDate(o.approvedAt ?? o.createdAt)}</td>
                  <td className="num">{o.items.reduce((n, l) => n + l.qty, 0)}</td>
                  <td className="num">{formatYen(o.totalJPY)}</td>
                  <td>{o.rewardId ? (rewardById.get(o.rewardId)?.label.en ?? 'Yes') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h3 className="ow-h3">Rewards</h3>
        {h.rewards.length === 0 ? <p className="muted small">No rewards.</p> : (
          <table className="ow-table ow-table--compact">
            <thead><tr><th>Code</th><th>Reward</th><th>Status</th></tr></thead>
            <tbody>
              {h.rewards.map((r) => (
                <tr key={r.id}><td>{r.code}</td><td>{r.label.en}</td><td>{r.status === 'issued' ? 'Available' : 'Redeemed'}</td></tr>
              ))}
            </tbody>
          </table>
        )}

        <h3 className="ow-h3">Messages received</h3>
        {h.messages.length === 0 ? <p className="muted small">No messages.</p> : (
          <ul className="ow-msgs">
            {h.messages.map((m) => (
              <li key={m.id}>
                <div className="small bold">{m.subject}</div>
                <div className="xs muted">{formatDate(m.sentAt)} · {m.channel === 'line' ? 'LINE' : 'Email'}</div>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  )
}
