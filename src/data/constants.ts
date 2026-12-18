import type { Allergen, Category, Dietary, Lang } from './types'

export const LANGS: Lang[] = ['en', 'ja', 'ko', 'zh']
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', ja: '日本語', ko: '한국어', zh: '中文' }
export const ALLERGENS: Allergen[] = ['wheat', 'egg', 'milk', 'shrimp', 'crab', 'soba', 'peanut']
export const DIETARY: Dietary[] = ['vegetarian', 'no_pork', 'no_alcohol']
export const CATEGORIES: Category[] = ['mains', 'sides', 'desserts', 'drinks']
export const RESTAURANT_SLUG = 'hinata'
