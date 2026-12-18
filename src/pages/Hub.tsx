import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { Badge, Button, Logo, useToast } from '../components'
import { RESTAURANT_SLUG } from '../data/constants'
import { useStore } from '../store/useStore'
import './Hub.css'

const TABLES = [1, 2, 3, 4]

function TableQr({ table }: { table: number }) {
  const [src, setSrc] = useState('')
  const url = `${location.origin}/m/${RESTAURANT_SLUG}/${table}`
  useEffect(() => {
    let live = true
    QRCode.toDataURL(url, { margin: 1, width: 220, color: { dark: '#1F1B16', light: '#FFFFFF' } })
      .then((d) => live && setSrc(d))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [url])
  return (
    <div className="qr">
      {src ? <img src={src} width={110} height={110} alt={`QR code for table ${table}`} /> : <div className="qr__ph" />}
      <div className="qr__label">Table {table}</div>
      <a className="small" href={url} target="_blank" rel="noreferrer">Open link</a>
    </div>
  )
}

export function Hub() {
  const { state, resetDemo } = useStore()
  const toast = useToast()
  const pending = state.orders.filter((o) => o.status === 'pending').length

  return (
    <main className="hub">
      <header className="hub__head">
        <Logo size="lg" />
        <p className="hub__pitch">A QR menu and ordering site that builds your restaurant its own customer database.</p>
        <p className="muted small">
          Demo restaurant: {state.restaurant.name.ja} {state.restaurant.name.en} · {state.restaurant.area}. Everything runs in this
          browser and syncs live between tabs.
        </p>
      </header>

      <div className="hub__cards">
        <section className="card hub__card hub__card--wide">
          <h3>Customer view</h3>
          <p className="muted small">Scan with a phone, or open a table link. Order, sign up, and watch the status update live.</p>
          <div className="hub__qrs">
            {TABLES.map((n) => (
              <TableQr key={n} table={n} />
            ))}
          </div>
        </section>

        <section className="card hub__card">
          <h3>Staff tablet</h3>
          <p className="muted small">Confirm new orders with one tap. Keep this open in a second tab.</p>
          {pending > 0 && <Badge tone="warning">{pending} waiting</Badge>}
          <div className="spacer" />
          <Link to={`/staff/${RESTAURANT_SLUG}`} target="_blank" className="btn btn--primary btn--md hub__link">
            Open staff tablet
          </Link>
        </section>

        <section className="card hub__card">
          <h3>Owner dashboard</h3>
          <p className="muted small">Customers, campaigns, menu and plan. See who comes back.</p>
          <div className="spacer" />
          <Link to={`/owner/${RESTAURANT_SLUG}`} target="_blank" className="btn btn--primary btn--md hub__link">
            Open owner dashboard
          </Link>
        </section>
      </div>

      <footer className="hub__foot">
        <Link to="/inbox">Demo inbox: every message sent to customers</Link>
        <Button
          variant="secondary"
          onClick={() => {
            if (confirm('Reset all demo data? Orders, customers and messages go back to the starting point.')) {
              resetDemo()
              toast.show('Demo data reset', 'success')
            }
          }}
        >
          Reset demo data
        </Button>
      </footer>
    </main>
  )
}
