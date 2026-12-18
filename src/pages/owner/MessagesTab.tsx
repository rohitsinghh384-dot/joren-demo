import { useState } from 'react'
import { Button, Modal, useToast } from '../../components'
import { useStore } from '../../store/useStore'
import { campaignResults, segmentCounts } from '../../store/store'
import { OFFER_LABEL, OFFER_NAME } from '../../data/offers'
import { formatDate, formatPercent, formatYen } from '../../lib/format'
import type { Offer, SegmentId } from '../../data/types'
import { SEGMENT_LABEL } from './OverviewTab'

const SEGMENTS: SegmentId[] = ['all', 'regulars', 'lapsed', 'new', 'overseas']
const OFFERS: Offer[] = ['none', 'free_drink', 'yen_300', 'pct_10']
const TEMPLATES = [
  {
    id: 'sat', label: 'Saturday special', name: 'Saturday special',
    body: 'Hello from Shokudo Hinata! This Saturday our kitchen is serving a special set lunch made with seasonal Beppu vegetables. We would love to see you again.',
  },
  {
    id: 'rain', label: 'Rainy day', name: 'Rainy day',
    body: 'It is a rainy day in Kannawa, and Shokudo Hinata is warm and dry inside. Stop by for a hot bowl and something comforting. We are open as usual.',
  },
  {
    id: 'miss', label: 'We miss you', name: 'We miss you',
    body: 'Hello from Shokudo Hinata! It has been a while since your last visit and we miss you. Come back and see us soon, we would be happy to welcome you again.',
  },
]

export function MessagesTab() {
  const { state, sendCampaign } = useStore()
  const toast = useToast()
  const counts = segmentCounts(state)
  const [name, setName] = useState('')
  const [segment, setSegment] = useState<SegmentId>('all')
  const [offer, setOffer] = useState<Offer>('none')
  const [body, setBody] = useState('')
  const [confirm, setConfirm] = useState(false)

  const n = counts[segment].messageable
  const now = new Date()
  const thisMonth = state.campaigns.filter((c) => {
    const d = new Date(c.sentAt)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }).length
  const canSend = n > 0 && body.trim().length > 0
  const campaigns = [...state.campaigns].sort((a, b) => b.sentAt - a.sentAt)

  const doSend = () => {
    const c = sendCampaign({ name: name.trim() || 'Untitled message', segment, offer, body: body.trim() })
    setConfirm(false)
    setName(''); setBody(''); setOffer('none')
    toast.show(`Sent to ${c.recipientIds.length} customers`, 'success')
  }

  return (
    <div className="ow-stack">
      <h1 className="ow-h1">Messages</h1>
      <section className="ow-card ow-composer">
        <div className="ow-composer__form">
          <label className="ow-field">
            <span>Name (only you see this)</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Saturday special" />
          </label>
          <div className="ow-grid2">
            <label className="ow-field">
              <span>Audience</span>
              <select value={segment} onChange={(e) => setSegment(e.target.value as SegmentId)}>
                {SEGMENTS.map((s) => <option key={s} value={s}>{SEGMENT_LABEL[s]}</option>)}
              </select>
              <small className="muted">{n} customers can be messaged</small>
            </label>
            <label className="ow-field">
              <span>Offer</span>
              <select value={offer} onChange={(e) => setOffer(e.target.value as Offer)}>
                {OFFERS.map((o) => <option key={o} value={o}>{OFFER_NAME[o]}</option>)}
              </select>
            </label>
          </div>
          <div className="ow-field">
            <span>Templates</span>
            <div className="ow-chips">
              {TEMPLATES.map((t) => (
                <Button
                  key={t.id} variant="secondary"
                  onClick={() => { setBody(t.body); if (!name.trim()) setName(t.name) }}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>
          <label className="ow-field">
            <span>Message</span>
            <textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a short, friendly message" />
          </label>
          <p className={`small ${thisMonth >= 4 ? 'ow-warn' : 'muted'}`}>
            {thisMonth} messages sent this month — we recommend 4 or fewer so customers don't block you.
          </p>
          <div><Button disabled={!canSend} onClick={() => setConfirm(true)}>Send</Button></div>
        </div>
        <div className="ow-phone" aria-label="Preview">
          <div className="xs muted ow-phone__head">Preview — LINE</div>
          <div className="ow-phone__screen">
            <div className="ow-bubble">
              {body.trim() ? body : <span className="muted">Your message appears here.</span>}
              {offer !== 'none' && (
                <div className="ow-coupon">
                  <div className="xs bold">COUPON</div>
                  <div className="small bold">{OFFER_LABEL[offer].en}</div>
                  <div className="xs muted">Show the code to staff</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="ow-card ow-card--flush">
        <h2 className="ow-h2 ow-card__pad">Sent messages</h2>
        {campaigns.length === 0 ? <p className="ow-empty">No messages sent yet.</p> : (
          <div className="ow-tablewrap">
            <table className="ow-table">
              <thead>
                <tr>
                  <th>Message</th><th>Sent</th><th>Audience</th><th>Offer</th>
                  <th className="num">Sent</th><th className="num">Came back</th>
                  <th className="num">Return rate</th><th className="num">Sales</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => {
                  const r = campaignResults(state, c.id)
                  return (
                    <tr key={c.id}>
                      <td className="bold">{c.name}</td>
                      <td>{formatDate(c.sentAt)}</td>
                      <td>{SEGMENT_LABEL[c.segment]}</td>
                      <td>{OFFER_NAME[c.offer]}</td>
                      <td className="num">{r.sent}</td>
                      <td className="num">{r.cameBack}</td>
                      <td className="num">{formatPercent(r.returnRate)}</td>
                      <td className="num">{formatYen(r.salesJPY)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="ow-note ow-card__pad">
          Came back = customers who used this message's offer (or visited within 14 days when there was no offer).
        </p>
      </section>

      <Modal open={confirm} onClose={() => setConfirm(false)} title={`Send to ${n} customers by LINE or email?`}>
        <p className="muted small">Each customer gets this message on their own channel. This cannot be undone.</p>
        <div className="ow-modal-actions">
          <Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button onClick={doSend}>Send now</Button>
        </div>
      </Modal>
    </div>
  )
}
