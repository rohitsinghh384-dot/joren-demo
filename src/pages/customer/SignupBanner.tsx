import type { Customer, Lang } from '../../data/types'
import { t } from '../../i18n/strings'

export function SignupBanner({
  lang, customer, rewardCount, onSignUp,
}: { lang: Lang; customer: Customer | null; rewardCount: number; onSignUp: () => void }) {
  if (customer) {
    const rewards =
      rewardCount === 0 ? t(lang, 'banner.rewards.zero') : rewardCount === 1 ? t(lang, 'banner.rewards.one') : t(lang, 'banner.rewards.many', { n: rewardCount })
    return (
      <div className="cust-banner">
        <div>
          <p className="cust-banner__title">{t(lang, 'banner.welcome', { name: customer.displayName })}</p>
          <p className="cust-banner__sub">{rewards}</p>
        </div>
      </div>
    )
  }
  return (
    <button type="button" className="cust-banner cust-banner--cta" onClick={onSignUp}>
      <span>
        <span className="cust-banner__title">🎁 {t(lang, 'banner.title')}</span>
        <span className="cust-banner__sub">{t(lang, 'banner.sub')}</span>
      </span>
      <span className="cust-banner__go">{t(lang, 'banner.cta')} ›</span>
    </button>
  )
}
