# Joren demo: spec

Joren (常連, "regular customer") is a QR menu + ordering website that builds a restaurant its own customer database.
This is a **local demo / pilot**: no real backend, no real LINE or email. Everything runs in the browser, state lives in
`localStorage` and syncs live across tabs (customer phone tab ↔ staff tablet tab ↔ owner tab). Later deployed to Vercel as a static SPA.

## Stack
Vite + React 18 + TypeScript + react-router-dom v6 (BrowserRouter) + plain CSS with tokens. `qrcode` npm package for QR images.
No UI kit, no backend. `vercel.json` rewrites all routes to `/index.html`.

## Routes
| Route | Who | Layout |
|---|---|---|
| `/` | Demo hub | Desktop. Joren wordmark, one-line pitch, 3 cards: Customer view (QR codes for tables 1-4 + open links), Staff tablet, Owner dashboard. Link to demo inbox. "Reset demo data" button. |
| `/m/:slug/:table` | Customer (phone) | Mobile-first, max-width 480px centred; on desktop shown inside a phone-like frame. |
| `/m/:slug/:table/me` | Customer profile | Same shell. |
| `/staff/:slug` | Staff tablet | Landscape tablet, base font 18px, big tap targets. |
| `/owner/:slug` (tabs via `?tab=`) | Owner dashboard | Desktop, left sidebar. |
| `/inbox` | Demo inbox | Every simulated email / LINE message sent to customers, newest first. |

Demo restaurant slug: `hinata`: fictional **食堂ひなた Shokudo Hinata**, Kannawa, Beppu. 8 tables.

## Data model (`src/data/types.ts`)
- `Restaurant { id, slug, name: {ja,en}, area, tables, plan: { basePriceJPY: 25000, chatbotAddOn: boolean, chatbotPriceJPY: 5000 }, signupReward: { label: I18n, maxValueJPY: 350 } }`
- `MenuItem { id, category: 'mains'|'sides'|'desserts'|'drinks', name: I18n, description: I18n, priceJPY, dietary: ('vegetarian'|'no_pork'|'no_alcohol')[], allergens: ('wheat'|'egg'|'milk'|'shrimp'|'crab'|'soba'|'peanut')[], spicy?: boolean, popular?: boolean, emoji: string, soldOut: boolean }`
- `I18n = { en, ja, ko, zh }` (zh = Traditional Chinese)
- `Customer { id, displayName, channel: 'line'|'email', email?, language: Lang, marketingConsent: boolean, consentAt, createdAt }`: visits / spend / lastVisit are derived from approved orders.
- `Order { id, table, items: {menuItemId, qty, note?}[], customerId: string|null, status: 'pending'|'approved'|'rejected', rejectReason?, createdAt, approvedAt?, totalJPY, rewardId?, language, source: 'web'|'staff' }`
- `Reward { id, customerId, code (e.g. "JR-4KD9"), label: I18n, kind: 'signup'|'campaign', campaignId?, status: 'issued'|'redeemed', issuedAt, redeemedAt?, redeemedOrderId? }`
- `Campaign { id, name, segment: SegmentId, channel: 'auto', offer: 'none'|'free_drink'|'yen_300'|'pct_10', body, sentAt, recipientIds }`
- `OutboxMessage { id, customerId, channel: 'line'|'email', subject, body, sentAt, kind: 'reward'|'campaign', campaignId? }`
- `SegmentId = 'all'|'regulars'|'lapsed'|'new'|'overseas'`: regulars: ≥3 visits; lapsed: last visit >30 days ago; new: first visit within 30 days; overseas: language ≠ ja. Only customers with `marketingConsent` are messageable.

## Business rules (store actions in `src/store/store.ts`)
- **Visit = approved order.** Pending/rejected orders don't count.
- `placeOrder` creates a `pending` order. Guest orders have `customerId: null`.
- `approveOrder` (staff, one tap): sets approved. If the order used a reward → reward `redeemed`. If this is the customer's **first approved order** and they consented → issue signup reward (free soft drink, next visit) and write an OutboxMessage via their channel (LINE or email). This is how the email is verified: the reward is delivered there.
- A reward can be used on any later order, never on the order that earned it. Staff see "Apply reward: <label> · <code>" on the order card.
- `rejectOrder(id, reason)`.
- `signUpLine(language)` → mock LINE profile (random Japanese/foreign display name), channel line, consent true. `signUpEmail({name?, email, consent, language})` (consent checkbox must be ticked to get reward / marketing). Session per device in `localStorage` key `joren-session`.
- `sendCampaign({name, segment, offer, body})`: recipients = consented customers in segment; channel per customer = their channel; if offer ≠ none, issue one campaign Reward per recipient; one OutboxMessage per recipient.
- Campaign results (derived): sent, came back (= campaign rewards redeemed), sales ¥ (sum of totals of those orders), return rate.
- `toggleSoldOut`, `setChatbotAddOn`, `resetDemo` (reseed).
- Seed (deterministic PRNG): ~48 customers (~60% ja, rest en/ko/zh; ~70% LINE), ~150 approved orders over the last 60 days, 2 past campaigns with results ("Rainy Tuesday" and "We miss you"), 1-2 pending orders so the staff tablet isn't empty.
- Cross-tab sync: write to localStorage key `joren-demo-v1`, broadcast via `storage` event + `BroadcastChannel('joren')`. `useStore()` hook re-renders on change.

## Customer site (`/m/hinata/:table`)
Languages EN / 日本語 / 한국어 / 中文, switcher in header; default from `navigator.language`. Prices in ¥ with small approx line (en→USD, ko→KRW, zh→TWD; static rates, labelled "approx."). UI strings in `src/i18n/strings.ts`.
- Header: restaurant name (current lang + Japanese), "Table 3" chip, language switcher.
- Sign-up hook banner: "Get a free drink on your next visit" → LINE or email. Hidden when signed in; replaced by "Welcome back, <name> · you have N rewards".
- Filter chips: Vegetarian · No pork · No alcohol · Avoid allergens (sheet with the 7 allergens). Note: "Dietary info is confirmed by the restaurant. Ask staff if unsure." Never use the word "halal" as a claim.
- Sticky category tabs: Popular · Mains · Sides · Desserts · Drinks. Item card: emoji tile on tinted bg, name, Japanese name small, description, price + approx, dietary/allergen icons, sold-out state, add / qty stepper.
- Bottom cart bar: "View order · 3 items · ¥2,450". Cart sheet: items, per-item note, total, "Use reward" toggle when the signed-in customer has one, "Place order".
- Place order → sign-in sheet (if not signed in): **Continue with LINE** (green #06C755, opens mock LINE consent modal: "Shokudo Hinata would like: your display name · add as friend" → Allow), **Email** (input `type=email autocomplete=email`, optional name, consent checkbox "Send me offers from Shokudo Hinata", privacy notice link → modal), **Continue as guest**.
- Order status: pending ("Waiting for staff to confirm…", live), approved ("Confirmed! Pay at the counter as usual."), rejected (reason). If a first-time signed-up order is approved: "Your free drink reward has been sent to your LINE/email."
- `/me`: profile, visits, rewards (code, status), order history, messages received, sign out.
- Chatbot (only when `plan.chatbotAddOn`): floating "Ask about the menu" button → chat panel; quick chips (Vegetarian, No pork, No alcohol, Popular, Allergens, Not spicy); keyword matching (incl. "halal" → explains no certification, lists no-pork + no-alcohol items confirmed by restaurant); answers show matching items with Add buttons; disclaimer line.

## Staff tablet (`/staff/hinata`)
English UI, but item names shown **Japanese first, English small** (staff are Japanese).
- Header: restaurant, "Staff tablet", clock, sound on/off.
- Left (wide): **New orders (n)**, oldest first. Card: Table N (big), elapsed timer (amber >3 min, red >6 min), customer badge (LINE · Yuki T. · 3rd visit / Email · new customer / Guest), language badge, items ×qty + notes, reward to apply (highlighted), total, **Approve** (big, primary) and Reject (small, reason picker). New order → card flashes + optional beep (WebAudio).
- Under the Approve button text: "Then enter it into your till."
- Right: Approved recently (last 10, read-only) + "+ New order for a customer" (staff-placed order: table select, quick item picker, optional customer lookup by email/name).

## Owner dashboard (`/owner/hinata`)
Sidebar: Overview · Customers · Messages · Menu · Settings. Top bar: restaurant name, plan badge "Core ¥25,000/mo" (+ "Chatbot" when on).
- **Overview**: 4 KPI tiles (Customers in database · Sign-up rate 30d = signed-up orders / all approved orders · Return visits 30d · Sales from return visits 30d ¥). Weekly bars for last 8 weeks, stacked: new vs returning visits (two series, token colours, legend). Recent campaigns table with results.
- **Customers**: segment chips with counts, search, table (name, channel, language, visits, spend, last visit, offers consent). Row click → drawer with order history and rewards. **Download CSV** (all customers).
- **Messages**: composer: segment (shows messageable count), offer (none / free soft drink / ¥300 off / 10% off), templates (Saturday special, Rainy day, We miss you), body, phone preview; send → confirm modal "Send to 23 customers?" → `sendCampaign`. Gentle guardrail: "2 messages sent this month (we recommend ≤4)". Campaign list with results (sent, came back, sales ¥, return rate).
- **Menu**: item list with dietary tags + sold-out toggle (live on customer site). Note "Menu changes and translations are handled by Joren" + "Request a change" mock form (toast).
- **Settings**: Plan: Core ¥25,000/month; Chatbot add-on +¥5,000/month toggle (live). Sign-up reward shown. Data: "Download all customer data (CSV)". Text: "Your data belongs to you. If you cancel, we send you everything and delete it from our systems." Privacy notice preview.

## Visual design (tokens in `src/styles/tokens.css`)
- Font: "Noto Sans JP" (Google Fonts) then system-ui. Sizes 12/14/16/20/24/32, weights 400/500/700.
- Colours: `--bg #FAF7F2` (warm paper) · `--surface #FFFFFF` · `--ink #1F1B16` · `--muted #6B635A` · `--line #E7E0D6` · `--accent #C8432B` (vermilion) · `--accent-soft #F6E3DD` · `--success #2F7D4F` · `--warning #B7791F` · `--danger #B42318` · `--line-green #06C755` · chart: `--series-new #D9A08F`, `--series-return #C8432B`.
- Radius: cards 12px, sheets 16px, chips/pills 999px. Spacing scale 4/8/12/16/24/32. Shadow only `0 1px 2px rgba(0,0,0,.06)` on cards, larger on sheets/modals.
- Logo: wordmark "Joren" in ink, 700, plus a small accent square containing 常連 in white.
- Primary buttons: accent bg, white text, 44px min height (56px on staff). Secondary: surface + line border.
- No dark mode for the demo. Keyboard-focus outlines visible.
