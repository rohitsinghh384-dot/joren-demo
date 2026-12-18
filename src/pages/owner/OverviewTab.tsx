import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { campaignResults, kpis, weeklyVisits } from '../../store/store'
import { formatDate, formatPercent, formatYen } from '../../lib/format'

export const SEGMENT_LABEL = {
  all: 'All customers',
  regulars: 'Regulars (3+ visits)',
  lapsed: 'Lapsed (30+ days)',
  new: 'New (30 days)',
  overseas: 'Overseas',
} as const

function niceStep(max: number): number {
  const rough = Math.max(max, 1) / 4
  const pow = Math.pow(10, Math.floor(Math.log10(rough)))
  for (const m of [1, 2, 5, 10]) if (m * pow >= rough) return m * pow
  return 10 * pow
}

const W = 720
const H = 300
const M = { l: 40, r: 8, t: 28, b: 30 }

function WeeklyChart() {
  const { state } = useStore()
  const [hover, setHover] = useState<number | null>(null)
  const data = weeklyVisits(state, 8)
  const maxTotal = Math.max(...data.map((d) => d.newVisits + d.returningVisits), 1)
  const step = niceStep(maxTotal)
  const top = Math.ceil(maxTotal / step) * step
  const ticks: number[] = []
  for (let v = 0; v <= top; v += step) ticks.push(v)
  const iw = W - M.l - M.r
  const ih = H - M.t - M.b
  const slot = iw / data.length
  const bw = slot * 0.6
  const y = (v: number) => M.t + ih - (v / top) * ih
  const gap = 2

  return (
    <div className="ow-chart">
      <div className="ow-legend" aria-hidden="true">
        <span><i style={{ background: 'var(--series-return)' }} />Returning</span>
        <span><i style={{ background: 'var(--series-new)' }} />New</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stacked bars of new and returning visits per week, last 8 weeks">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" />
            <text x={M.l - 8} y={y(v)} textAnchor="end" dominantBaseline="middle" className="ow-svg-muted">{v}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = M.l + slot * i + (slot - bw) / 2
          const total = d.newVisits + d.returningVisits
          const hRet = (d.returningVisits / top) * ih
          const hNew = (d.newVisits / top) * ih
          const yRet = M.t + ih - hRet
          const yNew = yRet - hNew
          return (
            <g key={d.weekStart} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={M.l + slot * i} y={M.t} width={slot} height={ih} fill="transparent" />
              {d.returningVisits > 0 && (
                <rect x={x} y={yRet} width={bw} height={hRet} fill="var(--series-return)" />
              )}
              {d.newVisits > 0 && (
                <rect
                  x={x} y={yNew} width={bw}
                  height={Math.max(hNew - (d.returningVisits > 0 ? gap : 0), 0)}
                  fill="var(--series-new)"
                />
              )}
              <text x={x + bw / 2} y={y(total) - 6} textAnchor="middle" className="ow-svg-ink">{total}</text>
              <text x={x + bw / 2} y={H - 10} textAnchor="middle" className="ow-svg-muted">{formatDate(d.weekStart)}</text>
            </g>
          )
        })}
      </svg>
      {hover !== null && (
        <div className="ow-tip" style={{ left: `${((M.l + slot * hover + slot / 2) / W) * 100}%` }}>
          <div className="bold">Week of {formatDate(data[hover].weekStart)}</div>
          <div>New: {data[hover].newVisits}</div>
          <div>Returning: {data[hover].returningVisits}</div>
        </div>
      )}
    </div>
  )
}

function Tile({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div className="ow-card ow-tile">
      <div className="ow-tile__label">{label}</div>
      <div className="ow-tile__value">{value}</div>
      <div className="ow-tile__cap">{caption}</div>
    </div>
  )
}

export function OverviewTab() {
  const { state } = useStore()
  const k = kpis(state)
  const weeks = weeklyVisits(state, 8).slice(-4)
  const ret = weeks.reduce((s, w) => s + w.returningVisits, 0)
  const all = weeks.reduce((s, w) => s + w.newVisits + w.returningVisits, 0)
  const campaigns = [...state.campaigns].sort((a, b) => b.sentAt - a.sentAt)

  return (
    <div className="ow-stack">
      <h1 className="ow-h1">Overview</h1>
      <div className="ow-kpis">
        <Tile label="Customers in database" value={String(k.customers)} caption="People who signed up by LINE or email." />
        <Tile label="Sign-up rate (30 days)" value={formatPercent(k.signupRate30d)} caption="Share of visits that came from a signed-up customer." />
        <Tile label="Return visits (30 days)" value={String(k.returnVisits30d)} caption="Visits by customers who had been here before." />
        <Tile label="Sales from return visits (30 days)" value={formatYen(k.returnSalesJPY30d)} caption="What returning customers spent in the last 30 days." />
      </div>

      <section className="ow-card">
        <h2 className="ow-h2">Visits per week — new vs returning</h2>
        <WeeklyChart />
        <p className="ow-caption">
          {all === 0
            ? 'No visits in the last 4 weeks yet.'
            : `${formatPercent(ret / all)} of visits in the last 4 weeks were from returning customers (${ret} of ${all}).`}
        </p>
      </section>

      <section className="ow-card ow-card--flush">
        <h2 className="ow-h2 ow-card__pad">Recent messages</h2>
        {campaigns.length === 0 ? (
          <p className="ow-empty">No messages sent yet.</p>
        ) : (
          <div className="ow-tablewrap">
            <table className="ow-table">
              <thead>
                <tr>
                  <th>Message</th><th>Sent</th><th>Audience</th>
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
      </section>
    </div>
  )
}
