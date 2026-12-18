/**
 * Deterministic demo seed. Timestamps are relative to `now` (Date.now() at seed time); everything else is
 * driven by a fixed-seed PRNG so the same shape of data is produced every reset.
 */
import type {
  AppState, Campaign, Customer, Lang, MenuItem, Offer, Order, OrderLine, OutboxMessage, Reward, SegmentId,
} from './types'
import { profile as activeProfile, type Profile } from './profiles'
import { OFFER_LABEL } from './offers'
import { campaignBody, signupRewardMessage } from './messages'
import { mulberry32, rewardCode } from '../lib/ids'
import { DAY, calcTotal, segmentAt } from '../store/derive'

export const JA_NAMES = [
  'Yuki T.', 'Haruto', 'みさき', 'ゆうな', 'Kenji S.', 'Aoi', 'ひろし', 'Sakura M.', 'Daiki', 'まりこ',
  'Ren', 'Nanami', 'たくや', 'Emi K.', 'Shota', 'ちひろ', 'Mio', 'Kazuki', 'さとみ', 'Riku',
  'Hana', 'ゆうすけ', 'Tomoko', 'Naoki', 'Ayaka', 'こうた', 'Rina', 'Takumi O.', 'あかり', 'Mizuki',
  'Hayato', 'Kaoru',
]
export const FOREIGN_NAMES: Record<Exclude<Lang, 'ja'>, string[]> = {
  en: ['Emily R.', 'Jake', 'Sophie L.', 'Daniel W.', 'Olivia', 'Mark T.', 'Chloe B.', 'Liam'],
  ko: ['Min-jun K.', 'Seo-yeon', 'Ji-woo P.', 'Do-hyun', 'Ha-eun L.', 'Joon-ho'],
  zh: ['Wei C.', 'Mei-ling', 'Tzu-yu H.', 'Chia-hao', 'Yi-ting', 'Po-han L.'],
}

type Archetype = 'regular' | 'occasional' | 'lapsed' | 'newcomer' | 'tourist' | 'pending'

export function buildSeed(now: number = Date.now(), profile: Profile = activeProfile): AppState {
  const rand = mulberry32(20240611)
  const ri = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1))
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
  const shuffle = <T,>(arr: T[]): T[] => {
    const a = arr.slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const rest = profile.restaurant()
  const menu: MenuItem[] = profile.buildMenu()
  const knobs = profile.seed
  const byCat = (c: MenuItem['category']) => menu.filter((m) => m.category === c)
  const codes = new Set<string>()
  let orderSeq = 0
  let rewardSeq = 0
  let msgSeq = 0

  /** Timestamp `daysAgo` days back in the early (lunch / morning) or late (dinner / afternoon) slot. */
  const slot = (daysAgo: number): number => {
    const d = new Date(now - daysAgo * DAY)
    const [a, b] = rand() < knobs.earlyShare ? knobs.early : knobs.late
    d.setHours(ri(a, b), ri(0, 59), ri(0, 59), 0)
    let t = d.getTime()
    if (t > now - 20 * 60_000) t -= DAY
    return t
  }

  const makeItems = (people: number, alcohol: boolean): OrderLine[] => {
    const lines = new Map<string, OrderLine>()
    const add = (m: MenuItem) => {
      const l = lines.get(m.id)
      if (l) l.qty++
      else lines.set(m.id, { menuItemId: m.id, qty: 1 })
    }
    for (let p = 0; p < people; p++) {
      // mainChance 1 skips the roll, so a profile that always orders a main keeps the original PRNG sequence
      if (knobs.mainChance >= 1 || rand() < knobs.mainChance) {
        const mainId = pick(knobs.mainWeights)
        const main = menu.find((m) => m.id === mainId)
        if (main) add(main)
      }
      if (rand() < knobs.sideChance) add(pick(byCat('sides')))
      if (rand() < knobs.dessertChance) add(pick(byCat('desserts')))
      if (rand() < knobs.drinkChance || lines.size === 0) {
        const drinks = byCat('drinks').filter((d) => alcohol || d.dietary.includes('no_alcohol'))
        add(pick(drinks))
      }
    }
    const out = [...lines.values()]
    if (rand() < 0.1) out[0].note = pick(knobs.notes)
    return out
  }

  const mkOrder = (
    customerId: string | null, createdAt: number, language: Lang, extra: Partial<Order> = {},
  ): Order => {
    const hour = new Date(createdAt).getHours()
    const people = rand() < 0.45 ? 1 : rand() < 0.65 ? 2 : 3
    const items = makeItems(people, hour >= knobs.alcoholFrom)
    return {
      id: `ord_${(++orderSeq).toString().padStart(4, '0')}`,
      table: ri(1, rest.tables),
      items,
      customerId,
      status: 'approved',
      createdAt,
      approvedAt: createdAt + ri(40, 220) * 1000,
      totalJPY: calcTotal(menu, items),
      language,
      source: 'web',
      ...extra,
    }
  }

  // ---------- Customers ----------
  const plan: Archetype[] = [
    ...Array<Archetype>(9).fill('regular'),
    ...Array<Archetype>(12).fill('occasional'),
    ...Array<Archetype>(10).fill('lapsed'),
    ...Array<Archetype>(10).fill('newcomer'),
    ...Array<Archetype>(6).fill('tourist'),
    'pending',
  ]
  const nonTourist = plan.length - 6 // 42 (includes the pending first-timer)
  const foreignOther = 13
  const langPool: Lang[] = shuffle<Lang>([
    ...Array<Lang>(nonTourist - foreignOther).fill('ja'),
    ...Array<Lang>(6).fill('en'), ...Array<Lang>(4).fill('ko'), ...Array<Lang>(3).fill('zh'),
  ])
  const touristLangs: Lang[] = ['en', 'en', 'ko', 'ko', 'zh', 'zh']
  const channelPool = shuffle<'line' | 'email'>([...Array(34).fill('line'), ...Array(14).fill('email')])
  const jaNames = shuffle(JA_NAMES)
  const foreignNames = {
    en: shuffle(FOREIGN_NAMES.en), ko: shuffle(FOREIGN_NAMES.ko), zh: shuffle(FOREIGN_NAMES.zh),
  }

  interface Plan { c: Customer; arch: Archetype; days: number[] }
  const plans: Plan[] = []
  let ti = 0
  let li = 0
  const lapsedLate = 6 // first N lapsed customers last visited 41-58 days ago
  let lapsedIdx = 0

  const visitDays = (arch: Archetype): number[] => {
    switch (arch) {
      case 'regular': {
        const n = ri(5, 9)
        const out = [ri(1, 9)]
        while (out.length < n) {
          const next = out[out.length - 1] + ri(4, 10)
          if (next > 59) break
          out.push(next)
        }
        while (out.length < 3) out.push(out[out.length - 1] + ri(5, 9))
        return out
      }
      case 'occasional': {
        const n = ri(2, 3)
        const set = new Set<number>()
        while (set.size < n) set.add(ri(2, 58))
        return [...set].sort((a, b) => a - b)
      }
      case 'lapsed': {
        const last = lapsedIdx++ < lapsedLate ? ri(41, 56) : ri(32, 40)
        const out = [last]
        const extra = ri(0, 2)
        for (let i = 0; i < extra; i++) {
          const next = out[out.length - 1] + ri(4, 12)
          if (next <= 59) out.push(next)
        }
        return out
      }
      case 'newcomer': {
        const first = ri(2, 28)
        return rand() < 0.3 ? [Math.max(1, first - ri(3, 9)), first] : [first]
      }
      case 'tourist':
        return [ri(1, 58)]
      case 'pending':
        return []
    }
  }

  plan.forEach((arch, i) => {
    const language: Lang = arch === 'tourist' ? touristLangs[ti++] : langPool[li++]
    const channel = channelPool[i]
    const displayName = language === 'ja' ? jaNames.pop()! : foreignNames[language].pop() ?? `Guest ${i}`
    const consentChance = channel === 'line' ? 0.9 : 0.7
    const consent = arch === 'pending' ? true : rand() < consentChance
    const safe = displayName.toLowerCase().replace(/[^a-z]/g, '') || `guest${i}`
    const days = visitDays(arch)
    const firstTs = days.length ? slot(Math.max(...days)) : now - 3 * 60_000
    plans.push({
      arch,
      days,
      c: {
        id: `cus_${(i + 1).toString().padStart(3, '0')}`,
        displayName,
        channel: arch === 'pending' ? 'email' : channel,
        email: (arch === 'pending' ? 'email' : channel) === 'email' ? `${safe}${i}@example.com` : undefined,
        language,
        marketingConsent: consent,
        consentAt: consent ? firstTs - 90_000 : null,
        createdAt: firstTs - 90_000,
      },
    })
  })

  // ---------- Orders ----------
  const orders: Order[] = []
  for (const p of plans) {
    const sorted = [...p.days].sort((a, b) => b - a) // oldest first
    sorted.forEach((d, idx) => {
      const ts = idx === 0 ? p.c.createdAt + 90_000 : slot(d)
      orders.push(mkOrder(p.c.id, ts, p.c.language))
    })
  }
  // Guest orders to reach ~150 approved
  const guestLang = (): Lang => {
    const r = rand()
    return r < 0.5 ? 'ja' : r < 0.75 ? 'en' : r < 0.88 ? 'ko' : 'zh'
  }
  const guestTarget = Math.max(orders.length + 25, 142)
  while (orders.length < guestTarget) orders.push(mkOrder(null, slot(ri(1, 59)), guestLang()))
  orders.sort((a, b) => a.createdAt - b.createdAt)

  const customers = plans.map((p) => p.c)
  const rewards: Reward[] = []
  const outbox: OutboxMessage[] = []
  const campaigns: Campaign[] = []

  // ---------- Campaigns (with a few visits caused by them) ----------
  const runCampaign = (
    id: string, name: string, segment: SegmentId, offer: Offer, body: string,
    daysAgo: number, responseRate: number,
  ) => {
    const sentAt = (() => {
      const d = new Date(now - daysAgo * DAY)
      d.setHours(15, 30, 0, 0)
      return d.getTime()
    })()
    const recipients = segmentAt(customers, orders, segment, sentAt, true)
    const campaign: Campaign = {
      id, name, segment, channel: 'auto', offer, body, sentAt, recipientIds: recipients.map((c) => c.id),
    }
    for (const c of recipients) {
      let reward: Reward | null = null
      if (offer !== 'none') {
        reward = {
          id: `rwd_${(++rewardSeq).toString().padStart(3, '0')}`,
          customerId: c.id,
          code: rewardCode(rand, codes),
          label: OFFER_LABEL[offer],
          kind: 'campaign',
          campaignId: id,
          status: 'issued',
          issuedAt: sentAt,
        }
        rewards.push(reward)
      }
      outbox.push({
        id: `msg_${(++msgSeq).toString().padStart(3, '0')}`,
        customerId: c.id,
        channel: c.channel,
        subject: name,
        body: campaignBody(body, reward),
        sentAt,
        kind: 'campaign',
        campaignId: id,
      })
      if (rand() < responseRate) {
        const back = sentAt + ri(1, 8) * DAY + ri(0, 3) * 3_600_000
        if (back < now - 30 * 60_000) {
          const o = mkOrder(c.id, back, c.language, reward ? { rewardId: reward.id } : {})
          orders.push(o)
          if (reward) {
            reward.status = 'redeemed'
            reward.redeemedAt = o.approvedAt
            reward.redeemedOrderId = o.id
          }
        }
      }
    }
    campaigns.push(campaign)
  }

  for (const c of knobs.campaigns) runCampaign(c.id, c.name, c.segment, c.offer, c.body, c.daysAgo, c.responseRate)
  orders.sort((a, b) => a.createdAt - b.createdAt)

  // ---------- Signup rewards (first approved order + consent), some redeemed on a later order ----------
  for (const c of customers) {
    if (!c.marketingConsent) continue
    const mine = orders.filter((o) => o.customerId === c.id && o.status === 'approved')
    if (mine.length === 0) continue
    const first = mine[0]
    const reward: Reward = {
      id: `rwd_${(++rewardSeq).toString().padStart(3, '0')}`,
      customerId: c.id,
      code: rewardCode(rand, codes),
      label: rest.signupReward.label,
      kind: 'signup',
      status: 'issued',
      issuedAt: first.approvedAt!,
    }
    const later = mine.slice(1).find((o) => !o.rewardId)
    if (later && rand() < 0.7) {
      reward.status = 'redeemed'
      reward.redeemedAt = later.approvedAt
      reward.redeemedOrderId = later.id
      later.rewardId = reward.id
    }
    rewards.push(reward)
    const m = signupRewardMessage(c, reward, rest)
    outbox.push({
      id: `msg_${(++msgSeq).toString().padStart(3, '0')}`,
      customerId: c.id,
      channel: c.channel,
      subject: m.subject,
      body: m.body,
      sentAt: first.approvedAt! + 2000,
      kind: 'reward',
    })
  }

  // ---------- Pending orders ----------
  const pendingCustomer = customers.find((c) => c.id === plans.find((p) => p.arch === 'pending')!.c.id)!
  const withIssued = customers.find((c) =>
    rewards.some((r) => r.customerId === c.id && r.status === 'issued') &&
    orders.some((o) => o.customerId === c.id) &&
    plans.find((p) => p.c.id === c.id)!.arch === 'regular',
  ) ?? customers.find((c) => rewards.some((r) => r.customerId === c.id && r.status === 'issued'))
  if (withIssued) {
    const r = rewards.find((x) => x.customerId === withIssued.id && x.status === 'issued')!
    const items = makeItems(2, true)
    orders.push({
      id: `ord_${(++orderSeq).toString().padStart(4, '0')}`, table: 3, items, customerId: withIssued.id,
      status: 'pending', createdAt: now - 95_000, totalJPY: calcTotal(menu, items), rewardId: r.id,
      language: withIssued.language, source: 'web',
    })
  }
  {
    const items = makeItems(1, true)
    orders.push({
      id: `ord_${(++orderSeq).toString().padStart(4, '0')}`, table: 6, items, customerId: pendingCustomer.id,
      status: 'pending', createdAt: now - 50_000, totalJPY: calcTotal(menu, items),
      language: pendingCustomer.language, source: 'web',
    })
  }
  orders.sort((a, b) => a.createdAt - b.createdAt)
  outbox.sort((a, b) => a.sentAt - b.sentAt)
  rewards.sort((a, b) => a.issuedAt - b.issuedAt)

  return { restaurant: rest, menu, customers, orders, rewards, campaigns, outbox, seededAt: now }
}
