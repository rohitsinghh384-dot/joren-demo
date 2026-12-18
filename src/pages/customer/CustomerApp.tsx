import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import type { Lang } from '../../data/types'
import { availableRewards, placeOrder } from '../../store/store'
import { useSession, useStore } from '../../store/useStore'
import { detectLang, saveLang, t } from '../../i18n/strings'
import { formatYen } from '../../lib/format'
import { Header } from './Header'
import { SignupBanner } from './SignupBanner'
import { FilterBar } from './FilterBar'
import { CategoryTabs } from './CategoryTabs'
import { MenuItemCard } from './MenuItemCard'
import { CartSheet } from './CartSheet'
import { SignInSheet } from './SignInSheet'
import { OrderStatus } from './OrderStatus'
import { Profile } from './Profile'
import { Chatbot } from './Chatbot'
import { SECTIONS, noFilters, sectionItems, type Filters, type SectionId } from './menuLogic'
import { useCart, useCurrentOrder } from './useCart'
import './CustomerApp.css'

/** Customer site: menu + ordering at /m/:slug/:table, profile at /m/:slug/:table/me. */
export function CustomerApp() {
  const { slug = 'hinata', table: tableParam } = useParams()
  const table = Math.max(1, parseInt(tableParam ?? '1', 10) || 1)
  const isProfile = useLocation().pathname.endsWith('/me')
  const navigate = useNavigate()
  const { state } = useStore()
  const { session, customer, signOut } = useSession()

  const [lang, setLangState] = useState<Lang>(detectLang)
  const setLang = (l: Lang) => {
    saveLang(l)
    setLangState(l)
  }
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const cart = useCart(table)
  const [orderId, setOrderId] = useCurrentOrder(table)
  const [filters, setFilters] = useState<Filters>(noFilters)
  const [cartOpen, setCartOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [placeAfterSignIn, setPlaceAfterSignIn] = useState(false)
  const [useReward, setUseReward] = useState(false)

  const menuHref = `/m/${slug}/${table}`
  const order = orderId ? state.orders.find((o) => o.id === orderId) : undefined

  // ---- cart derived
  const validLines = cart.lines.filter((l) => {
    const m = state.menu.find((x) => x.id === l.menuItemId)
    return m && !m.soldOut
  })
  const count = validLines.reduce((n, l) => n + l.qty, 0)
  const total = validLines.reduce((n, l) => n + l.qty * (state.menu.find((m) => m.id === l.menuItemId)?.priceJPY ?? 0), 0)
  const rewards = customer ? availableRewards(state, customer.id) : []
  const reward = rewards[0] ?? null

  const submit = (customerId: string | null) => {
    const rewardId = customerId && customerId === customer?.id && useReward && reward ? reward.id : undefined
    const o = placeOrder({ table, items: validLines, customerId, language: lang, rewardId })
    cart.clear()
    setUseReward(false)
    setCartOpen(false)
    setSignInOpen(false)
    setOrderId(o.id)
    window.scrollTo?.({ top: 0 })
  }
  const onPlace = () => {
    if (validLines.length === 0) return
    if (!session) {
      setPlaceAfterSignIn(true)
      setCartOpen(false)
      setSignInOpen(true)
      return
    }
    submit(session.guest ? null : customer?.id ?? null)
  }
  const onSignedIn = (customerId: string | null) => {
    if (placeAfterSignIn && validLines.length > 0) submit(customerId)
    else setSignInOpen(false)
    setPlaceAfterSignIn(false)
  }

  const showMe = isProfile
  const chatbotOn = state.restaurant.plan.chatbotAddOn

  return (
    <div className="cust-page">
      <div className="cust-device">
      <div id="cust-overlays" />
      <div className="cust-frame">
        <Header
          lang={lang}
          onLang={setLang}
          restaurant={state.restaurant}
          table={table}
          profileHref={customer ? `${menuHref}/me` : null}
        />
        {showMe ? (
          <Profile
            state={state}
            customer={customer}
            lang={lang}
            menuHref={menuHref}
            onSignUp={() => { setPlaceAfterSignIn(false); setSignInOpen(true) }}
            onSignOut={() => { signOut(); navigate(menuHref) }}
          />
        ) : order ? (
          <div className="cust-content">
            <OrderStatus state={state} order={order} lang={lang} onOrderMore={() => setOrderId(null)} />
          </div>
        ) : (
          <MenuView
            lang={lang}
            state={state}
            filters={filters}
            onFilters={setFilters}
            customer={customer}
            rewardCount={rewards.length}
            onSignUp={() => { setPlaceAfterSignIn(false); setSignInOpen(true) }}
            qtyOf={cart.qtyOf}
            onAdd={cart.add}
            onQty={cart.setQty}
          />
        )}

        {!showMe && !order && (
          <div className="cust-dock">
            {chatbotOn && (
              <div className="cust-dock__fab">
                <Chatbot lang={lang} menu={state.menu} qtyOf={cart.qtyOf} onAdd={cart.add} />
              </div>
            )}
            {count > 0 && (
              <button type="button" className="cust-cartbar" onClick={() => setCartOpen(true)}>
                {t(lang, 'cart.viewBar', {
                  items: count === 1 ? t(lang, 'common.item1') : t(lang, 'common.items', { n: count }),
                  total: formatYen(total),
                })}
              </button>
            )}
          </div>
        )}
      </div>
      </div>

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        table={table}
        lines={validLines}
        menu={state.menu}
        total={total}
        reward={reward}
        useReward={useReward && !!reward}
        onUseReward={setUseReward}
        onQty={cart.setQty}
        onNote={cart.setNote}
        onPlace={onPlace}
      />
      <SignInSheet open={signInOpen} onClose={() => { setSignInOpen(false); setPlaceAfterSignIn(false) }} lang={lang} onDone={onSignedIn} />
    </div>
  )
}

interface MenuViewProps {
  lang: Lang
  state: ReturnType<typeof useStore>['state']
  filters: Filters
  onFilters: (f: Filters) => void
  customer: ReturnType<typeof useSession>['customer']
  rewardCount: number
  onSignUp: () => void
  qtyOf: (id: string) => number
  onAdd: (id: string) => void
  onQty: (id: string, q: number) => void
}

function MenuView({ lang, state, filters, onFilters, customer, rewardCount, onSignUp, qtyOf, onAdd, onQty }: MenuViewProps) {
  const sections = useMemo(
    () => SECTIONS.map((s) => ({ id: s, items: sectionItems(state.menu, s, filters) })).filter((s) => s.items.length > 0),
    [state.menu, filters],
  )
  const ids = sections.map((s) => s.id).join(',')
  const [active, setActive] = useState<SectionId>('popular')
  const clickLock = useRef(0)

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(`sec-${s.id}`)).filter((e): e is HTMLElement => !!e)
    if (els.length === 0 || typeof IntersectionObserver === 'undefined') return
    const visible = new Map<string, number>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top)
          else visible.delete(e.target.id)
        }
        if (Date.now() < clickLock.current || visible.size === 0) return
        const first = [...visible.entries()].sort((a, b) => a[1] - b[1])[0][0]
        setActive(first.replace('sec-', '') as SectionId)
      },
      { rootMargin: '-110px 0px -65% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  useEffect(() => {
    if (sections.length > 0 && !sections.some((s) => s.id === active)) setActive(sections[0].id)
  }, [sections, active])

  const goTo = (s: SectionId) => {
    setActive(s)
    clickLock.current = Date.now() + 800
    document.getElementById(`sec-${s}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="cust-content">
      <SignupBanner lang={lang} customer={customer} rewardCount={rewardCount} onSignUp={onSignUp} />
      <FilterBar lang={lang} filters={filters} onChange={onFilters} />
      {sections.length === 0 ? (
        <p className="cust-empty">{t(lang, 'filter.empty')}</p>
      ) : (
        <>
          <CategoryTabs lang={lang} sections={sections.map((s) => s.id)} active={active} onPick={goTo} />
          {sections.map((s) => (
            <section key={s.id} id={`sec-${s.id}`} className="cust-section" aria-label={t(lang, `cat.${s.id}`)}>
              <h2 className="cust-section__title">{t(lang, `cat.${s.id}`)}</h2>
              <div className="cust-section__items">
                {s.items.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    qty={qtyOf(item.id)}
                    onAdd={() => onAdd(item.id)}
                    onQty={(q) => onQty(item.id, q)}
                  />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
