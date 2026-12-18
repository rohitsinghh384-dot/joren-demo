import type { Lang, MenuItem } from '../../data/types'
import { formatYen, approxPrice } from '../../lib/format'
import { pick, t } from '../../i18n/strings'
import { QtyStepper } from './QtyStepper'

export function MenuItemCard({
  item, lang, qty, onAdd, onQty,
}: { item: MenuItem; lang: Lang; qty: number; onAdd: () => void; onQty: (q: number) => void }) {
  const approx = approxPrice(item.priceJPY, lang)
  const name = pick(item.name, lang)
  return (
    <article className={`cust-item ${item.soldOut ? 'cust-item--sold' : ''}`}>
      <div className="cust-item__emoji" aria-hidden="true">{item.emoji}</div>
      <div className="cust-item__main">
        <h4 className="cust-item__name">{name}</h4>
        {lang !== 'ja' && <p className="cust-item__ja">{item.name.ja}</p>}
        <p className="cust-item__desc">{pick(item.description, lang)}</p>
        <div className="cust-tags">
          {item.spicy && <span className="cust-tag cust-tag--spicy">🌶 {t(lang, 'item.spicy')}</span>}
          {item.dietary.map((d) => (
            <span key={d} className="cust-tag cust-tag--diet">{t(lang, `diet.${d}`)}</span>
          ))}
          {item.allergens.length > 0 && (
            <span className="cust-tag">
              {t(lang, 'item.contains', { list: item.allergens.map((a) => t(lang, `allergen.${a}`)).join(', ') })}
            </span>
          )}
        </div>
        <div className="cust-item__foot">
          <div>
            <span className="cust-item__price">{formatYen(item.priceJPY)}</span>
            {approx && <span className="cust-item__approx">{approx}</span>}
          </div>
          {item.soldOut ? (
            <span className="cust-soldout">{t(lang, 'item.soldOut')}</span>
          ) : qty > 0 ? (
            <QtyStepper lang={lang} qty={qty} onChange={onQty} label={name} />
          ) : (
            <button type="button" className="cust-add" onClick={onAdd} aria-label={`${t(lang, 'item.add')}: ${name}`}>
              + {t(lang, 'item.add')}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
