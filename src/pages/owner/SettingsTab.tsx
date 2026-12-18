import { useState } from 'react'
import { Button, Modal, useToast } from '../../components'
import { useStore } from '../../store/useStore'
import { downloadCustomersCsv } from '../../lib/csv'
import { formatYen } from '../../lib/format'

export function SettingsTab() {
  const { state, setChatbotAddOn, resetDemo } = useStore()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const { plan, signupReward } = state.restaurant
  const total = plan.basePriceJPY + (plan.chatbotAddOn ? plan.chatbotPriceJPY : 0)

  return (
    <div className="ow-stack">
      <h1 className="ow-h1">Settings</h1>

      <section className="ow-card ow-stack">
        <h2 className="ow-h2">Plan</h2>
        <div>
          <div className="bold">Core plan · {formatYen(plan.basePriceJPY)}/month</div>
          <p className="small muted">Includes QR menu, customer database, messages by LINE or email, and menu changes.</p>
        </div>
        <div className="ow-addon">
          <div>
            <div className="bold">Chatbot add-on · +{formatYen(plan.chatbotPriceJPY)}/month</div>
            <p className="small muted">A menu chatbot on the customer site that answers dietary and allergen questions in 4 languages.</p>
          </div>
          <button
            type="button" role="switch" aria-checked={plan.chatbotAddOn} aria-label="Chatbot add-on"
            className={`ow-switch ${plan.chatbotAddOn ? 'ow-switch--on' : ''}`}
            onClick={() => setChatbotAddOn(!plan.chatbotAddOn)}
          ><i /></button>
        </div>
        <p className="bold">
          {plan.chatbotAddOn
            ? `${formatYen(plan.basePriceJPY)} + ${formatYen(plan.chatbotPriceJPY)} = ${formatYen(total)} / month`
            : `${formatYen(plan.basePriceJPY)} = ${formatYen(total)} / month`}
        </p>
      </section>

      <section className="ow-card ow-stack">
        <h2 className="ow-h2">Sign-up reward</h2>
        <p>{signupReward.label.en}</p>
        <p className="small muted">Sent to a customer after their first confirmed visit, when they agree to receive offers.</p>
      </section>

      <section className="ow-card ow-stack">
        <h2 className="ow-h2">Your data</h2>
        <div><Button variant="secondary" onClick={() => downloadCustomersCsv(state)}>Download all customer data (CSV)</Button></div>
        <p className="small muted">
          Your customer data belongs to you. Download it any time. If you cancel, we send you everything and delete it from our systems.
        </p>
      </section>

      <section className="ow-card ow-stack">
        <h2 className="ow-h2">Demo</h2>
        <div><Button variant="secondary" onClick={() => setConfirm(true)}>Reset demo data</Button></div>
      </section>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?">
        <p className="muted small">This replaces everything with the original demo data. Customers, orders and messages you created will be lost.</p>
        <div className="ow-modal-actions">
          <Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button onClick={() => { resetDemo(); setConfirm(false); toast.show('Demo data reset') }}>Reset</Button>
        </div>
      </Modal>
    </div>
  )
}
