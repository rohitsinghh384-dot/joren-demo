import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Chip, Logo } from '../components'
import { useStore } from '../store/useStore'
import { formatDateTime, relativeTime } from '../lib/format'
import type { Channel } from '../data/types'
import './Inbox.css'

type Filter = 'all' | Channel

export function Inbox() {
  const { state } = useStore()
  const [filter, setFilter] = useState<Filter>('all')

  const rows = useMemo(() => {
    const byId = new Map(state.customers.map((c) => [c.id, c]))
    return state.outbox
      .filter((m) => filter === 'all' || m.channel === filter)
      .sort((a, b) => b.sentAt - a.sentAt)
      .map((m) => ({ m, customer: byId.get(m.customerId) }))
  }, [state.outbox, state.customers, filter])

  return (
    <main className="inbox">
      <header className="inbox__head">
        <Link to="/" className="inbox__back"><Logo /></Link>
        <h2>Demo inbox</h2>
        <p className="muted small">Every email and LINE message the system has sent to customers (simulated), newest first.</p>
        <div className="row inbox__filters">
          {(['all', 'line', 'email'] as Filter[]).map((f) => (
            <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'line' ? 'LINE' : 'Email'}
            </Chip>
          ))}
          <span className="muted small">{rows.length} messages</span>
        </div>
      </header>

      <ul className="inbox__list">
        {rows.map(({ m, customer }) => (
          <li key={m.id} className={`msg msg--${m.channel}`}>
            <div className="msg__meta">
              <Badge tone={m.channel === 'line' ? 'line' : 'neutral'}>{m.channel === 'line' ? 'LINE' : 'Email'}</Badge>
              <span className="bold small">To: {customer?.displayName ?? 'Unknown'}</span>
              {customer?.email && <span className="muted xs">{customer.email}</span>}
              <span className="spacer" />
              <span className="muted xs" title={formatDateTime(m.sentAt)}>{relativeTime(m.sentAt)}</span>
            </div>
            {m.channel === 'line' ? (
              <div className="bubble">{m.body}</div>
            ) : (
              <div className="mail">
                <div className="mail__subject">{m.subject}</div>
                <div className="mail__body">{m.body}</div>
              </div>
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="muted">No messages yet.</li>}
      </ul>
    </main>
  )
}
