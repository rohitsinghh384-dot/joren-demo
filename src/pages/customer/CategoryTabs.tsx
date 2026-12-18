import type { Lang } from '../../data/types'
import { t } from '../../i18n/strings'
import type { SectionId } from './menuLogic'

export function CategoryTabs({
  lang, sections, active, onPick,
}: { lang: Lang; sections: SectionId[]; active: SectionId; onPick: (s: SectionId) => void }) {
  return (
    <nav className="cust-tabs" aria-label="Menu categories">
      {sections.map((s) => (
        <button key={s} type="button" className={s === active ? 'is-on' : ''} aria-current={s === active ? 'true' : undefined} onClick={() => onPick(s)}>
          {t(lang, `cat.${s}`)}
        </button>
      ))}
    </nav>
  )
}
