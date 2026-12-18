import type { AppState } from '../data/types'
import { customerStats } from '../store/store'

const esc = (v: string | number | null | undefined): string => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const iso = (ts: number | null): string => (ts ? new Date(ts).toISOString().slice(0, 10) : '')

export function customersToCsv(state: AppState): string {
  const header = [
    'Name', 'Channel', 'Email', 'Language', 'Visits', 'Total spend (JPY)',
    'First visit', 'Last visit', 'Marketing consent', 'Consent date', 'Joined',
  ]
  const rows = state.customers.map((c) => {
    const s = customerStats(state, c.id)
    return [
      c.displayName, c.channel, c.email ?? '', c.language, s.visits, s.spendJPY,
      iso(s.firstVisitAt), iso(s.lastVisitAt), c.marketingConsent ? 'yes' : 'no', iso(c.consentAt), iso(c.createdAt),
    ]
  })
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
}

/** Triggers a browser download of all customers as CSV (UTF-8 with BOM so Excel reads Japanese). */
export function downloadCustomersCsv(state: AppState, filename = 'joren-customers.csv'): void {
  const blob = new Blob(['﻿' + customersToCsv(state)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
