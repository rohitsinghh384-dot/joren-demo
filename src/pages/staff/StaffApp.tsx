import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Logo, useToast } from '../../components'
import type { Order } from '../../data/types'
import { formatTime, formatYen } from '../../lib/format'
import { useStore } from '../../store/useStore'
import { NewOrderModal } from './NewOrderModal'
import { OrderCard } from './OrderCard'
import { beep, unlockAudio } from './sound'
import './StaffApp.css'

export function StaffApp() {
  const { state, approveOrder, rejectOrder } = useStore()
  const toast = useToast()
  const [now, setNow] = useState(() => Date.now())
  const [sound, setSound] = useState(false)
  const [leaving, setLeaving] = useState<Set<string>>(new Set())
  const [flash, setFlash] = useState<Set<string>>(new Set())
  const [modal, setModal] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const pending = state.orders.filter((o) => o.status === 'pending').sort((a, b) => a.createdAt - b.createdAt)
  const approved = state.orders
    .filter((o) => o.status === 'approved')
    .sort((a, b) => (b.approvedAt ?? b.createdAt) - (a.approvedAt ?? a.createdAt))
    .slice(0, 10)

  // Detect newly arrived pending orders (anything not present on first render).
  const seen = useRef<Set<string> | null>(null)
  const soundRef = useRef(sound)
  soundRef.current = sound
  const pendingKey = pending.map((o) => o.id).join(',')
  useEffect(() => {
    const ids = pendingKey ? pendingKey.split(',') : []
    if (seen.current === null) {
      seen.current = new Set(ids)
      return
    }
    const known = seen.current
    const fresh = ids.filter((id) => !known.has(id))
    if (fresh.length === 0) return
    fresh.forEach((id) => known.add(id))
    setFlash((f) => new Set([...f, ...fresh]))
    if (soundRef.current) beep()
    setTimeout(() => setFlash((f) => new Set([...f].filter((id) => !fresh.includes(id)))), 2000)
  }, [pendingKey])

  const toggleSound = () => {
    if (!sound) {
      unlockAudio()
      setSound(true)
      beep()
    } else setSound(false)
  }

  const animateOut = (id: string, then: () => void) => {
    setLeaving((s) => new Set(s).add(id))
    setTimeout(() => {
      then()
      setLeaving((s) => {
        const n = new Set(s)
        n.delete(id)
        return n
      })
    }, 280)
  }

  const onApprove = (o: Order) => {
    if (leaving.has(o.id)) return
    animateOut(o.id, () => {
      approveOrder(o.id)
      toast.show(`Table ${o.table} approved — enter it into your till`, 'success')
    })
  }
  const onReject = (o: Order, reason: string) => {
    if (leaving.has(o.id)) return
    animateOut(o.id, () => {
      rejectOrder(o.id, reason)
      toast.show(`Table ${o.table} rejected (${reason})`)
    })
  }

  return (
    <div className="staff">
      <header className="staff-header">
        <Logo />
        <h1 className="staff-header__title">Shokudo Hinata · Staff tablet</h1>
        <div className="staff-header__right">
          <Badge tone={pending.length ? 'accent' : 'neutral'}>{pending.length} pending</Badge>
          <button type="button" className="staff-sound" onClick={toggleSound} aria-pressed={sound}>
            Sound {sound ? 'on' : 'off'}
          </button>
          <span className="staff-clock">{formatTime(now)}</span>
        </div>
      </header>

      <div className="staff-main">
        <main className="staff-col">
          <h2 className="staff-h2">New orders ({pending.length})</h2>
          {pending.length === 0 ? (
            <div className="staff-empty">No new orders. New orders appear here automatically.</div>
          ) : (
            pending.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                state={state}
                now={now}
                flash={flash.has(o.id)}
                leaving={leaving.has(o.id)}
                onApprove={onApprove}
                onReject={onReject}
              />
            ))
          )}
        </main>

        <aside className="staff-side">
          <Button variant="secondary" size="lg" block className="staff-newbtn" onClick={() => setModal(true)}>
            + New order for a customer
          </Button>
          <h2 className="staff-h2">Approved recently</h2>
          {approved.length === 0 ? (
            <p className="staff-card__muted">Nothing approved yet.</p>
          ) : (
            <ul className="staff-recent">
              {approved.map((o) => {
                const c = o.customerId ? state.customers.find((x) => x.id === o.customerId) : null
                return (
                  <li key={o.id} className="staff-recent__row">
                    <div>
                      <strong>Table {o.table}</strong>
                      <span className="staff-card__muted"> · {formatTime(o.approvedAt ?? o.createdAt)}</span>
                      <div className="staff-card__muted">{c ? c.displayName : 'Guest'}</div>
                    </div>
                    <div className="staff-recent__right">
                      <strong>{formatYen(o.totalJPY)}</strong>
                      {o.rewardId && <span className="staff-tag">reward applied</span>}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>
      </div>

      <NewOrderModal
        open={modal}
        onClose={() => setModal(false)}
        onPlaced={(t) => toast.show(`Table ${t} order placed and approved — enter it into your till`, 'success')}
      />
    </div>
  )
}
