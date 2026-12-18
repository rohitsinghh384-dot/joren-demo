import { useState } from 'react'
import { Badge, Button, Modal, useToast } from '../../components'
import { useStore } from '../../store/useStore'
import { formatYen } from '../../lib/format'
import type { Category } from '../../data/types'

const CATS: { id: Category; label: string }[] = [
  { id: 'mains', label: 'Mains' }, { id: 'sides', label: 'Sides' },
  { id: 'desserts', label: 'Desserts' }, { id: 'drinks', label: 'Drinks' },
]
const DIET = { vegetarian: 'Vegetarian', no_pork: 'No pork', no_alcohol: 'No alcohol' } as const

export function MenuTab() {
  const { state, toggleSoldOut } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')

  const submit = () => {
    setOpen(false); setText('')
    toast.show("Request sent — we'll update it within 24 hours", 'success')
  }

  return (
    <div className="ow-stack">
      <h1 className="ow-h1">Menu</h1>
      <div className="ow-card ow-info">
        <p className="small">Menu changes and translations are handled by Joren — included in your plan.</p>
        <span className="spacer" />
        <Button variant="secondary" onClick={() => setOpen(true)}>Request a change</Button>
      </div>
      {CATS.map((cat) => {
        const items = state.menu.filter((m) => m.category === cat.id)
        if (!items.length) return null
        return (
          <section key={cat.id} className="ow-card ow-card--flush">
            <h2 className="ow-h2 ow-card__pad">{cat.label}</h2>
            <ul className="ow-menulist">
              {items.map((m) => (
                <li key={m.id} className="ow-menuitem">
                  <span className="ow-emoji" aria-hidden="true">{m.emoji}</span>
                  <div className="ow-menuitem__text">
                    <div className="bold">{m.name.en} <span className="muted small">{m.name.ja}</span></div>
                    <div className="ow-tags">
                      {m.dietary.map((d) => <Badge key={d} tone="success">{DIET[d]}</Badge>)}
                      {m.allergens.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}
                      {m.spicy && <Badge tone="danger">Spicy</Badge>}
                    </div>
                  </div>
                  <div className="ow-price">{formatYen(m.priceJPY)}</div>
                  <div className="ow-switchrow">
                    <span className="small muted">Sold out</span>
                    <button
                      type="button" role="switch" aria-checked={m.soldOut} aria-label={`Sold out: ${m.name.en}`}
                      className={`ow-switch ${m.soldOut ? 'ow-switch--on' : ''}`}
                      onClick={() => toggleSoldOut(m.id)}
                    ><i /></button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <Modal open={open} onClose={() => setOpen(false)} title="Request a menu change">
        <label className="ow-field">
          <span>What should we change?</span>
          <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. New autumn set, price change, new photo" />
        </label>
        <div className="ow-modal-actions">
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!text.trim()} onClick={submit}>Send request</Button>
        </div>
      </Modal>
    </div>
  )
}
