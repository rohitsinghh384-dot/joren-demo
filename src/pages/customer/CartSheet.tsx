import type { Lang, MenuItem, OrderLine, Reward } from '../../data/types'
import { Button, Sheet } from '../../components'
import { formatYen, approxPrice } from '../../lib/format'
import { pick, t } from '../../i18n/strings'
import { QtyStepper } from './QtyStepper'

interface Props {
  open: boolean
  onClose: () => void
  lang: Lang
  table: number
  lines: OrderLine[]
  menu: MenuItem[]
  total: number
  reward: Reward | null
  useReward: boolean
  onUseReward: (on: boolean) => void
  onQty: (id: string, qty: number) => void
  onNote: (id: string, note: string) => void
  onPlace: () => void
}

export function CartSheet({ open, onClose, lang, table, lines, menu, total, reward, useReward, onUseReward, onQty, onNote, onPlace }: Props) {
  const approx = approxPrice(total, lang)
  return (
    <Sheet open={open} onClose={onClose} title={`${t(lang, 'cart.title')} · ${t(lang, 'cart.table', { n: table })}`}>
      {lines.length === 0 ? (
        <p className="muted">{t(lang, 'cart.empty')}</p>
      ) : (
        <div className="cust-cart">
          <ul className="cust-cart__lines">
            {lines.map((l) => {
              const item = menu.find((m) => m.id === l.menuItemId)
              if (!item) return null
              const name = pick(item.name, lang)
              return (
                <li key={l.menuItemId} className="cust-cart__line">
                  <div className="cust-cart__row">
                    <span className="cust-cart__emoji" aria-hidden="true">{item.emoji}</span>
                    <div className="cust-cart__info">
                      <span className="cust-cart__name">{name}</span>
                      <span className="muted small">{formatYen(item.priceJPY * l.qty)}</span>
                    </div>
                    <QtyStepper lang={lang} qty={l.qty} onChange={(q) => onQty(l.menuItemId, q)} label={name} />
                  </div>
                  <label className="cust-cart__note">
                    <span className="sr-only">{t(lang, 'cart.note')}: {name}</span>
                    <input
                      type="text"
                      value={l.note ?? ''}
                      placeholder={`${t(lang, 'cart.note')} — ${t(lang, 'cart.notePlaceholder')}`}
                      maxLength={80}
                      onChange={(e) => onNote(l.menuItemId, e.target.value)}
                    />
                  </label>
                </li>
              )
            })}
          </ul>

          {reward && (
            <label className="cust-reward">
              <input type="checkbox" checked={useReward} onChange={(e) => onUseReward(e.target.checked)} />
              <span>
                <strong>{t(lang, 'cart.useReward')}: {pick(reward.label, lang)} ({reward.code})</strong>
                <span className="muted small cust-block">{t(lang, 'cart.rewardHint')}</span>
              </span>
            </label>
          )}

          <div className="cust-cart__total">
            <span>{t(lang, 'cart.total')}</span>
            <span>
              <strong>{formatYen(total)}</strong>
              {approx && <span className="muted small"> {approx}</span>}
            </span>
          </div>
          <p className="muted small">{t(lang, 'cart.payNote')}</p>
          <Button block onClick={onPlace}>{t(lang, 'cart.place')}</Button>
        </div>
      )}
    </Sheet>
  )
}
