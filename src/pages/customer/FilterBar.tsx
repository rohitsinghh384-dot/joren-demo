import { useState } from 'react'
import type { Allergen, Dietary, Lang } from '../../data/types'
import { ALLERGENS, DIETARY } from '../../data/constants'
import { Button, Chip, Sheet } from '../../components'
import { t } from '../../i18n/strings'
import { hasFilters, type Filters } from './menuLogic'

export function FilterBar({ lang, filters, onChange }: { lang: Lang; filters: Filters; onChange: (f: Filters) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Allergen[]>([])
  const toggleDiet = (d: Dietary) =>
    onChange({ ...filters, diet: filters.diet.includes(d) ? filters.diet.filter((x) => x !== d) : [...filters.diet, d] })
  const openSheet = () => {
    setDraft(filters.avoid)
    setOpen(true)
  }
  const n = filters.avoid.length
  return (
    <section className="cust-filters" aria-label={t(lang, 'filter.allergens')}>
      <div className="cust-filters__row">
        {DIETARY.map((d) => (
          <Chip key={d} selected={filters.diet.includes(d)} onClick={() => toggleDiet(d)}>{t(lang, `diet.${d}`)}</Chip>
        ))}
        <Chip selected={n > 0} onClick={openSheet}>{n > 0 ? t(lang, 'filter.allergens.n', { n }) : t(lang, 'filter.allergens')}</Chip>
        {hasFilters(filters) && (
          <button type="button" className="cust-linkbtn" onClick={() => onChange({ diet: [], avoid: [] })}>{t(lang, 'filter.clear')}</button>
        )}
      </div>
      <p className="cust-filters__note">{t(lang, 'filter.note')}</p>
      <Sheet open={open} onClose={() => setOpen(false)} title={t(lang, 'filter.allergens.title')}>
        <p className="muted small">{t(lang, 'filter.allergens.help')}</p>
        <div className="cust-filters__row cust-filters__row--wrap">
          {ALLERGENS.map((a) => (
            <Chip
              key={a}
              selected={draft.includes(a)}
              onClick={() => setDraft((d) => (d.includes(a) ? d.filter((x) => x !== a) : [...d, a]))}
            >
              {t(lang, `allergen.${a}`)}
            </Chip>
          ))}
        </div>
        <div className="cust-sheet-actions">
          <Button variant="secondary" onClick={() => setDraft([])}>{t(lang, 'filter.clear')}</Button>
          <Button onClick={() => { onChange({ ...filters, avoid: draft }); setOpen(false) }}>{t(lang, 'filter.apply')}</Button>
        </div>
      </Sheet>
    </section>
  )
}
