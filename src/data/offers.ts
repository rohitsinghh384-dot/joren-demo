import type { I18n, Offer } from './types'

export const OFFER_LABEL: Record<Exclude<Offer, 'none'>, I18n> = {
  free_drink: {
    en: 'Free drink on your next visit',
    ja: '次回ご来店時にドリンク1杯無料',
    ko: '다음 방문 시 음료 1잔 무료',
    zh: '下次光臨免費贈送飲料一杯',
  },
  yen_300: {
    en: '¥300 off your next visit',
    ja: '次回ご来店時に300円引き',
    ko: '다음 방문 시 300엔 할인',
    zh: '下次光臨折抵 300 日圓',
  },
  pct_10: {
    en: '10% off your next visit',
    ja: '次回ご来店時に10%オフ',
    ko: '다음 방문 시 10% 할인',
    zh: '下次光臨享 9 折優惠',
  },
}

/** Short owner-facing names for the composer dropdown. */
export const OFFER_NAME: Record<Offer, string> = {
  none: 'No offer',
  free_drink: 'Free drink',
  yen_300: '¥300 off',
  pct_10: '10% off',
}
