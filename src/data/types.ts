export type Lang = 'en' | 'ja' | 'ko' | 'zh'
export type I18n = Record<Lang, string>

export type Category = 'mains' | 'sides' | 'desserts' | 'drinks'
export type Dietary = 'vegetarian' | 'no_pork' | 'no_alcohol'
export type Allergen = 'wheat' | 'egg' | 'milk' | 'shrimp' | 'crab' | 'soba' | 'peanut'
export type Channel = 'line' | 'email'
export type SegmentId = 'all' | 'regulars' | 'lapsed' | 'new' | 'overseas'
export type Offer = 'none' | 'free_drink' | 'yen_300' | 'pct_10'

export interface Restaurant {
  id: string
  slug: string
  name: I18n
  area: string
  /** Optional per-restaurant names for the 4 menu categories (e.g. a cafe calls 'mains' Food). */
  categoryLabels?: Partial<Record<Category, I18n>>
  /** Look of the customer site. 'cafe' = photo-led cafe theme; default = the original Joren look. */
  theme?: 'cafe'
  /** Photo URL (no query string) for the customer-site header. */
  coverImage?: string
  /** One short line under the name in the customer-site header. */
  tagline?: I18n
  tables: number
  plan: { basePriceJPY: number; chatbotAddOn: boolean; chatbotPriceJPY: number }
  signupReward: { label: I18n; maxValueJPY: number }
}

export interface MenuItem {
  id: string
  category: Category
  name: I18n
  description: I18n
  priceJPY: number
  dietary: Dietary[]
  allergens: Allergen[]
  spicy?: boolean
  popular?: boolean
  emoji: string
  /** Photo URL (no query string). The emoji is shown when there is none. */
  image?: string
  soldOut: boolean
}

export interface Customer {
  id: string
  displayName: string
  channel: Channel
  email?: string
  language: Lang
  marketingConsent: boolean
  consentAt: number | null
  createdAt: number
}

export interface OrderLine {
  menuItemId: string
  qty: number
  note?: string
}

export type OrderStatus = 'pending' | 'approved' | 'rejected'

export interface Order {
  id: string
  table: number
  items: OrderLine[]
  customerId: string | null
  status: OrderStatus
  rejectReason?: string
  createdAt: number
  approvedAt?: number
  totalJPY: number
  rewardId?: string
  language: Lang
  source: 'web' | 'staff'
}

export interface Reward {
  id: string
  customerId: string
  code: string
  label: I18n
  kind: 'signup' | 'campaign'
  campaignId?: string
  status: 'issued' | 'redeemed'
  issuedAt: number
  redeemedAt?: number
  redeemedOrderId?: string
}

export interface Campaign {
  id: string
  name: string
  segment: SegmentId
  channel: 'auto'
  offer: Offer
  body: string
  sentAt: number
  recipientIds: string[]
}

export interface OutboxMessage {
  id: string
  customerId: string
  channel: Channel
  subject: string
  body: string
  sentAt: number
  kind: 'reward' | 'campaign'
  campaignId?: string
}

export interface AppState {
  restaurant: Restaurant
  menu: MenuItem[]
  customers: Customer[]
  orders: Order[]
  rewards: Reward[]
  campaigns: Campaign[]
  outbox: OutboxMessage[]
  seededAt: number
}

export interface Session {
  customerId: string | null
  guest: boolean
}
