import type { Lang } from '../data/types'
import { t } from '../i18n/strings'

export const formatYen = (n: number): string => `¥${Math.round(n).toLocaleString('en-US')}`

/** Static demo rates (JPY -> currency). */
export const RATES = { USD: 0.0066, KRW: 9.2, TWD: 0.21 } as const

/** "approx. $8.45" for en/ko/zh; null for ja. Label is localised via the customer strings. */
export function approxPrice(jpy: number, lang: Lang): string | null {
  switch (lang) {
    case 'en':
      return `${t(lang, 'common.approx')} $${(jpy * RATES.USD).toFixed(2)}`
    case 'ko':
      return `${t(lang, 'common.approx')} ₩${(Math.round((jpy * RATES.KRW) / 10) * 10).toLocaleString('en-US')}`
    case 'zh':
      return `${t(lang, 'common.approx')} NT$${Math.round(jpy * RATES.TWD).toLocaleString('en-US')}`
    default:
      return null
  }
}

/** "3 minutes ago", "2 days ago", "just now". Defaults to English (owner/staff UI). */
export function relativeTime(ts: number, lang: Lang = 'en', now: number = Date.now()): string {
  const sec = Math.round((ts - now) / 1000)
  const abs = Math.abs(sec)
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
  if (abs < 45) return lang === 'en' ? 'just now' : rtf.format(0, 'second')
  if (abs < 3600) return rtf.format(Math.round(sec / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(sec / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(sec / 86400), 'day')
  return rtf.format(Math.round(sec / (86400 * 30)), 'month')
}

const LOCALE: Record<Lang, string> = { en: 'en-GB', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-TW' }

export const formatDate = (ts: number, lang: Lang = 'en'): string =>
  new Date(ts).toLocaleDateString(LOCALE[lang], { month: 'short', day: 'numeric' })

export const formatDateTime = (ts: number, lang: Lang = 'en'): string =>
  new Date(ts).toLocaleString(LOCALE[lang], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatTime = (ts: number, lang: Lang = 'en'): string =>
  new Date(ts).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' })

export const formatPercent = (ratio: number): string => `${Math.round(ratio * 100)}%`

export const ordinal = (n: number): string => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}
