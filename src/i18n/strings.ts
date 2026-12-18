import type { Lang, I18n } from '../data/types'

/** Each entry is [en, ja, ko, zh(Traditional)]. Use {name}-style placeholders with t(lang, key, params). */
type Row = readonly [string, string, string, string]

const D = {
  // ---- common ----
  'common.close': ['Close', '閉じる', '닫기', '關閉'],
  'common.cancel': ['Cancel', 'キャンセル', '취소', '取消'],
  'common.back': ['Back', '戻る', '뒤로', '返回'],
  'common.done': ['Done', '完了', '완료', '完成'],
  'common.items': ['{n} items', '{n}点', '{n}개', '{n} 項'],
  'common.item1': ['1 item', '1点', '1개', '1 項'],
  'common.approx': ['approx.', '約', '약', '約'],
  'common.guest': ['Guest', 'ゲスト', '게스트', '訪客'],
  'common.language': ['Language', '言語', '언어', '語言'],
  'common.restaurant': ['Shokudo Hinata', '食堂ひなた', '쇼쿠도 히나타', '食堂日向'],

  // ---- header ----
  'header.table': ['Table {n}', 'テーブル {n}', '테이블 {n}', '{n}號桌'],
  'header.profile': ['My page', 'マイページ', '내 정보', '我的頁面'],

  // ---- sign-up banner ----
  'banner.title': ['Get a free drink on your next visit', '次回ご来店でドリンク1杯無料', '다음 방문 시 음료 1잔 무료', '下次光臨免費送飲料一杯'],
  'banner.sub': ['Sign up in 10 seconds with LINE or email.', 'LINEまたはメールで10秒で登録。', 'LINE 또는 이메일로 10초 만에 가입하세요.', '用 LINE 或電子郵件 10 秒完成註冊。'],
  'banner.cta': ['Sign up', '登録する', '가입하기', '立即註冊'],
  'banner.welcome': ['Welcome back, {name}', 'おかえりなさい、{name}さん', '다시 오신 것을 환영합니다, {name}님', '歡迎回來，{name}'],
  'banner.rewards.zero': ['No rewards right now', '現在利用できる特典はありません', '현재 사용 가능한 혜택이 없습니다', '目前沒有可用優惠'],
  'banner.rewards.one': ['you have 1 reward', '特典が1件あります', '혜택이 1개 있어요', '您有 1 個優惠'],
  'banner.rewards.many': ['you have {n} rewards', '特典が{n}件あります', '혜택이 {n}개 있어요', '您有 {n} 個優惠'],

  // ---- filters ----
  'diet.vegetarian': ['Vegetarian', 'ベジタリアン', '채식', '素食'],
  'diet.no_pork': ['No pork', '豚肉なし', '돼지고기 없음', '不含豬肉'],
  'diet.no_alcohol': ['No alcohol', 'アルコールなし', '알코올 없음', '不含酒精'],
  'filter.allergens': ['Avoid allergens', 'アレルゲンを避ける', '알레르기 유발 성분 제외', '避開過敏原'],
  'filter.allergens.n': ['Avoiding {n}', '{n}件を除外中', '{n}개 제외 중', '已避開 {n} 項'],
  'filter.allergens.title': ['Which allergens do you want to avoid?', '避けたいアレルゲンを選んでください', '피하고 싶은 알레르기 성분을 선택하세요', '請選擇想避開的過敏原'],
  'filter.allergens.help': ['We will hide dishes that contain them.', '含まれる料理は非表示になります。', '해당 성분이 들어간 메뉴는 숨겨집니다.', '含有這些成分的餐點將會隱藏。'],
  'filter.apply': ['Apply', '適用', '적용', '套用'],
  'filter.clear': ['Clear all', 'すべて解除', '모두 해제', '全部清除'],
  'filter.note': [
    'Dietary info is confirmed by the restaurant. Ask staff if unsure.',
    '食事に関する情報はお店が確認しています。ご不明な点はスタッフにお尋ねください。',
    '식단 정보는 매장에서 확인한 내용입니다. 궁금하면 직원에게 문의해 주세요.',
    '飲食資訊由餐廳確認。如有疑問，請詢問店員。',
  ],
  'filter.empty': ['No dishes match your filters.', '条件に合う料理がありません。', '조건에 맞는 메뉴가 없습니다.', '沒有符合條件的餐點。'],

  // ---- allergens ----
  'allergen.wheat': ['Wheat', '小麦', '밀', '小麥'],
  'allergen.egg': ['Egg', '卵', '달걀', '蛋'],
  'allergen.milk': ['Milk', '乳', '우유', '乳製品'],
  'allergen.shrimp': ['Shrimp', 'えび', '새우', '蝦'],
  'allergen.crab': ['Crab', 'かに', '게', '蟹'],
  'allergen.soba': ['Buckwheat (soba)', 'そば', '메밀', '蕎麥'],
  'allergen.peanut': ['Peanut', '落花生', '땅콩', '花生'],

  // ---- categories ----
  'cat.popular': ['Popular', '人気', '인기', '人氣'],
  'cat.mains': ['Mains', 'メイン', '메인', '主餐'],
  'cat.sides': ['Sides', 'サイド', '사이드', '配菜'],
  'cat.desserts': ['Desserts', 'デザート', '디저트', '甜點'],
  'cat.drinks': ['Drinks', 'ドリンク', '음료', '飲品'],

  // ---- item card ----
  'item.add': ['Add', '追加', '추가', '加入'],
  'item.soldOut': ['Sold out', '売り切れ', '품절', '已售完'],
  'item.spicy': ['Spicy', '辛い', '매움', '辣'],
  'item.popular': ['Popular', '人気', '인기', '人氣'],
  'item.contains': ['Contains: {list}', '含まれるもの: {list}', '포함: {list}', '含有：{list}'],
  'item.decrease': ['Remove one', '1つ減らす', '하나 빼기', '減少一份'],
  'item.increase': ['Add one', '1つ増やす', '하나 더하기', '增加一份'],

  // ---- cart ----
  'cart.viewBar': ['View order · {items} · {total}', '注文を見る · {items} · {total}', '주문 보기 · {items} · {total}', '查看訂單 · {items} · {total}'],
  'cart.title': ['Your order', 'ご注文内容', '주문 내역', '您的訂單'],
  'cart.table': ['Table {n}', 'テーブル {n}', '테이블 {n}', '{n}號桌'],
  'cart.note': ['Add a note', 'メモを追加', '메모 추가', '新增備註'],
  'cart.notePlaceholder': ['e.g. no wasabi', '例: わさび抜き', '예: 와사비 빼 주세요', '例如：不加芥末'],
  'cart.total': ['Total', '合計', '합계', '合計'],
  'cart.useReward': ['Use reward', '特典を使う', '혜택 사용', '使用優惠'],
  'cart.rewardHint': ['Staff will apply it at the counter.', 'お会計時にスタッフが適用します。', '계산 시 직원이 적용해 드립니다.', '結帳時由店員為您折抵。'],
  'cart.place': ['Place order', '注文する', '주문하기', '送出訂單'],
  'cart.empty': ['Your order is empty.', 'カートは空です。', '주문한 메뉴가 없습니다.', '訂單是空的。'],
  'cart.remove': ['Remove', '削除', '삭제', '移除'],
  'cart.payNote': ['You pay at the counter as usual.', 'お支払いはいつも通りレジで。', '결제는 평소처럼 카운터에서 해 주세요.', '一如往常，在櫃檯結帳。'],

  // ---- sign-in sheet ----
  'signin.title': ['Before we send your order', 'ご注文の前に', '주문하기 전에', '送出訂單之前'],
  'signin.sub': ['Sign up and get a free drink on your next visit.', '登録すると次回ドリンク1杯無料。', '가입하면 다음 방문 때 음료 1잔이 무료예요.', '註冊即可獲得下次光臨免費飲料。'],
  'signin.line': ['Continue with LINE', 'LINEで続ける', 'LINE으로 계속하기', '使用 LINE 繼續'],
  'signin.email': ['Continue with email', 'メールで続ける', '이메일로 계속하기', '使用電子郵件繼續'],
  'signin.guest': ['Continue as guest', 'ゲストとして続ける', '게스트로 계속하기', '以訪客身分繼續'],
  'signin.guestNote': ['Guests do not receive the free drink.', 'ゲストは特典の対象外です。', '게스트는 무료 음료 혜택이 없습니다.', '訪客無法獲得免費飲料。'],
  'signin.emailLabel': ['Email address', 'メールアドレス', '이메일 주소', '電子郵件地址'],
  'signin.nameLabel': ['Name (optional)', 'お名前(任意)', '이름(선택)', '姓名（選填）'],
  'signin.consent': ['Send me offers from Shokudo Hinata', '食堂ひなたからのお得な情報を受け取る', '쇼쿠도 히나타의 혜택 소식을 받겠습니다', '我願意收到食堂日向的優惠資訊'],
  'signin.consentHint': ['Tick this to receive your free drink by email.', 'チェックすると特典をメールでお届けします。', '체크하면 무료 음료 혜택을 이메일로 보내 드려요.', '勾選後，我們會以電子郵件寄送免費飲料優惠。'],
  'signin.privacyLink': ['Privacy notice', 'プライバシーについて', '개인정보 처리 안내', '隱私權說明'],
  'signin.submit': ['Sign up and order', '登録して注文する', '가입하고 주문하기', '註冊並送出訂單'],
  'signin.emailInvalid': ['Please enter a valid email address.', 'メールアドレスを正しく入力してください。', '올바른 이메일 주소를 입력해 주세요.', '請輸入有效的電子郵件地址。'],

  // ---- LINE consent (mock) ----
  'line.title': ['Shokudo Hinata would like:', '食堂ひなたが次の情報の利用を求めています:', '쇼쿠도 히나타가 요청하는 항목:', '食堂日向想要取得：'],
  'line.perm.name': ['Your display name', '表示名', '표시 이름', '您的顯示名稱'],
  'line.perm.friend': ['Add as a friend', '友だち追加', '친구 추가', '加為好友'],
  'line.allow': ['Allow', '許可する', '허용', '允許'],
  'line.deny': ['Cancel', 'キャンセル', '취소', '取消'],
  'line.note': ['This is a demo. No real LINE account is used.', 'これはデモです。実際のLINEアカウントは使用しません。', '데모 화면입니다. 실제 LINE 계정은 사용되지 않습니다.', '這是示範，不會使用真實的 LINE 帳號。'],

  // ---- privacy notice ----
  'privacy.title': ['How we use your information', 'お客様の情報の取り扱い', '개인정보 이용 안내', '我們如何使用您的資料'],
  'privacy.p1': [
    'Shokudo Hinata uses Joren to run this menu and to remember its guests.',
    '食堂ひなたは、このメニューの運営とお客様のご来店履歴の管理にJorenを利用しています。',
    '쇼쿠도 히나타는 이 메뉴 운영과 손님 방문 기록 관리를 위해 Joren을 사용합니다.',
    '食堂日向使用 Joren 來經營此菜單，並記錄來店的顧客。',
  ],
  'privacy.p2': [
    'What we keep: your display name or email address, your language, your orders and visit dates.',
    '保存する情報: 表示名またはメールアドレス、言語、ご注文内容、ご来店日。',
    '저장하는 정보: 표시 이름 또는 이메일 주소, 언어, 주문 내역, 방문 날짜.',
    '我們保存的資料：顯示名稱或電子郵件、語言、訂單內容與來店日期。',
  ],
  'privacy.p3': [
    'Why: to confirm your order, send your reward, and, only if you ticked the box, send you occasional offers from Shokudo Hinata.',
    '利用目的: ご注文の確認、特典のお届け、そしてチェックを入れた場合のみ、食堂ひなたからのお得な情報のご案内。',
    '이용 목적: 주문 확인, 혜택 전달, 그리고 체크하신 경우에 한해 쇼쿠도 히나타의 소식 안내.',
    '用途：確認您的訂單、寄送優惠，以及（僅限您勾選同意時）不定期寄送食堂日向的優惠資訊。',
  ],
  'privacy.p4': [
    'Your information stays with the restaurant and is never sold. Ask staff at any time to see or delete it. You can stop offers whenever you like.',
    'お客様の情報は店舗内で管理され、第三者に販売されることはありません。閲覧・削除はスタッフにいつでもお申し付けください。配信はいつでも停止できます。',
    '귀하의 정보는 매장이 관리하며 판매되지 않습니다. 열람 또는 삭제는 언제든 직원에게 요청하실 수 있고, 소식 수신은 언제든 중단할 수 있습니다.',
    '您的資料由餐廳自行管理，絕不出售。您可隨時請店員查閱或刪除，也可隨時停止接收優惠資訊。',
  ],
  'privacy.close': ['Got it', '閉じる', '확인', '我知道了'],

  // ---- order status ----
  'status.title': ['Order status', '注文の状況', '주문 상태', '訂單狀態'],
  'status.pending': ['Waiting for staff to confirm…', 'スタッフが確認中です…', '직원이 확인하고 있어요…', '等待店員確認中…'],
  'status.pendingHelp': ['Keep this page open. It updates by itself.', 'このページを開いたままお待ちください。自動で更新されます。', '이 페이지를 열어 두세요. 자동으로 업데이트됩니다.', '請保持此頁面開啟，內容會自動更新。'],
  'status.approved': ['Confirmed! Pay at the counter as usual.', '注文を承りました。お支払いはいつも通りレジで。', '주문이 확정되었습니다! 결제는 평소처럼 카운터에서 해 주세요.', '已確認！請一如往常在櫃檯結帳。'],
  'status.rejected': ['Sorry, we could not accept this order.', '申し訳ありません、このご注文は承れませんでした。', '죄송합니다. 이 주문은 접수할 수 없었습니다.', '很抱歉，無法接受這筆訂單。'],
  'status.reason': ['Reason: {reason}', '理由: {reason}', '사유: {reason}', '原因：{reason}'],
  'status.rewardSent.line': ['Your free drink reward has been sent to your LINE.', '無料ドリンクの特典をLINEにお送りしました。', '무료 음료 혜택을 LINE으로 보내 드렸어요.', '免費飲料優惠已傳送到您的 LINE。'],
  'status.rewardSent.email': ['Your free drink reward has been sent to your email.', '無料ドリンクの特典をメールにお送りしました。', '무료 음료 혜택을 이메일로 보내 드렸어요.', '免費飲料優惠已寄到您的電子郵件。'],
  'status.rewardUsed': ['Reward applied: {label}', '特典を適用: {label}', '혜택 적용: {label}', '已套用優惠：{label}'],
  'status.orderMore': ['Order more', '追加で注文する', '추가 주문하기', '再點一些'],
  'status.newOrder': ['Back to menu', 'メニューに戻る', '메뉴로 돌아가기', '回到菜單'],

  // ---- profile (/me) ----
  'me.title': ['My page', 'マイページ', '내 정보', '我的頁面'],
  'me.back': ['Back to menu', 'メニューに戻る', '메뉴로 돌아가기', '回到菜單'],
  'me.signedVia.line': ['Signed in with LINE', 'LINEでログイン中', 'LINE으로 로그인됨', '已使用 LINE 登入'],
  'me.signedVia.email': ['Signed in with email', 'メールでログイン中', '이메일로 로그인됨', '已使用電子郵件登入'],
  'me.visits': ['Visits', 'ご来店回数', '방문 횟수', '來店次數'],
  'me.rewards': ['Rewards', '特典', '혜택', '優惠'],
  'me.noRewards': ['No rewards yet.', '特典はまだありません。', '아직 혜택이 없습니다.', '目前還沒有優惠。'],
  'me.code': ['Code', 'コード', '코드', '代碼'],
  'me.issued': ['Ready to use', '利用可能', '사용 가능', '可使用'],
  'me.redeemed': ['Used', '使用済み', '사용 완료', '已使用'],
  'me.history': ['Order history', 'ご注文履歴', '주문 내역', '訂單紀錄'],
  'me.noOrders': ['No orders yet.', '注文履歴はありません。', '주문 내역이 없습니다.', '尚無訂單。'],
  'me.messages': ['Messages from the restaurant', 'お店からのメッセージ', '매장에서 온 메시지', '餐廳寄來的訊息'],
  'me.noMessages': ['No messages yet.', 'メッセージはありません。', '받은 메시지가 없습니다.', '尚無訊息。'],
  'me.signOut': ['Sign out', 'ログアウト', '로그아웃', '登出'],
  'me.guestTitle': ['You are not signed in', 'ログインしていません', '로그인되어 있지 않아요', '您尚未登入'],
  'me.guestSub': ['Sign up to collect rewards and see your history.', '登録すると特典や履歴が確認できます。', '가입하면 혜택과 주문 내역을 볼 수 있어요.', '註冊後即可領取優惠並查看紀錄。'],
  'me.signUp': ['Sign up', '登録する', '가입하기', '立即註冊'],

  // ---- chatbot ----
  'chat.open': ['Ask about the menu', 'メニューについて質問', '메뉴 문의하기', '詢問菜單'],
  'chat.title': ['Menu assistant', 'メニューアシスタント', '메뉴 도우미', '菜單小幫手'],
  'chat.welcome': ['Hi! Ask me about ingredients, dietary needs or recommendations.', 'こんにちは! 食材・食事制限・おすすめについてお気軽にどうぞ。', '안녕하세요! 재료, 식단 제한, 추천 메뉴를 물어보세요.', '您好！歡迎詢問食材、飲食需求或推薦餐點。'],
  'chat.placeholder': ['Type your question…', '質問を入力…', '질문을 입력하세요…', '輸入您的問題…'],
  'chat.send': ['Send', '送信', '보내기', '送出'],
  'chat.chip.vegetarian': ['Vegetarian', 'ベジタリアン', '채식', '素食'],
  'chat.chip.no_pork': ['No pork', '豚肉なし', '돼지고기 없음', '不含豬肉'],
  'chat.chip.no_alcohol': ['No alcohol', 'アルコールなし', '알코올 없음', '不含酒精'],
  'chat.chip.popular': ['Popular', '人気', '인기', '人氣'],
  'chat.chip.allergens': ['Allergens', 'アレルゲン', '알레르기', '過敏原'],
  'chat.chip.not_spicy': ['Not spicy', '辛くないもの', '맵지 않은 메뉴', '不辣'],
  'chat.reply.found': ['Here is what matches:', '該当する料理はこちらです:', '조건에 맞는 메뉴예요:', '符合的餐點如下：'],
  'chat.reply.none': ['I could not find a matching dish. Try another question or ask staff.', '該当する料理が見つかりませんでした。別の聞き方をするか、スタッフにお尋ねください。', '맞는 메뉴를 찾지 못했어요. 다르게 질문하시거나 직원에게 문의해 주세요.', '找不到符合的餐點，請換個問法或詢問店員。'],
  'chat.reply.halal': [
    'We do not have halal certification. These dishes contain no pork and no alcohol, as confirmed by the restaurant. Please ask staff about cooking oils and shared utensils.',
    'ハラール認証は取得していません。以下は店舗が確認した、豚肉・アルコールを使用していない料理です。調理油や器具の共用についてはスタッフにご確認ください。',
    '할랄 인증은 받지 않았습니다. 아래는 매장에서 확인한 돼지고기·알코올이 들어가지 않은 메뉴입니다. 조리 기름과 조리 도구 공용 여부는 직원에게 문의해 주세요.',
    '本店沒有清真（Halal）認證。以下是經餐廳確認不含豬肉與酒精的餐點，關於烹調用油與共用器具，請詢問店員。',
  ],
  'chat.reply.allergens': [
    'Tap an allergen to see dishes without it. Always confirm with staff if you have a serious allergy.',
    '避けたいアレルゲンを選ぶと、含まない料理を表示します。重いアレルギーがある場合は必ずスタッフにご確認ください。',
    '알레르기 성분을 선택하면 해당 성분이 없는 메뉴를 보여 드려요. 심한 알레르기가 있다면 반드시 직원에게 확인해 주세요.',
    '點選過敏原即可顯示不含該成分的餐點。若有嚴重過敏，請務必向店員確認。',
  ],
  'chat.reply.allergenFree': ['Dishes without {allergen}:', '{allergen}を含まない料理:', '{allergen} 미포함 메뉴:', '不含{allergen}的餐點：'],
  'chat.add': ['Add', '追加', '추가', '加入'],
  'chat.disclaimer': [
    'Answers come from the restaurant\'s menu data. Please confirm allergies with staff.',
    '回答はお店のメニュー情報に基づいています。アレルギーは必ずスタッフにご確認ください。',
    '답변은 매장의 메뉴 정보를 바탕으로 합니다. 알레르기는 반드시 직원에게 확인해 주세요.',
    '回答依據餐廳的菜單資料，過敏相關問題請務必向店員確認。',
  ],
  'chat.close': ['Close chat', 'チャットを閉じる', '채팅 닫기', '關閉對話'],
  'chat.reply.fallback': [
    'I am not sure about that yet. Try one of the buttons below, or ask staff.',
    'うまくお答えできませんでした。下のボタンをお試しいただくか、スタッフにお尋ねください。',
    '아직 그 질문에는 답하기 어려워요. 아래 버튼을 눌러 보시거나 직원에게 문의해 주세요.',
    '這個問題我還無法回答，請試試下方按鈕，或詢問店員。',
  ],
  'chat.reply.notSpicy': ['Dishes that are not spicy:', '辛くない料理:', '맵지 않은 메뉴:', '不辣的餐點：'],

  // ---- order status / profile extras ----
  'status.rewardLink': ['See the message (demo)', 'メッセージを見る(デモ)', '메시지 보기(데모)', '查看訊息（示範）'],
  'status.summary': ['Order summary', 'ご注文の内容', '주문 요약', '訂單摘要'],
  'me.name': ['Name', 'お名前', '이름', '姓名'],
  'me.channel': ['Contact', '連絡方法', '연락 방법', '聯絡方式'],
  'me.channel.line': ['LINE', 'LINE', 'LINE', 'LINE'],
  'me.channel.email': ['Email', 'メール', '이메일', '電子郵件'],
  'me.language': ['Language', '言語', '언어', '語言'],
  'me.spend': ['Total spent', 'ご利用金額', '총 이용 금액', '累計消費'],
  'me.status.pending': ['Waiting', '確認中', '대기 중', '等待中'],
  'me.status.approved': ['Confirmed', '確認済み', '확정', '已確認'],
  'me.status.rejected': ['Not accepted', '受付不可', '접수 불가', '未受理'],
} as const satisfies Record<string, Row>

export type StringKey = keyof typeof D

const IDX: Record<Lang, 0 | 1 | 2 | 3> = { en: 0, ja: 1, ko: 2, zh: 3 }

/** Translate a customer-facing string. Placeholders: t('en', 'header.table', { n: 3 }). */
export function t(lang: Lang, key: StringKey, params?: Record<string, string | number>): string {
  const row = D[key] as Row
  let s = row[IDX[lang]] ?? row[0]
  if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v))
  return s
}

/** Pick a language out of an I18n object. */
export const pick = (v: I18n, lang: Lang): string => v[lang] ?? v.en

/** Language from localStorage choice, else navigator.language, else English. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem('joren-lang')
    if (saved === 'en' || saved === 'ja' || saved === 'ko' || saved === 'zh') return saved
  } catch {
    /* ignore */
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase()
  if (nav.startsWith('ja')) return 'ja'
  if (nav.startsWith('ko')) return 'ko'
  if (nav.startsWith('zh')) return 'zh'
  return 'en'
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem('joren-lang', lang)
  } catch {
    /* ignore */
  }
}

/** Multilingual keywords for the chatbot's intent matching (all languages checked together, lowercase). */
export const CHAT_KEYWORDS = {
  vegetarian: ['vegetarian', 'vegan', 'veggie', 'ベジタリアン', 'ベジ', '菜食', '野菜', '채식', '베지', '素食', '素'],
  no_pork: ['pork', 'no pork', '豚', 'ポーク', '돼지', '豬'],
  no_alcohol: ['alcohol', 'non-alcoholic', 'no alcohol', 'アルコール', 'ノンアル', '알코올', '술', '酒精', '無酒精'],
  popular: ['popular', 'recommend', 'best', 'おすすめ', '人気', '추천', '인기', '推薦', '人氣'],
  allergens: ['allergen', 'allergy', 'allergic', 'アレルギー', 'アレルゲン', '알레르기', '過敏'],
  not_spicy: ['not spicy', 'mild', 'no spice', '辛くない', '辛さ控えめ', '안 매운', '맵지', '不辣'],
  halal: ['halal', 'ハラール', '할랄', '清真'],
} as const
