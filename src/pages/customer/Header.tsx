import { Link } from 'react-router-dom'
import type { Lang, Restaurant } from '../../data/types'
import { LANGS, LANG_LABEL } from '../../data/constants'
import { t } from '../../i18n/strings'

export function Header({
  lang, onLang, restaurant, table, profileHref,
}: { lang: Lang; onLang: (l: Lang) => void; restaurant: Restaurant; table: number; profileHref: string | null }) {
  const name = lang === 'ja' ? restaurant.name.ja : lang === 'en' ? restaurant.name.en : t(lang, 'common.restaurant')
  return (
    <header className="cust-header">
      <div className="cust-header__top">
        <div className="cust-header__title">
          <h1 className="cust-header__name">{name}</h1>
          {lang !== 'ja' && <p className="cust-header__ja">{restaurant.name.ja}</p>}
        </div>
        <span className="cust-chip-table">{t(lang, 'header.table', { n: table })}</span>
      </div>
      <div className="cust-header__bottom">
        <div className="cust-lang" role="group" aria-label={t(lang, 'common.language')}>
          {LANGS.map((l) => (
            <button key={l} type="button" aria-pressed={l === lang} className={l === lang ? 'is-on' : ''} onClick={() => onLang(l)}>
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
        {profileHref && <Link className="cust-header__me" to={profileHref}>{t(lang, 'header.profile')}</Link>}
      </div>
    </header>
  )
}
