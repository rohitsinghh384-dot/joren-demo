import { t } from '../../i18n/strings'
import type { Lang } from '../../data/types'

export function QtyStepper({ lang, qty, onChange, label }: { lang: Lang; qty: number; onChange: (q: number) => void; label?: string }) {
  return (
    <div className="cust-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={t(lang, 'item.decrease')} onClick={() => onChange(qty - 1)}>−</button>
      <span aria-live="polite">{qty}</span>
      <button type="button" aria-label={t(lang, 'item.increase')} onClick={() => onChange(qty + 1)}>+</button>
    </div>
  )
}
