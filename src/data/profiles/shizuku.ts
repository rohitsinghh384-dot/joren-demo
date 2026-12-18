import type { MenuItem, Restaurant } from '../types'
import type { Profile } from './types'

/** Fictional demo cafe. Categories map onto the shared ids: mains = Food, sides = Toast & bakes, desserts = Sweets. */
const restaurant = (): Restaurant => ({
  id: 'rest_shizuku',
  slug: 'shizuku',
  name: { ja: 'カフェしずく', en: 'Cafe Shizuku', ko: '카페 시즈쿠', zh: '雫咖啡' },
  area: 'Oita',
  tables: 10,
  plan: { basePriceJPY: 25000, chatbotAddOn: false, chatbotPriceJPY: 5000 },
  signupReward: {
    label: {
      en: 'Free coffee or tea on your next visit',
      ja: '次回ご来店時にコーヒーまたは紅茶1杯無料',
      ko: '다음 방문 시 커피 또는 홍차 1잔 무료',
      zh: '下次光臨免費贈送咖啡或紅茶一杯',
    },
    maxValueJPY: 520,
  },
  categoryLabels: {
    mains: { en: 'Food', ja: 'フード', ko: '식사', zh: '餐點' },
    sides: { en: 'Toast & bakes', ja: 'トースト・焼き菓子', ko: '토스트·베이커리', zh: '吐司與烘焙' },
    desserts: { en: 'Sweets', ja: 'スイーツ', ko: '디저트', zh: '甜點' },
    drinks: { en: 'Drinks', ja: 'ドリンク', ko: '음료', zh: '飲品' },
  },
  theme: 'cafe',
  coverImage: unsplash('1521017432531-fbd92d768814'),
  tagline: {
    en: 'Coffee, light meals and homemade sweets',
    ja: 'コーヒーと軽食、手づくりスイーツ',
    ko: '커피와 가벼운 식사, 직접 만든 디저트',
    zh: '咖啡、輕食與手作甜點',
  },
})

/** Free-licence Unsplash photos, hotlinked; sizes are added where they are shown (lib/img.ts). */
function unsplash(id: string): string {
  return `https://images.unsplash.com/photo-${id}`
}

type Def = Omit<MenuItem, 'soldOut'>
const ALL_OK: Def['dietary'] = ['vegetarian', 'no_pork', 'no_alcohol']

/** Photo per item. Names and descriptions below are written to match what each photo shows. */
const PHOTO: Record<string, string> = {
  'morning-set': '1465014925804-7b9ede58d0d7',
  'tamago-sando': '1528736235302-52922df5c122',
  napolitan: '1598866594230-a7c12756260f',
  'keema-curry': '1705313381636-672463bfa6fa',
  omurice: '1743148509702-2198b23ede1c',
  'veg-plate': '1644131448316-887558f9882b',
  'cinnamon-toast': '1597200284813-aeddf0653f54',
  scone: '1763390896467-1ca4a95c6261',
  soup: '1642463002619-f6e168821c56',
  'side-salad': '1605291535126-2d71fea483c1',
  pudding: '1780798465831-de1e4d58ee46',
  pancakes: '1612182062633-9ff3b3598e96',
  'matcha-parfait': '1791640627287-95100d78ee21',
  cheesecake: '1759303380841-55c09244fd2b',
  blend: '1442512595331-e89e73853f31',
  latte: '1760175445000-0e01e193d1cd',
  'matcha-latte': '1515823064-d6e0c04616a7',
  tea: '1762417582726-7a6ea816912e',
  'yuzu-soda': '1575596510825-f748919a2bf7',
  'craft-beer': '1644085159560-8b6745fc8b60',
}

const DEFS: Def[] = [
  // ---------- Food ----------
  {
    id: 'morning-set', category: 'mains', priceJPY: 780, emoji: '🍳', popular: true,
    name: { en: 'Morning set', ja: 'モーニングセット', ko: '모닝 세트', zh: '早餐套餐' },
    description: {
      en: 'Butter toast topped with a fried egg and tomato, with a small salad. Served until 11:00.',
      ja: '目玉焼きとトマトをのせたバタートースト、ミニサラダ付き。11時まで。',
      ko: '달걀 프라이와 토마토를 올린 버터 토스트, 미니 샐러드 포함. 오전 11시까지 제공.',
      zh: '奶油吐司放上荷包蛋與番茄，附小沙拉。供應至 11:00。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'tamago-sando', category: 'mains', priceJPY: 880, emoji: '🥪', popular: true,
    name: { en: 'Egg & cheese toastie', ja: 'たまごチーズのホットサンド', ko: '달걀 치즈 토스트 샌드위치', zh: '雞蛋起司熱壓三明治' },
    description: {
      en: 'Scrambled egg and melted cheese in a grill-pressed sandwich, served hot.',
      ja: 'スクランブルエッグととろけるチーズをはさんで、こんがり焼き上げたホットサンド。',
      ko: '스크램블 에그와 녹인 치즈를 넣고 노릇하게 눌러 구운 따뜻한 샌드위치.',
      zh: '夾入炒蛋與融化起司，熱壓烤得酥脆。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'napolitan', category: 'mains', priceJPY: 1050, emoji: '🍝',
    name: { en: 'Spaghetti Napolitan', ja: 'ナポリタン', ko: '나폴리탄 스파게티', zh: '拿坡里義大利麵' },
    description: {
      en: 'Old-style Japanese cafe pasta in a sweet tomato sauce with pork sausage, onion and green pepper.',
      ja: '昔ながらの喫茶店の味。ポークウインナー、玉ねぎ、ピーマンを甘めのトマトソースで。',
      ko: '옛날 일본 찻집 스타일. 돼지고기 소시지, 양파, 피망을 달콤한 토마토소스로 볶았어요.',
      zh: '懷舊日式喫茶店風味，以豬肉香腸、洋蔥、青椒拌炒甜番茄醬。',
    },
    dietary: ['no_alcohol'], allergens: ['wheat', 'milk'],
  },
  {
    id: 'keema-curry', category: 'mains', priceJPY: 1100, emoji: '🍛',
    name: { en: 'Japanese chicken curry', ja: 'チキンカレー', ko: '일본식 치킨 카레', zh: '日式雞肉咖哩' },
    description: {
      en: 'Mild, slow-cooked chicken curry with rice and a little pickled ginger.',
      ja: 'じっくり煮込んだまろやかなチキンカレー。ごはんと紅しょうが添え。',
      ko: '푹 끓인 순한 치킨 카레. 밥과 초생강 약간 곁들임.',
      zh: '慢火燉煮的溫和雞肉咖哩，附白飯與少許紅薑。',
    },
    dietary: ['no_pork', 'no_alcohol'], allergens: ['wheat'],
  },
  {
    id: 'omurice', category: 'mains', priceJPY: 1150, emoji: '🍚',
    name: { en: 'Omurice', ja: 'オムライス', ko: '오므라이스', zh: '蛋包飯' },
    description: {
      en: 'Chicken ketchup rice wrapped in a soft omelette, with demi-glace sauce.',
      ja: 'チキンライスをふんわり卵で包み、デミグラスソースで。',
      ko: '치킨 케첩 라이스를 부드러운 달걀로 감싸고 데미글라스 소스를 뿌렸어요.',
      zh: '番茄雞肉炒飯包上滑嫩蛋皮，淋上多蜜醬。',
    },
    dietary: ['no_pork', 'no_alcohol'], allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'veg-plate', category: 'mains', priceJPY: 1000, emoji: '🥗',
    name: { en: 'Vegetable rice bowl', ja: '季節野菜のライスボウル', ko: '채소 라이스 볼', zh: '季節蔬菜飯碗' },
    description: {
      en: 'Chopped seasonal vegetables over rice, with a light soy and sesame dressing.',
      ja: '刻んだ旬の野菜をごはんにのせて。しょうゆとごまのドレッシングで。',
      ko: '잘게 썬 제철 채소를 밥 위에 올리고 간장 참깨 드레싱을 곁들였어요.',
      zh: '切丁時蔬鋪在白飯上，佐清爽醬油芝麻醬。',
    },
    dietary: ALL_OK, allergens: [],
  },
  // ---------- Toast & bakes ----------
  {
    id: 'cinnamon-toast', category: 'sides', priceJPY: 480, emoji: '🍞',
    name: { en: 'Cinnamon French toast', ja: 'シナモンフレンチトースト', ko: '시나몬 프렌치토스트', zh: '肉桂法式吐司' },
    description: {
      en: 'Egg-soaked toast, pan-fried in butter, with cinnamon sugar and a few blueberries.',
      ja: '卵液にひたしてバターで焼いたトーストに、シナモンシュガーとブルーベリー。',
      ko: '달걀물에 적셔 버터에 구운 토스트에 시나몬 설탕과 블루베리.',
      zh: '吐司浸蛋液後以奶油煎香，撒上肉桂糖並放幾顆藍莓。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'scone', category: 'sides', priceJPY: 420, emoji: '🥐', popular: true,
    name: { en: 'Scone with cream and jam', ja: 'スコーン(クリーム・ジャム付き)', ko: '스콘(크림·잼 포함)', zh: '司康（附奶油與果醬）' },
    description: {
      en: 'Baked every morning. Served warm with clotted cream and seasonal jam.',
      ja: '毎朝焼き上げ。クロテッドクリームと季節のジャムを添えて温かく。',
      ko: '매일 아침 구워요. 클로티드 크림과 제철 잼을 곁들여 따뜻하게.',
      zh: '每天早上現烤，溫熱上桌，附凝脂奶油與季節果醬。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'soup', category: 'sides', priceJPY: 450, emoji: '🥣',
    name: { en: 'Potato soup', ja: 'じゃがいものポタージュ', ko: '감자 수프', zh: '馬鈴薯濃湯' },
    description: {
      en: 'Creamy potato and onion soup. Made without meat stock.',
      ja: 'じゃがいもと玉ねぎのなめらかなスープ。肉のだし不使用。',
      ko: '감자와 양파로 만든 부드러운 수프. 고기 육수를 사용하지 않아요.',
      zh: '馬鈴薯與洋蔥熬成的滑順濃湯，不使用肉類高湯。',
    },
    dietary: ALL_OK, allergens: ['milk'],
  },
  {
    id: 'side-salad', category: 'sides', priceJPY: 380, emoji: '🥬',
    name: { en: 'Side salad', ja: 'サイドサラダ', ko: '사이드 샐러드', zh: '小份沙拉' },
    description: {
      en: 'Leaves, tomatoes, cucumber and chickpeas with a yuzu dressing on the side.',
      ja: 'リーフ、トマト、きゅうり、ひよこ豆に、柚子ドレッシングを添えて。',
      ko: '잎채소, 토마토, 오이, 병아리콩에 유자 드레싱을 곁들였어요.',
      zh: '生菜、番茄、小黃瓜與鷹嘴豆，附柚子醬。',
    },
    dietary: ALL_OK, allergens: [],
  },
  // ---------- Sweets ----------
  {
    id: 'pudding', category: 'desserts', priceJPY: 520, emoji: '🍮', popular: true,
    name: { en: 'Classic custard pudding', ja: '昔ながらのかためプリン', ko: '클래식 커스터드 푸딩', zh: '懷舊卡士達布丁' },
    description: {
      en: 'Firm, old-style pudding with dark caramel and a little whipped cream.',
      ja: 'ほろ苦カラメルの、かための昔ながらのプリン。生クリーム添え。',
      ko: '쌉싸름한 캐러멜을 올린 단단한 옛날식 푸딩. 휘핑크림 곁들임.',
      zh: '口感紮實的懷舊布丁，搭配微苦焦糖與少許鮮奶油。',
    },
    dietary: ALL_OK, allergens: ['egg', 'milk'],
  },
  {
    id: 'pancakes', category: 'desserts', priceJPY: 1180, emoji: '🥞', popular: true,
    name: { en: 'Berry pancakes', ja: 'ベリーのパンケーキ', ko: '베리 팬케이크', zh: '莓果鬆餅' },
    description: {
      en: 'A stack of fluffy pancakes with fresh raspberries and maple syrup. Takes about 15 minutes.',
      ja: 'ふんわり重ねたパンケーキに、フレッシュなラズベリーとメープルシロップ。焼き上がりまで約15分。',
      ko: '폭신한 팬케이크에 신선한 라즈베리와 메이플 시럽. 약 15분 소요.',
      zh: '鬆軟疊層鬆餅，搭配新鮮覆盆莓與楓糖漿。約需 15 分鐘。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  {
    id: 'matcha-parfait', category: 'desserts', priceJPY: 980, emoji: '🍨',
    name: { en: 'Matcha parfait', ja: '抹茶パフェ', ko: '말차 파르페', zh: '抹茶聖代' },
    description: {
      en: 'Matcha ice cream and cream in a tall glass, with strawberries, mochi and a small macaron.',
      ja: '抹茶アイスとクリームに、いちご、おもち、小さなマカロンをのせて。',
      ko: '말차 아이스크림과 크림에 딸기, 찹쌀떡, 작은 마카롱을 올렸어요.',
      zh: '高腳杯裝抹茶冰淇淋與鮮奶油，搭配草莓、麻糬與小馬卡龍。',
    },
    dietary: ALL_OK, allergens: ['egg', 'milk'],
  },
  {
    id: 'cheesecake', category: 'desserts', priceJPY: 580, emoji: '🍰',
    name: { en: 'Basque cheesecake', ja: 'バスクチーズケーキ', ko: '바스크 치즈케이크', zh: '巴斯克乳酪蛋糕' },
    description: {
      en: 'Burnt on top, creamy in the middle.',
      ja: '表面は香ばしく、中はとろり。',
      ko: '겉은 노릇하게 그을리고 속은 크리미하게.',
      zh: '表面焦香，內部綿密滑順。',
    },
    dietary: ALL_OK, allergens: ['wheat', 'egg', 'milk'],
  },
  // ---------- Drinks ----------
  {
    id: 'blend', category: 'drinks', priceJPY: 500, emoji: '☕', popular: true,
    name: { en: 'House blend coffee', ja: 'しずくブレンド', ko: '하우스 블렌드 커피', zh: '招牌綜合咖啡' },
    description: {
      en: 'Hand-drip medium roast. Hot or iced. Refills ¥200.',
      ja: 'ハンドドリップの中煎り。ホット・アイス。おかわり200円。',
      ko: '핸드드립 미디엄 로스트. 따뜻하게 또는 아이스로. 리필 200엔.',
      zh: '手沖中焙咖啡，可選熱飲或冰飲。續杯 200 日圓。',
    },
    dietary: ALL_OK, allergens: [],
  },
  {
    id: 'latte', category: 'drinks', priceJPY: 580, emoji: '🥛',
    name: { en: 'Cafe latte', ja: 'カフェラテ', ko: '카페라테', zh: '咖啡拿鐵' },
    description: {
      en: 'Espresso with steamed milk. Oat milk on request.',
      ja: 'エスプレッソとスチームミルク。オーツミルクにも変更できます。',
      ko: '에스프레소와 스팀 우유. 귀리 우유로 변경 가능.',
      zh: '濃縮咖啡加蒸氣牛奶，可改燕麥奶。',
    },
    dietary: ALL_OK, allergens: ['milk'],
  },
  {
    id: 'matcha-latte', category: 'drinks', priceJPY: 620, emoji: '🍵',
    name: { en: 'Matcha latte', ja: '抹茶ラテ', ko: '말차 라테', zh: '抹茶拿鐵' },
    description: {
      en: 'Whisked matcha with milk, lightly sweet.',
      ja: '点てた抹茶とミルクで、ほんのり甘く。',
      ko: '격불한 말차와 우유로 은은하게 달콤하게.',
      zh: '現刷抹茶加牛奶，微甜。',
    },
    dietary: ALL_OK, allergens: ['milk'],
  },
  {
    id: 'tea', category: 'drinks', priceJPY: 520, emoji: '🫖',
    name: { en: 'Black tea pot', ja: '紅茶(ポット)', ko: '홍차(포트)', zh: '紅茶（壺）' },
    description: {
      en: 'A pot of Assam or Earl Grey, about two cups. Hot or iced.',
      ja: 'アッサムまたはアールグレイをポットで。約2杯分。ホット・アイス。',
      ko: '아삼 또는 얼그레이를 포트로. 약 2잔. 따뜻하게 또는 아이스로.',
      zh: '阿薩姆或伯爵茶一壺，約兩杯。可選熱飲或冰飲。',
    },
    dietary: ALL_OK, allergens: [],
  },
  {
    id: 'yuzu-soda', category: 'drinks', priceJPY: 550, emoji: '🍋',
    name: { en: 'Yuzu lemon soda', ja: 'ゆずレモンソーダ', ko: '유자 레몬 소다', zh: '柚子檸檬氣泡飲' },
    description: {
      en: 'Our own yuzu syrup with sparkling water, lemon, mint and ice.',
      ja: '自家製ゆずシロップを炭酸で割り、レモンとミントを添えて。',
      ko: '직접 만든 유자 시럽에 탄산수, 레몬, 민트, 얼음.',
      zh: '自製柚子糖漿加氣泡水、檸檬、薄荷與冰塊。',
    },
    dietary: ALL_OK, allergens: [],
  },
  {
    id: 'craft-beer', category: 'drinks', priceJPY: 750, emoji: '🍺',
    name: { en: 'Local craft beer', ja: 'クラフトビール', ko: '로컬 크래프트 맥주', zh: '在地精釀啤酒' },
    description: {
      en: 'A rotating bottle from a Kyushu brewery. From 15:00.',
      ja: '九州のブルワリーの瓶ビールを日替わりで。15時から。',
      ko: '규슈 양조장의 병맥주를 매일 바꿔 제공. 오후 3시부터.',
      zh: '每日輪替的九州酒廠瓶裝啤酒。15:00 起供應。',
    },
    dietary: ['vegetarian', 'no_pork'], allergens: ['wheat'],
  },
]

export const shizuku: Profile = {
  kind: 'Cafe',
  restaurant,
  buildMenu: () => DEFS.map((d) => ({ ...d, ...(PHOTO[d.id] ? { image: unsplash(PHOTO[d.id]) } : {}), soldOut: false })),
  seed: {
    early: [8, 10],
    late: [12, 16],
    earlyShare: 0.35,
    alcoholFrom: 15,
    mainWeights: ['morning-set', 'tamago-sando', 'tamago-sando', 'napolitan', 'keema-curry', 'omurice', 'omurice', 'veg-plate'],
    mainChance: 0.55,
    sideChance: 0.3,
    dessertChance: 0.5,
    drinkChance: 0.95,
    notes: ['Oat milk please', 'Iced, not hot', 'Less sugar please'],
    campaigns: [
      {
        id: 'cmp_rainy', name: 'Rainy afternoon', segment: 'all', offer: 'yen_300', daysAgo: 21, responseRate: 0.2,
        body: 'Rainy afternoon? Come and dry off with a warm drink and a slice of cake at Cafe Shizuku. Show this message for ¥300 off.\n雨の午後はカフェしずくで温かい一杯とケーキを。このメッセージで300円引き。',
      },
      {
        id: 'cmp_miss', name: 'We miss you', segment: 'lapsed', offer: 'free_drink', daysAgo: 10, responseRate: 0.4,
        body: 'It has been a while! New seasonal parfait is on the menu, and your next drink is on us.\nお久しぶりです。季節のパフェが始まりました。次回ドリンク1杯サービスします。',
      },
    ],
  },
  templates: [
    {
      id: 'new', label: 'New seasonal sweet', name: 'New seasonal sweet',
      body: 'Hello from Cafe Shizuku! Our new seasonal parfait starts this week, made with fresh local fruit. Come and try it with a coffee.',
    },
    {
      id: 'rain', label: 'Rainy day', name: 'Rainy day',
      body: 'It is a rainy day, and Cafe Shizuku is warm and quiet inside. Stop by for a hot drink and a freshly baked scone. We are open as usual.',
    },
    {
      id: 'miss', label: 'We miss you', name: 'We miss you',
      body: 'Hello from Cafe Shizuku! It has been a while since your last visit and we miss you. Your usual seat is waiting, come back and see us soon.',
    },
  ],
}
