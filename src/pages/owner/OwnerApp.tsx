import { Link, useSearchParams } from 'react-router-dom'
import { Badge, Logo } from '../../components'
import { useStore } from '../../store/useStore'
import { formatYen } from '../../lib/format'
import { OverviewTab } from './OverviewTab'
import { CustomersTab } from './CustomersTab'
import { MessagesTab } from './MessagesTab'
import { MenuTab } from './MenuTab'
import { SettingsTab } from './SettingsTab'
import './OwnerApp.css'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'customers', label: 'Customers' },
  { id: 'messages', label: 'Messages' },
  { id: 'menu', label: 'Menu' },
  { id: 'settings', label: 'Settings' },
] as const
type TabId = (typeof TABS)[number]['id']

export function OwnerApp() {
  const { state } = useStore()
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab')
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'overview'
  const { restaurant } = state

  const go = (id: TabId) => setParams(id === 'overview' ? {} : { tab: id })

  return (
    <div className="ow">
      <aside className="ow__side">
        <div className="ow__logo"><Logo /></div>
        <nav className="ow__nav" aria-label="Owner dashboard">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`ow__navitem ${tab === t.id ? 'ow__navitem--on' : ''}`}
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => go(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="ow__main">
        <header className="ow__top">
          <div className="ow__topname">{restaurant.name.en}</div>
          <Badge tone="accent">Core {formatYen(restaurant.plan.basePriceJPY)}/mo</Badge>
          {restaurant.plan.chatbotAddOn && <Badge tone="neutral">+ Chatbot</Badge>}
          <span className="spacer" />
          <div className="ow__links">
            <Link to={`/staff/${restaurant.slug}`} target="_blank" rel="noreferrer">Open staff tablet</Link>
            <Link to={`/m/${restaurant.slug}/1`} target="_blank" rel="noreferrer">Open menu (table 1)</Link>
          </div>
        </header>
        <main className="ow__content">
          {tab === 'overview' && <OverviewTab />}
          {tab === 'customers' && <CustomersTab />}
          {tab === 'messages' && <MessagesTab />}
          {tab === 'menu' && <MenuTab />}
          {tab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  )
}
