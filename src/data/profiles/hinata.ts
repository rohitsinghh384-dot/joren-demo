import type { Restaurant } from '../types'
import { buildMenu } from '../menu'
import type { Profile } from './types'

const restaurant = (): Restaurant => ({
  id: 'rest_hinata',
  slug: 'hinata',
  name: { ja: '食堂ひなた', en: 'Shokudo Hinata', ko: '쇼쿠도 히나타', zh: '食堂日向' },
  area: 'Kannawa, Beppu',
  tables: 8,
  plan: { basePriceJPY: 25000, chatbotAddOn: false, chatbotPriceJPY: 5000 },
  signupReward: {
    label: {
      en: 'Free soft drink on your next visit',
      ja: '次回ご来店時にソフトドリンク1杯無料',
      ko: '다음 방문 시 소프트드링크 1잔 무료',
      zh: '下次光臨免費贈送軟性飲料一杯',
    },
    maxValueJPY: 350,
  },
})

export const hinata: Profile = {
  kind: 'Restaurant',
  restaurant,
  buildMenu,
  seed: {
    early: [11, 13],
    late: [17, 20],
    earlyShare: 0.55,
    alcoholFrom: 16,
    mainWeights: ['toriten', 'toriten', 'jigoku-mushi', 'reimen', 'dango-jiru', 'karaage', 'karaage', 'veg-curry', 'fish-set'],
    mainChance: 1,
    sideChance: 0.45,
    dessertChance: 0.25,
    drinkChance: 0.7,
    notes: ['No wasabi', 'Less spicy please', 'Sauce on the side'],
    campaigns: [
      {
        id: 'cmp_rainy', name: 'Rainy Tuesday', segment: 'all', offer: 'yen_300', daysAgo: 21, responseRate: 0.2,
        body: 'Rainy day in Beppu? Stay warm with a hot bowl at Shokudo Hinata. Show this message for ¥300 off.\n雨の日は食堂ひなたで温かいごはんを。このメッセージで300円引き。',
      },
      {
        id: 'cmp_miss', name: 'We miss you', segment: 'lapsed', offer: 'free_drink', daysAgo: 10, responseRate: 0.4,
        body: 'It has been a while! Come back for a hot Jigoku-mushi basket and a free soft drink on us.\nお久しぶりです。地獄蒸しと一緒にドリンク1杯サービスします。',
      },
    ],
  },
  templates: [
    {
      id: 'sat', label: 'Saturday special', name: 'Saturday special',
      body: 'Hello from Shokudo Hinata! This Saturday our kitchen is serving a special set lunch made with seasonal Beppu vegetables. We would love to see you again.',
    },
    {
      id: 'rain', label: 'Rainy day', name: 'Rainy day',
      body: 'It is a rainy day in Kannawa, and Shokudo Hinata is warm and dry inside. Stop by for a hot bowl and something comforting. We are open as usual.',
    },
    {
      id: 'miss', label: 'We miss you', name: 'We miss you',
      body: 'Hello from Shokudo Hinata! It has been a while since your last visit and we miss you. Come back and see us soon, we would be happy to welcome you again.',
    },
  ],
}
