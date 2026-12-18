import type { MenuItem } from './types'

type Def = Omit<MenuItem, 'soldOut'>

const DEFS: Def[] = [
  // ---------- Mains ----------
  {
    id: 'toriten', category: 'mains', priceJPY: 1280, emoji: '🍗', popular: true,
    name: { en: 'Toriten set', ja: 'とり天定食', ko: '토리텐 정식', zh: '酥炸雞天婦羅定食' },
    description: {
      en: "Oita's famous crispy chicken tempura with ponzu and mustard. Comes with rice, miso soup and pickles.",
      ja: '大分名物、サクサクのとり天。ポン酢とからしでどうぞ。ご飯・味噌汁・漬物付き。',
      ko: '오이타 명물 닭고기 튀김(토리텐). 폰즈 소스와 겨자를 곁들여 드세요. 밥, 된장국, 절임 반찬 포함.',
      zh: '大分名物，酥脆的炸雞天婦羅，搭配柚子醋與黃芥末。附白飯、味噌湯與醬菜。',
    },
    dietary: [], allergens: ['wheat', 'egg'],
  },
  {
    id: 'jigoku-mushi', category: 'mains', priceJPY: 1100, emoji: '🥦', popular: true,
    name: { en: 'Jigoku-mushi steamed vegetable basket', ja: '地獄蒸し野菜かご', ko: '지옥찜 채소 바구니', zh: '地獄蒸蔬菜籃' },
    description: {
      en: "Seasonal vegetables steamed in Kannawa's natural hot-spring steam, with a sesame miso dip.",
      ja: '鉄輪の温泉の蒸気で蒸し上げた旬の野菜。ごま味噌だれでどうぞ。',
      ko: '간나와 온천의 천연 증기로 쪄낸 제철 채소. 참깨 된장 소스와 함께 드세요.',
      zh: '以鐵輪溫泉天然蒸氣蒸熟的時令蔬菜，佐芝麻味噌醬。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
  {
    id: 'reimen', category: 'mains', priceJPY: 980, emoji: '🍜',
    name: { en: 'Beppu reimen', ja: '別府冷麺', ko: '벳푸 냉면', zh: '別府冷麵' },
    description: {
      en: 'Chewy wheat noodles in a chilled beef broth, topped with kimchi and cucumber. Beppu soul food.',
      ja: 'コシのある麺を冷たい牛だしで。キムチときゅうりをのせた別府のソウルフード。',
      ko: '쫄깃한 면을 차가운 소고기 육수에 담고 김치와 오이를 올린 벳푸의 소울 푸드.',
      zh: 'Q彈麵條搭配冰涼牛骨高湯，上面放泡菜與小黃瓜，是別府的靈魂美食。',
    },
    dietary: [], allergens: ['wheat'],
  },
  {
    id: 'dango-jiru', category: 'mains', priceJPY: 900, emoji: '🍲',
    name: { en: 'Dango-jiru noodle soup', ja: 'だんご汁', ko: '단고지루 수제비 국', zh: '團子湯' },
    description: {
      en: 'Hand-pulled flat dumplings in a warm chicken and miso soup with root vegetables.',
      ja: '手でのばした平たい団子を、鶏と根菜の味噌仕立てのあたたかい汁で。',
      ko: '손으로 늘린 납작한 수제비를 닭고기와 뿌리채소가 든 따뜻한 된장국에 넣었어요.',
      zh: '手拉扁麵糰子，搭配雞肉與根莖類蔬菜的溫潤味噌湯。',
    },
    dietary: ['no_pork'], allergens: ['wheat'],
  },
  {
    id: 'karaage', category: 'mains', priceJPY: 1180, emoji: '🍱',
    name: { en: 'Chicken karaage set', ja: '唐揚げ定食', ko: '닭튀김(가라아게) 정식', zh: '日式炸雞塊定食' },
    description: {
      en: 'Juicy ginger-soy marinated fried chicken with shredded cabbage, rice, miso soup and pickles.',
      ja: '生姜醤油に漬け込んだジューシーな唐揚げ。キャベツ、ご飯、味噌汁、漬物付き。',
      ko: '생강 간장에 재운 육즙 가득한 닭튀김. 양배추, 밥, 된장국, 절임 반찬 포함.',
      zh: '以薑汁醬油醃漬的多汁炸雞塊，附高麗菜絲、白飯、味噌湯與醬菜。',
    },
    dietary: [], allergens: ['wheat'],
  },
  {
    id: 'veg-curry', category: 'mains', priceJPY: 950, emoji: '🍛', spicy: true,
    name: { en: 'Vegetable curry', ja: '野菜カレー', ko: '채소 카레', zh: '蔬菜咖哩' },
    description: {
      en: 'Slow-cooked seasonal vegetables in a medium-spicy Japanese curry, served with rice.',
      ja: '旬の野菜をじっくり煮込んだ中辛のカレー。ご飯付き。',
      ko: '제철 채소를 푹 끓인 중간 맵기의 일본식 카레. 밥 포함.',
      zh: '時令蔬菜慢火燉煮的中辣日式咖哩，附白飯。',
    },
    dietary: ['vegetarian', 'no_pork'], allergens: ['wheat', 'milk'],
  },
  {
    id: 'fish-set', category: 'mains', priceJPY: 1450, emoji: '🐟',
    name: { en: 'Seasonal fish set', ja: '季節の焼き魚定食', ko: '제철 생선구이 정식', zh: '當季烤魚定食' },
    description: {
      en: 'Grilled fish of the day from Beppu Bay, with rice, miso soup and two small side dishes.',
      ja: '別府湾で獲れた本日の焼き魚。ご飯、味噌汁、小鉢二品付き。',
      ko: '벳푸만에서 잡은 오늘의 생선구이. 밥, 된장국, 작은 반찬 두 가지 포함.',
      zh: '別府灣當日捕撈的烤魚，附白飯、味噌湯與兩樣小菜。',
    },
    dietary: ['no_pork'], allergens: [],
  },
  // ---------- Sides ----------
  {
    id: 'edamame', category: 'sides', priceJPY: 380, emoji: '🌱',
    name: { en: 'Edamame', ja: '枝豆', ko: '에다마메', zh: '毛豆' },
    description: {
      en: 'Young soybeans boiled in the pod with a pinch of sea salt.',
      ja: '塩ゆでした枝豆。お酒にも、ご飯のお供にも。',
      ko: '소금을 살짝 넣고 꼬투리째 삶은 풋콩.',
      zh: '帶莢水煮並撒上少許海鹽的毛豆。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
  {
    id: 'gyoza', category: 'sides', priceJPY: 480, emoji: '🥟',
    name: { en: 'Pork gyoza', ja: '焼き餃子', ko: '돼지고기 군만두', zh: '豬肉煎餃' },
    description: {
      en: 'Six pan-fried dumplings filled with pork and cabbage, crisp on the bottom.',
      ja: '豚肉とキャベツの餃子6個。底はパリッと香ばしく。',
      ko: '돼지고기와 양배추를 넣은 군만두 6개. 바닥이 바삭해요.',
      zh: '豬肉高麗菜內餡的煎餃六個，底部香脆。',
    },
    dietary: [], allergens: ['wheat'],
  },
  {
    id: 'onsen-egg', category: 'sides', priceJPY: 200, emoji: '🥚',
    name: { en: 'Onsen egg', ja: '温泉たまご', ko: '온천 달걀', zh: '溫泉蛋' },
    description: {
      en: 'Slow-cooked egg with a silky, half-set yolk, in light dashi soy.',
      ja: 'とろりと仕上げた温泉たまご。やさしいだし醤油で。',
      ko: '노른자가 부드럽게 익은 온천 달걀. 은은한 다시 간장 소스.',
      zh: '蛋黃滑嫩半熟的溫泉蛋，淋上清爽的高湯醬油。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: ['egg'],
  },
  {
    id: 'kabosu-salad', category: 'sides', priceJPY: 520, emoji: '🥗',
    name: { en: 'Kabosu salad', ja: 'かぼすサラダ', ko: '카보스 샐러드', zh: '臭橙沙拉' },
    description: {
      en: "Crisp greens and radish with a light kabosu citrus dressing. Kabosu is Oita's signature citrus.",
      ja: 'シャキシャキ野菜に、大分名産かぼすの爽やかなドレッシング。',
      ko: '아삭한 채소에 오이타 특산 감귤 카보스 드레싱을 곁들였어요.',
      zh: '清脆蔬菜與白蘿蔔，淋上大分特產臭橙的清爽醬汁。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
  // ---------- Desserts ----------
  {
    id: 'jigoku-purin', category: 'desserts', priceJPY: 450, emoji: '🍮', popular: true,
    name: { en: 'Jigoku purin', ja: '地獄蒸しプリン', ko: '지옥찜 푸딩', zh: '地獄蒸布丁' },
    description: {
      en: 'Rich custard pudding steamed in hot-spring steam, with caramel sauce.',
      ja: '温泉の蒸気でじっくり蒸し上げた、濃厚なカスタードプリン。',
      ko: '온천 증기로 천천히 쪄낸 진한 커스터드 푸딩. 캐러멜 소스 포함.',
      zh: '以溫泉蒸氣慢蒸的濃郁卡士達布丁，淋上焦糖醬。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: ['egg', 'milk'],
  },
  {
    id: 'matcha-ice', category: 'desserts', priceJPY: 400, emoji: '🍨',
    name: { en: 'Matcha ice cream', ja: '抹茶アイス', ko: '말차 아이스크림', zh: '抹茶冰淇淋' },
    description: {
      en: 'Creamy ice cream with a gentle bitterness of Japanese green tea.',
      ja: '抹茶のほろ苦さが引き立つ、なめらかなアイスクリーム。',
      ko: '일본 녹차의 은은한 쌉싸름함이 살아 있는 부드러운 아이스크림.',
      zh: '綿密滑順，帶有日本綠茶淡淡微苦的冰淇淋。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: ['milk'],
  },
  // ---------- Drinks ----------
  {
    id: 'beer', category: 'drinks', priceJPY: 600, emoji: '🍺',
    name: { en: 'Draft beer', ja: '生ビール', ko: '생맥주', zh: '生啤酒' },
    description: {
      en: 'Ice-cold draft lager, medium glass.',
      ja: 'キンキンに冷えた生ビール。中ジョッキ。',
      ko: '시원하게 얼린 생맥주. 중간 사이즈 잔.',
      zh: '冰涼的生啤酒，中杯。',
    },
    dietary: [], allergens: [],
  },
  {
    id: 'kabosu-sour', category: 'drinks', priceJPY: 550, emoji: '🍋',
    name: { en: 'Kabosu sour', ja: 'かぼすサワー', ko: '카보스 사워', zh: '臭橙沙瓦' },
    description: {
      en: 'Shochu and fresh kabosu citrus with soda. Light and refreshing.',
      ja: '焼酎とかぼす果汁のソーダ割り。さっぱり爽やか。',
      ko: '소주와 카보스 과즙을 탄산수에 섞은 가볍고 상큼한 사워.',
      zh: '燒酎加臭橙果汁與氣泡水，清爽順口。',
    },
    dietary: [], allergens: [],
  },
  {
    id: 'ramune', category: 'drinks', priceJPY: 300, emoji: '🥤',
    name: { en: 'Ramune', ja: 'ラムネ', ko: '라무네', zh: '彈珠汽水' },
    description: {
      en: 'Classic Japanese fizzy soda in the glass bottle with a marble.',
      ja: 'ビー玉入りのガラス瓶が懐かしい、定番の炭酸飲料。',
      ko: '구슬이 들어 있는 유리병에 담긴 일본 전통 탄산음료.',
      zh: '裝在附彈珠玻璃瓶裡的經典日式汽水。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
  {
    id: 'oolong', category: 'drinks', priceJPY: 250, emoji: '🍵',
    name: { en: 'Oolong tea', ja: '烏龍茶', ko: '우롱차', zh: '烏龍茶' },
    description: {
      en: 'Unsweetened oolong tea, hot or iced.',
      ja: '無糖の烏龍茶。ホットもアイスも。',
      ko: '무가당 우롱차. 따뜻하게 또는 차갑게.',
      zh: '無糖烏龍茶，可選熱飲或冰飲。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
  {
    id: 'kabosu-juice', category: 'drinks', priceJPY: 350, emoji: '🧃',
    name: { en: 'Kabosu juice', ja: 'かぼすジュース', ko: '카보스 주스', zh: '臭橙果汁' },
    description: {
      en: 'Sweet-tart juice pressed from Oita kabosu citrus, served over ice.',
      ja: '大分産かぼすを搾った、甘酸っぱいジュース。氷入り。',
      ko: '오이타산 카보스를 짜 만든 새콤달콤한 주스. 얼음과 함께 제공.',
      zh: '以大分產臭橙榨成的酸甜果汁，加冰飲用。',
    },
    dietary: ['vegetarian', 'no_pork', 'no_alcohol'], allergens: [],
  },
]

export const buildMenu = (): MenuItem[] => DEFS.map((d) => ({ ...d, soldOut: false }))
