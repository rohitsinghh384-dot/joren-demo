import type { Customer, Restaurant, Reward } from './types'

/** Message sent through the customer's channel when their signup reward is issued. */
export function signupRewardMessage(
  customer: Customer,
  reward: Reward,
  restaurant: Restaurant,
): { subject: string; body: string } {
  const l = customer.language
  const label = reward.label[l]
  const name = customer.displayName
  const shop = restaurant.name[l] ?? restaurant.name.en
  switch (l) {
    case 'ja':
      return {
        subject: `${shop}からのプレゼント`,
        body: `${name}さん、ご来店ありがとうございました!\n${label}\nクーポンコード: ${reward.code}\n次回、スタッフにこのコードをお伝えください。`,
      }
    case 'ko':
      return {
        subject: `${shop}에서 드리는 선물`,
        body: `${name}님, 방문해 주셔서 감사합니다!\n${label}\n쿠폰 코드: ${reward.code}\n다음 방문 때 직원에게 이 코드를 보여 주세요.`,
      }
    case 'zh':
      return {
        subject: `${shop} 的小禮物`,
        body: `${name}，感謝您的光臨！\n${label}\n優惠代碼：${reward.code}\n下次用餐時請向店員出示此代碼。`,
      }
    default:
      return {
        subject: `A little thank-you from ${shop}`,
        body: `Hi ${name}, thanks for visiting!\n${label}\nYour code: ${reward.code}\nJust show this to our staff on your next visit.`,
      }
  }
}

export function campaignBody(body: string, reward?: Reward | null): string {
  return reward ? `${body}\n\n${reward.label.en} — code ${reward.code}` : body
}
