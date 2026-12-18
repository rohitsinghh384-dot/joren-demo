/**
 * Joren store: one AppState object persisted in localStorage (`joren-demo-v1`), synced across tabs via the
 * `storage` event and BroadcastChannel('joren'). All writes go through the actions below.
 *
 * ACTIONS (exported as individual functions and as the `actions` object)
 *   placeOrder(input: { table: number; items: OrderLine[]; customerId: string | null; language: Lang;
 *                       rewardId?: string; source?: 'web' | 'staff' }): Order          // creates a PENDING order
 *   approveOrder(orderId: string): { order: Order; issuedReward: Reward | null } | null // redeems used reward; first approved
 *                                                       // order + consent => signup reward + outbox message
 *   rejectOrder(orderId: string, reason: string): Order | null
 *   signUpLine(language: Lang): Customer                // mock LINE profile, consent true, sets session
 *   signUpEmail(input: { name?: string; email: string; consent: boolean; language: Lang }): Customer // sets session
 *   getSession(): Session | null                        // localStorage `joren-session`
 *   setSession(session: Session | null): void           // { customerId, guest }
 *   sendCampaign(input: { name: string; segment: SegmentId; offer: Offer; body: string }): Campaign
 *   toggleSoldOut(menuItemId: string): void
 *   setChatbotAddOn(on: boolean): void
 *   resetDemo(): void                                   // reseed + clear session
 *
 * SELECTORS (pure, take AppState)
 *   customerStats(state, customerId): { visits, spendJPY, firstVisitAt, lastVisitAt }
 *   segmentMembers(state, segment: SegmentId, opts?: { messageableOnly?: boolean }): Customer[]
 *   segmentCounts(state): Record<SegmentId, { total: number; messageable: number }>
 *   kpis(state): { customers, signupRate30d (0..1), returnVisits30d, returnSalesJPY30d }
 *   weeklyVisits(state, weeks = 8): { weekStart: number; newVisits: number; returningVisits: number }[]  // oldest first
 *   campaignResults(state, campaignId): { sent, cameBack, salesJPY, returnRate }
 *   availableRewards(state, customerId): Reward[]       // issued and not attached to a pending order
 *   customerHistory(state, customerId): { orders, rewards, messages }  // newest first
 *   searchCustomers(state, query): Customer[]           // by name / email (staff lookup)
 *   getState(): AppState   subscribe(fn): () => void    // used by useStore()
 */
import type {
  AppState, Campaign, Customer, Lang, Offer, Order, OrderLine, OutboxMessage, Reward, SegmentId, Session,
} from '../data/types'
import { buildSeed, FOREIGN_NAMES, JA_NAMES } from '../data/seed'
import { OFFER_LABEL } from '../data/offers'
import { campaignBody, signupRewardMessage } from '../data/messages'
import { newId, rewardCode } from '../lib/ids'
import { DAY, calcTotal, inSegment, segmentAt, statsFrom, visitTime, type CustomerStats } from './derive'

const KEY = 'joren-demo-v1'
const SESSION_KEY = 'joren-session'

// ------------------------------------------------------------------ persistence + sync
let state: AppState
let lastRaw: string | null = null
const listeners = new Set<() => void>()
const channel: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('joren') : null

function persist(next: AppState): void {
  try {
    const raw = JSON.stringify(next)
    lastRaw = raw
    localStorage.setItem(KEY, raw)
  } catch {
    /* storage unavailable: keep in-memory state only */
  }
}

function parse(raw: string | null): AppState | null {
  if (!raw) return null
  try {
    const p = JSON.parse(raw) as AppState
    return p && p.restaurant && Array.isArray(p.orders) && Array.isArray(p.customers) ? p : null
  } catch {
    return null
  }
}

function load(): AppState {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    /* ignore */
  }
  const existing = parse(raw)
  if (existing) {
    lastRaw = raw
    return existing
  }
  const seeded = buildSeed()
  persist(seeded)
  return seeded
}

state = load()

const notify = () => listeners.forEach((l) => l())

/** Pull in any write from another tab that has not reached us yet. */
function refresh(): void {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return
  }
  if (raw && raw !== lastRaw) {
    const p = parse(raw)
    if (p) {
      state = p
      lastRaw = raw
    }
  }
}

function commit(next: AppState): void {
  state = next
  persist(next)
  notify()
  channel?.postMessage({ type: 'state' })
}

function onExternalChange(): void {
  refresh()
  notify()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) onExternalChange()
    if (e.key === SESSION_KEY) sessionListeners.forEach((l) => l())
  })
  channel?.addEventListener('message', onExternalChange)
}

export const getState = (): AppState => state
export function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// ------------------------------------------------------------------ session (per device)
const sessionListeners = new Set<() => void>()

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    return s && typeof s === 'object' ? { customerId: s.customerId ?? null, guest: !!s.guest } : null
  } catch {
    return null
  }
}

export function getSessionRaw(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function setSession(session: Session | null): void {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* ignore */
  }
  sessionListeners.forEach((l) => l())
}

export function subscribeSession(fn: () => void): () => void {
  sessionListeners.add(fn)
  return () => sessionListeners.delete(fn)
}

// ------------------------------------------------------------------ actions
const uniqueCodes = (s: AppState) => new Set(s.rewards.map((r) => r.code))

export interface PlaceOrderInput {
  table: number
  items: OrderLine[]
  customerId: string | null
  language: Lang
  rewardId?: string
  source?: 'web' | 'staff'
}

export function placeOrder(input: PlaceOrderInput): Order {
  refresh()
  const known = new Set(state.menu.map((m) => m.id))
  const items = input.items
    .filter((l) => known.has(l.menuItemId) && l.qty > 0)
    .map((l) => ({ menuItemId: l.menuItemId, qty: Math.floor(l.qty), ...(l.note?.trim() ? { note: l.note.trim() } : {}) }))
  if (items.length === 0) throw new Error('placeOrder: no valid items')

  // A reward is only honoured if it belongs to this customer, is still issued and not on another pending order.
  let rewardId: string | undefined
  if (input.rewardId && input.customerId) {
    const ok = availableRewards(state, input.customerId).some((r) => r.id === input.rewardId)
    if (ok) rewardId = input.rewardId
  }
  const order: Order = {
    id: newId('ord'),
    table: input.table,
    items,
    customerId: input.customerId,
    status: 'pending',
    createdAt: Date.now(),
    totalJPY: calcTotal(state.menu, items),
    language: input.language,
    source: input.source ?? 'web',
    ...(rewardId ? { rewardId } : {}),
  }
  commit({ ...state, orders: [...state.orders, order] })
  return order
}

export function approveOrder(orderId: string): { order: Order; issuedReward: Reward | null } | null {
  refresh()
  const existing = state.orders.find((o) => o.id === orderId)
  if (!existing || existing.status !== 'pending') return null
  const now = Date.now()
  const order: Order = { ...existing, status: 'approved', approvedAt: now }
  let rewards = state.rewards
  let outbox = state.outbox
  let issuedReward: Reward | null = null

  // 1) Used reward -> redeemed (only if it is still issued; otherwise drop the link)
  if (order.rewardId) {
    const r = rewards.find((x) => x.id === order.rewardId)
    if (r && r.status === 'issued' && r.customerId === order.customerId) {
      rewards = rewards.map((x) =>
        x.id === r.id ? { ...x, status: 'redeemed' as const, redeemedAt: now, redeemedOrderId: order.id } : x,
      )
    } else {
      delete order.rewardId
    }
  }

  // 2) First approved order of a consenting customer -> signup reward via their channel
  if (order.customerId) {
    const customer = state.customers.find((c) => c.id === order.customerId)
    const hadApproved = state.orders.some((o) => o.customerId === order.customerId && o.status === 'approved')
    const hasSignup = rewards.some((r) => r.customerId === order.customerId && r.kind === 'signup')
    if (customer && customer.marketingConsent && !hadApproved && !hasSignup) {
      issuedReward = {
        id: newId('rwd'),
        customerId: customer.id,
        code: rewardCode(Math.random, uniqueCodes(state)),
        label: state.restaurant.signupReward.label,
        kind: 'signup',
        status: 'issued',
        issuedAt: now,
      }
      rewards = [...rewards, issuedReward]
      const m = signupRewardMessage(customer, issuedReward, state.restaurant)
      const msg: OutboxMessage = {
        id: newId('msg'), customerId: customer.id, channel: customer.channel,
        subject: m.subject, body: m.body, sentAt: now, kind: 'reward',
      }
      outbox = [...outbox, msg]
    }
  }

  commit({ ...state, orders: state.orders.map((o) => (o.id === orderId ? order : o)), rewards, outbox })
  return { order, issuedReward }
}

export function rejectOrder(orderId: string, reason: string): Order | null {
  refresh()
  const existing = state.orders.find((o) => o.id === orderId)
  if (!existing || existing.status !== 'pending') return null
  const order: Order = { ...existing, status: 'rejected', rejectReason: reason }
  delete order.rewardId // the reward stays available
  commit({ ...state, orders: state.orders.map((o) => (o.id === orderId ? order : o)) })
  return order
}

const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

export function signUpLine(language: Lang): Customer {
  refresh()
  const taken = new Set(state.customers.map((c) => c.displayName))
  const pool = language === 'ja' ? JA_NAMES : FOREIGN_NAMES[language]
  const free = pool.filter((n) => !taken.has(n))
  const displayName = pickRandom(free.length ? free : pool)
  const now = Date.now()
  const customer: Customer = {
    id: newId('cus'), displayName, channel: 'line', language, marketingConsent: true, consentAt: now, createdAt: now,
  }
  commit({ ...state, customers: [...state.customers, customer] })
  setSession({ customerId: customer.id, guest: false })
  return customer
}

export interface SignUpEmailInput { name?: string; email: string; consent: boolean; language: Lang }

export function signUpEmail(input: SignUpEmailInput): Customer {
  refresh()
  const email = input.email.trim().toLowerCase()
  const now = Date.now()
  const existing = state.customers.find((c) => c.email?.toLowerCase() === email)
  let customer: Customer
  if (existing) {
    customer = {
      ...existing,
      language: input.language,
      displayName: input.name?.trim() || existing.displayName,
      marketingConsent: existing.marketingConsent || input.consent,
      consentAt: existing.consentAt ?? (input.consent ? now : null),
    }
    commit({ ...state, customers: state.customers.map((c) => (c.id === existing.id ? customer : c)) })
  } else {
    customer = {
      id: newId('cus'),
      displayName: input.name?.trim() || email.split('@')[0],
      channel: 'email',
      email,
      language: input.language,
      marketingConsent: input.consent,
      consentAt: input.consent ? now : null,
      createdAt: now,
    }
    commit({ ...state, customers: [...state.customers, customer] })
  }
  setSession({ customerId: customer.id, guest: false })
  return customer
}

export interface SendCampaignInput { name: string; segment: SegmentId; offer: Offer; body: string }

export function sendCampaign(input: SendCampaignInput): Campaign {
  refresh()
  const now = Date.now()
  const recipients = segmentMembers(state, input.segment, { messageableOnly: true })
  const campaign: Campaign = {
    id: newId('cmp'), name: input.name, segment: input.segment, channel: 'auto', offer: input.offer,
    body: input.body, sentAt: now, recipientIds: recipients.map((c) => c.id),
  }
  const codes = uniqueCodes(state)
  const rewards: Reward[] = []
  const outbox: OutboxMessage[] = []
  for (const c of recipients) {
    let reward: Reward | null = null
    if (input.offer !== 'none') {
      reward = {
        id: newId('rwd'), customerId: c.id, code: rewardCode(Math.random, codes),
        label: OFFER_LABEL[input.offer], kind: 'campaign', campaignId: campaign.id, status: 'issued', issuedAt: now,
      }
      rewards.push(reward)
    }
    outbox.push({
      id: newId('msg'), customerId: c.id, channel: c.channel, subject: input.name,
      body: campaignBody(input.body, reward), sentAt: now, kind: 'campaign', campaignId: campaign.id,
    })
  }
  commit({
    ...state,
    campaigns: [...state.campaigns, campaign],
    rewards: [...state.rewards, ...rewards],
    outbox: [...state.outbox, ...outbox],
  })
  return campaign
}

export function toggleSoldOut(menuItemId: string): void {
  refresh()
  commit({ ...state, menu: state.menu.map((m) => (m.id === menuItemId ? { ...m, soldOut: !m.soldOut } : m)) })
}

export function setChatbotAddOn(on: boolean): void {
  refresh()
  commit({ ...state, restaurant: { ...state.restaurant, plan: { ...state.restaurant.plan, chatbotAddOn: on } } })
}

export function resetDemo(): void {
  commit(buildSeed())
  setSession(null)
}

export const actions = {
  placeOrder, approveOrder, rejectOrder, signUpLine, signUpEmail, getSession, setSession,
  sendCampaign, toggleSoldOut, setChatbotAddOn, resetDemo,
}
export type Actions = typeof actions

// ------------------------------------------------------------------ selectors
export function customerStats(s: AppState, customerId: string): CustomerStats {
  return statsFrom(s.orders, customerId)
}

export function segmentMembers(
  s: AppState, segment: SegmentId, opts: { messageableOnly?: boolean } = {},
): Customer[] {
  return segmentAt(s.customers, s.orders, segment, Date.now(), !!opts.messageableOnly)
}

export function segmentCounts(s: AppState): Record<SegmentId, { total: number; messageable: number }> {
  const out = {} as Record<SegmentId, { total: number; messageable: number }>
  const now = Date.now()
  for (const seg of ['all', 'regulars', 'lapsed', 'new', 'overseas'] as SegmentId[]) {
    const members = s.customers.filter((c) => inSegment(statsFrom(s.orders, c.id), c, seg, now))
    out[seg] = { total: members.length, messageable: members.filter((c) => c.marketingConsent).length }
  }
  return out
}

/** Approved orders oldest-first, each tagged with whether it was the customer's first (guests count as new). */
function taggedVisits(s: AppState): { order: Order; returning: boolean; at: number }[] {
  const approved = s.orders.filter((o) => o.status === 'approved').sort((a, b) => visitTime(a) - visitTime(b))
  const seen = new Set<string>()
  return approved.map((order) => {
    let returning = false
    if (order.customerId) {
      returning = seen.has(order.customerId)
      seen.add(order.customerId)
    }
    return { order, returning, at: visitTime(order) }
  })
}

export function kpis(s: AppState): {
  customers: number
  signupRate30d: number
  returnVisits30d: number
  returnSalesJPY30d: number
} {
  const since = Date.now() - 30 * DAY
  const recent = taggedVisits(s).filter((v) => v.at >= since)
  const signedUp = recent.filter((v) => v.order.customerId !== null).length
  const returning = recent.filter((v) => v.returning)
  return {
    customers: s.customers.length,
    signupRate30d: recent.length ? signedUp / recent.length : 0,
    returnVisits30d: returning.length,
    returnSalesJPY30d: returning.reduce((sum, v) => sum + v.order.totalJPY, 0),
  }
}

function startOfWeek(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)) // Monday
  return d.getTime()
}

export function weeklyVisits(
  s: AppState, weeks = 8,
): { weekStart: number; newVisits: number; returningVisits: number }[] {
  const thisWeek = startOfWeek(Date.now())
  const starts: number[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date(thisWeek)
    d.setDate(d.getDate() - 7 * i)
    starts.push(d.getTime())
  }
  const out = starts.map((weekStart) => ({ weekStart, newVisits: 0, returningVisits: 0 }))
  for (const v of taggedVisits(s)) {
    if (v.at < starts[0]) continue
    let idx = -1
    for (let i = starts.length - 1; i >= 0; i--) {
      if (v.at >= starts[i]) { idx = i; break }
    }
    if (idx < 0) continue
    if (v.returning) out[idx].returningVisits++
    else out[idx].newVisits++
  }
  return out
}

/**
 * sent = recipients. With an offer: came back = campaign rewards redeemed, sales = totals of those orders.
 * With offer 'none' there are no rewards, so came back = recipients with an approved order within 14 days after sending.
 */
export function campaignResults(
  s: AppState, campaignId: string,
): { sent: number; cameBack: number; salesJPY: number; returnRate: number } {
  const c = s.campaigns.find((x) => x.id === campaignId)
  if (!c) return { sent: 0, cameBack: 0, salesJPY: 0, returnRate: 0 }
  const sent = c.recipientIds.length
  let cameBack = 0
  let salesJPY = 0
  if (c.offer !== 'none') {
    for (const r of s.rewards) {
      if (r.campaignId !== campaignId || r.status !== 'redeemed') continue
      cameBack++
      const o = s.orders.find((x) => x.id === r.redeemedOrderId)
      if (o) salesJPY += o.totalJPY
    }
  } else {
    const ids = new Set(c.recipientIds)
    const back = new Set<string>()
    for (const o of s.orders) {
      if (o.status !== 'approved' || !o.customerId || !ids.has(o.customerId)) continue
      const t = visitTime(o)
      if (t > c.sentAt && t <= c.sentAt + 14 * DAY) {
        back.add(o.customerId)
        salesJPY += o.totalJPY
      }
    }
    cameBack = back.size
  }
  return { sent, cameBack, salesJPY, returnRate: sent ? cameBack / sent : 0 }
}

export function availableRewards(s: AppState, customerId: string): Reward[] {
  const pendingUsed = new Set(s.orders.filter((o) => o.status === 'pending' && o.rewardId).map((o) => o.rewardId))
  return s.rewards.filter((r) => r.customerId === customerId && r.status === 'issued' && !pendingUsed.has(r.id))
}

export function customerHistory(
  s: AppState, customerId: string,
): { orders: Order[]; rewards: Reward[]; messages: OutboxMessage[] } {
  return {
    orders: s.orders.filter((o) => o.customerId === customerId).sort((a, b) => b.createdAt - a.createdAt),
    rewards: s.rewards.filter((r) => r.customerId === customerId).sort((a, b) => b.issuedAt - a.issuedAt),
    messages: s.outbox.filter((m) => m.customerId === customerId).sort((a, b) => b.sentAt - a.sentAt),
  }
}

export function searchCustomers(s: AppState, query: string): Customer[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return s.customers.filter((c) => c.displayName.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q))
}
