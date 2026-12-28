/* 所有商品資料和文字都在這裡。改口味、價格、文案只要動這個檔。
   BOHI 是虛構品牌，數字都是示範值。 */
export const LAUNCH = '2027-03-20T10:00:00+08:00';
export const SIZES = [6, 12, 18], SHIPPING = 80, FREE_FROM = 12, NOTE_MAX = 80;
export const SIZE_RATE = { 6: 1, 12: .95, 18: .9 }, REPEAT_RATE = .95;

/* print：罐身上的水果 [圖, 左右, 上下, 大小, 角度]
   scene：首頁飄的水果 [圖, x, y, 前後, 大小, 角度]，罐子半徑是 1 */
export const FLAVOURS = [
  {
    drink: '#ea5f7f', dregs: '#e8456f', zh: '荔枝玫瑰', en: ['Lychee', 'Rose'], price: 49, sugar: 14, caffeine: 0, juice: 18, sodium: 15,
    bg: '#ff8fab', ink: '#4f0522', can: '#d8123f', deep: '#8d0527', mid: '#f0537a', wave: '#ffd3de',
    print: [['petal3', 170, 930, 190, .5], ['lychee2', -90, 960, 290, -.2], ['lychee1', 120, 1040, 210, .3]],
    scene: [['petal2', -1.75, 1.55, -1.6, 1.0, .5], ['lychee1', 1.85, 1.1, -1.2, 1.25, .2], ['petal3', 1.55, 2.25, -1.8, .75, 1.2], ['lychee2', -1.75, -.35, -1, 1.35, -.3], ['petal2', 2.2, -.45, -1.5, .7, 2.4], ['lychee3', 1.35, -1.6, 1.5, 1.3, .3], ['petal3', -1.25, -1.75, 1.6, .95, -.7], ['petal2~', -2.5, -2.2, 3.2, 1.2, .2], ['lychee1~', 2.6, 2.4, -3, .8, 0]],
    text: { zh: '荔枝汁加一點玫瑰。打開就聞得到香，喝起來不會太甜。', en: 'Lychee juice with a little rose. You smell it the second it opens, and it stays light on sugar.' },
    made: { zh: '碳酸水、荔枝汁（18%）、蔗糖、檸檬酸、玫瑰萃取', en: 'Carbonated water, lychee juice (18%), cane sugar, citric acid, rose extract' }, has: null,
    taste: [3, 2, 3, 5],
    notes: { zh: ['先聞到荔枝', '再來是多汁的甜', '最後留一點玫瑰'], en: ['Lychee on the nose', 'Then juicy and sweet', 'A little rose to finish'] },
    farms: [['荔枝', '高雄大樹', 'Lychee', 'Dashu, Kaohsiung'], ['玫瑰', '南投埔里', 'Rose', 'Puli, Nantou']],
    pair: { zh: '鹽烤蝦、起司蛋糕、涼拌木瓜絲', en: 'Salt-grilled prawns, cheesecake, green papaya salad' }
  },
  {
    drink: '#8a52d1', dregs: '#3d1480', zh: '葡萄烏龍', en: ['Grape', 'Oolong'], price: 52, sugar: 12, caffeine: 22, juice: 15, sodium: 12,
    bg: '#b79af0', ink: '#2a0f57', can: '#4d219f', deep: '#260a5e', mid: '#8257d6', wave: '#dccbff',
    print: [['grapes', 10, 950, 400, .25], ['grape1', 190, 1050, 130, 0], ['grape3', -190, 1060, 130, .4]],
    scene: [['grapes', -1.85, .95, -1.3, 1.75, -.25], ['grape1', 1.7, 1.75, -1.5, .75, .2], ['ice', 2.0, .35, -1.4, .95, .3], ['grape3', 1.45, 2.4, -2, .5, 0], ['ice', -1.9, -1.2, -1.2, .85, -.5], ['grape2', -1.25, -1.95, 1.5, .85, .6], ['grapes', 1.6, -1.45, 1.4, 1.55, .5], ['grape1', -2.35, 2.2, -2, .5, 1], ['grape3~', 2.7, -2.2, 3, .9, 0], ['ice~', -2.7, .1, -3, .8, .4]],
    text: { zh: '巨峰葡萄配焙過的烏龍茶。先是果香，最後留一點茶的回甘。', en: 'Kyoho grape over roasted oolong. Fruit first, then a clean tea finish.' },
    made: { zh: '碳酸水、烏龍茶（30%）、葡萄汁（15%）、蔗糖、檸檬酸', en: 'Carbonated water, oolong tea (30%), grape juice (15%), cane sugar, citric acid' }, has: null,
    taste: [3, 2, 3, 4],
    notes: { zh: ['葡萄皮的香', '疊上焙火茶香', '最後慢慢回甘'], en: ['Grape skin first', 'Then roasted tea', 'A slow, sweet finish'] },
    farms: [['巨峰葡萄', '彰化大村', 'Kyoho grape', 'Dacun, Changhua'], ['烏龍茶', '南投名間', 'Oolong', 'Mingjian, Nantou']],
    pair: { zh: '滷肉飯、烤鴨、黑巧克力', en: 'Braised pork rice, roast duck, dark chocolate' }
  },
  {
    drink: '#f0705a', dregs: '#a81f45', zh: '梅子檸檬', en: ['Plum', 'Lemon'], price: 45, sugar: 13, caffeine: 0, juice: 12, sodium: 190,
    bg: '#ffdb2e', ink: '#4a1030', can: '#9b1c46', deep: '#5c0a28', mid: '#d8537a', wave: '#ffe978',
    print: [['lemon', -70, 940, 300, .3], ['plum1', 130, 1010, 220, 0]],
    scene: [['lemon', -1.8, 1.25, -1.3, 1.4, .3], ['plum1', 1.75, 1.6, -1.4, 1.05, -.2], ['ice', 2.05, .2, -1.6, .85, .5], ['plum2', -1.95, -.5, -1.2, 1.0, .4], ['lemon', 1.5, -1.45, 1.45, 1.35, -.5], ['plum1', -1.3, -1.85, 1.6, .95, .7], ['lemon', 1.5, 2.45, -2.2, .65, 1], ['lemon~', -2.65, -2.1, 3.1, 1.2, .3], ['plum2~', 2.7, 2.3, -3, .7, 0]],
    text: { zh: '醃過的梅子和整顆檸檬。酸、鹹、甜一起來，配炸雞剛好。', en: 'Pickled plum and whole lemon. Sour, salty and sweet at once. Made for fried chicken.' },
    made: { zh: '碳酸水、蔗糖、檸檬汁（8%）、梅子汁（4%）、鹽、亞硫酸鹽', en: 'Carbonated water, cane sugar, lemon juice (8%), plum juice (4%), salt, sulphites' }, has: { zh: '亞硫酸鹽', en: 'sulphites' },
    taste: [2, 5, 4, 3],
    notes: { zh: ['檸檬皮先衝出來', '酸和鹹一起到', '像剛吃完一顆話梅'], en: ['Lemon peel first', 'Sour meets salty', 'Like a preserved plum'] },
    farms: [['檸檬', '屏東九如', 'Lemon', 'Jiuru, Pingtung'], ['梅子', '南投信義', 'Ume plum', 'Xinyi, Nantou']],
    pair: { zh: '鹽酥雞、炸排骨、麻辣鍋', en: 'Popcorn chicken, fried pork chop, spicy hot pot' }
  },
  {
    drink: '#ffd9a6', dregs: '#f0703c', zh: '冰鎮白桃', en: ['White', 'Peach'], price: 49, sugar: 15, caffeine: 0, juice: 20, sodium: 14,
    bg: '#ffb08a', ink: '#5a1a0c', can: '#e2431f', deep: '#97220a', mid: '#f7845f', wave: '#ffe0cf',
    print: [['peach2', 110, 930, 270, .2], ['peach1', -90, 980, 290, -.2]],
    scene: [['peach2', -1.85, 1.2, -1.3, 1.5, -.2], ['ice', 1.75, 1.8, -1.5, .95, .3], ['peach1', 2.0, .2, -1.2, 1.35, .3], ['ice', -1.95, -.65, -1.4, .9, .7], ['peach1', -1.35, -1.75, 1.5, 1.25, -.5], ['ice', 1.35, -1.75, 1.6, 1.05, -.3], ['peach3', 1.45, 2.5, -2.4, .65, 0], ['peach3~', 2.75, -2.2, 3.1, 1.2, .3], ['ice~', -2.6, 2.4, -3, .8, 0]],
    text: { zh: '熟透的白桃打成果汁，氣泡放得很細。冰到最冰再打開。', en: 'Ripe white peach with very fine bubbles. Get it as cold as you can before you open it.' },
    made: { zh: '碳酸水、白桃汁（20%）、蔗糖、檸檬酸、維生素 C', en: 'Carbonated water, white peach juice (20%), cane sugar, citric acid, vitamin C' }, has: null,
    taste: [4, 1, 2, 4],
    notes: { zh: ['熟透的桃子香', '最濃的果汁感', '像剛咬完一口'], en: ['Ripe peach', 'The juiciest of five', 'Like you just bit one'] },
    farms: [['白桃', '桃園拉拉山', 'White peach', 'Lalashan, Taoyuan'], ['氣泡', '桃園龜山', 'Bubbles', 'Guishan, Taoyuan']],
    pair: { zh: '生火腿、優格、香草冰淇淋', en: 'Cured ham, yoghurt, vanilla ice cream' }
  },
  {
    drink: '#fbe37a', dregs: '#e09a12', zh: '柚子海鹽', en: ['Yuzu', 'Salt'], price: 52, sugar: 9, caffeine: 0, juice: 10, sodium: 260,
    bg: '#6ccbe8', ink: '#06324a', can: '#0a5a9c', deep: '#04335f', mid: '#4aa3d8', wave: '#c4ecf8',
    print: [['yuzu', -70, 940, 300, 0], ['yuzu-slice', 140, 1010, 220, .5]],
    scene: [['yuzu', -1.85, 1.15, -1.3, 1.45, -.2], ['yuzu-slice', 1.8, 1.6, -1.4, 1.15, .4], ['ice', 2.05, .15, -1.5, .95, .2], ['ice', -1.95, -.55, -1.2, .95, .6], ['yuzu-slice', -1.35, -1.8, 1.5, 1.15, -.4], ['yuzu', 1.5, -1.5, 1.4, 1.25, .5], ['ice', 1.35, 2.5, -2.2, .6, 1], ['ice~', -2.6, -2.1, 3.1, 1.1, .3], ['yuzu~', 2.7, 2.4, -3, .7, 0]],
    text: { zh: '柚子的清香加一小撮海鹽。五種裡面最不甜，流汗之後最好喝。', en: 'Bright yuzu and a pinch of sea salt. The least sweet of the five, best after a sweat.' },
    made: { zh: '碳酸水、柚子汁（10%）、蔗糖、海鹽（0.2%）', en: 'Carbonated water, yuzu juice (10%), cane sugar, sea salt (0.2%)' }, has: null,
    taste: [1, 3, 5, 4],
    notes: { zh: ['柚子皮，很亮', '最強的氣泡', '海鹽收尾，再一口'], en: ['Bright yuzu peel', 'The biggest fizz', 'Salt, then another sip'] },
    farms: [['柚子', '日本高知', 'Yuzu', 'Kochi, Japan'], ['海鹽', '嘉義布袋', 'Sea salt', 'Budai, Chiayi']],
    pair: { zh: '生魚片、鹽水雞、烤飯糰', en: 'Sashimi, poached chicken, grilled rice balls' }
  }
];

/* 營養值由糖量推算，罐身、標示表、比較表都用同一份 */
export function nutrition(f) {
  const carb = f.sugar + .4, per = { kcal: carb * 4, protein: 0, fat: 0, sat: 0, trans: 0, carb, sugar: f.sugar, sodium: f.sodium }, r = v => Math.round(v * 10) / 10;
  return Object.fromEntries(Object.entries(per).map(([k, v]) => [k, [r(v), r(v / 3.3)]]));
}
for (const f of FLAVOURS) {
  const n = nutrition(f);
  f.table = [['每份 330 毫升', '每份'], ['熱量', n.kcal[0] + ' 大卡'], ['蛋白質', '0 公克'], ['脂肪', '0 公克'], ['碳水化合物', n.carb[0] + ' 公克'], ['　糖', n.sugar[0] + ' 公克'], ['鈉', n.sodium[0] + ' 毫克'], ['咖啡因', f.caffeine + ' 毫克']];
}

export const CREDITS = [
  ['Lychee', 'Nakib Ahmed', 'CC BY 3.0'], ['Rose petals', 'THOR', 'CC BY 2.0'], ['Ice cube', 'Helen Penjam', 'CC BY 2.0'], ['Peaches', 'Evan-Amos', 'CC0'],
  ['Kyoho grapes', 'Wikimedia Commons', 'CC0'], ['Lemon slice', 'GiftedGirI', 'CC0'], ['Yuzu', 'Mycomp', 'Public domain'], ['Umeboshi', 'Batholith', 'Public domain']
];

export const TEXT = {
  zh: {
    title: '啵嗨 BOHI 水果氣泡飲', langBtn: 'EN', langLabel: 'Switch to English', myBox: '我的箱子', nTaste: '口味', nPlans: '方案', nFaq: '常見問題',
    shelf: '選口味', open: n => `打開${n}，左右拖曳可以轉罐子`, less: '少一罐', more: '多一罐', add: p => `預購 ${p}`, full: '箱子滿了，看箱子', info: '看完整標示', launchLine: '3 月 20 日上市，現在預購首單免運',
    added: (n, name) => `已放入 ${n} 罐${name}`, grew: s => `已換成 ${s} 罐箱`, undo: '復原', undone: '已復原', back: '返回', close: '關閉',
    cans: n => `${n} 罐`, packed: (n, s) => `已裝 ${n} / ${s} 罐`, hint: '點空格放入目前口味，點罐子拿掉。', empty: '清空', mix: n => `幫我配滿 ${n} 罐`, remix: '重新搭配',
    subtotal: '小計', off: '優惠', ship: '運費', free: '免運', first: '首購免運', total: '總計', toDelivery: '選配送時間', toCard: '選卡片', toReview: '確認內容', finish: '完成預覽', toBox: '去裝箱', again: '再裝一箱', done: '完成',
    size: '箱子大小', each: '一罐', slotEmpty: (i, n) => `第 ${i} 格，空的，放入${n}`, slotFull: (i, n) => `第 ${i} 格，${n}，拿掉`,
    delivery: '配送', day: '哪一天', time: '什麼時段', am: '早上', amT: '9:00–12:00', pm: '晚上', pmT: '18:00–21:00',
    shipNote: pre => `${pre ? '預購訂單從 3 月 20 日上市當天開始配送。' : '下午兩點前下單，隔天可以到。'}首購免運，之後每箱運費 NT$${SHIPPING}，${FREE_FROM} 罐以上免運。`,
    card: '卡片', cover: '選封面', message: '想說的話', ph: '例如：冰箱有我留給你的，別跟室友說。', flipIn: '看卡片內頁', flipOut: '看卡片封面', blank: '還沒寫字，留白也可以。',
    covers: ['乾杯！', '生日\n快樂', '謝謝你'], review: '確認內容', edit: '修改', noCard: '空白卡片', doneTitle: '裝好了', doneText: '這是展示網站，沒有收款，也不會真的出貨。', demo: '展示網站，不會收款或出貨', resizeNo: s => `先拿掉幾罐，才能換成 ${s} 罐箱`,
    how: '多久送一次', plans: { once: '只買一次', w2: '每 2 週', w4: '每 4 週' },

    who: ['喜歡花香', '想提神一點', '愛吃酸', '第一次喝', '怕太甜'], whoLine: w => `${w}的人選這罐。`, pairLine: p => `配${p}。`, kcalU: '大卡',
    juiceM: n => `果汁 ${n}%`, sugarM: n => `糖 ${n} g`, cubesM: n => `約 ${n} 顆方糖`, canM: '一罐 330 ml', caffM: n => `咖啡因 ${n} mg`, fullLabel: '看完整標示',
    mapH: '今天想喝多酸？', axis: ['很酸', '不酸', '糖少', '糖多'],
    labelH: '罐身標示', nutH: '營養標示', serving: '每一份量 330 毫升', servings: '本包裝含 1 份', per: '每份', per100: '每 100 毫升',
    nut: { kcal: ['熱量', '大卡'], protein: ['蛋白質', '公克'], fat: ['脂肪', '公克'], sat: ['飽和脂肪', '公克'], trans: ['反式脂肪', '公克'], carb: ['碳水化合物', '公克'], sugar: ['糖', '公克'], sodium: ['鈉', '毫克'] },
    spec: f => [['品名', `啵嗨 ${f.zh}氣泡飲`], ['成分', f.made.zh], ['內容量', '330 毫升'], ['果汁含量', `${f.juice}%`], ['咖啡因', f.caffeine ? `每 100 毫升 20 毫克以下（一罐約 ${f.caffeine} 毫克）` : '不含'], ['過敏原', f.has ? `含${f.has.zh}，對亞硫酸鹽過敏的人請避開` : '不含需標示的過敏原'], ['保存期限', '未開封 12 個月，有效日期印在罐底'], ['保存方式', '放陰涼處，避免日曬和冷凍。開罐後請當天喝完'], ['原產地', '臺灣'], ['製造商', '啵嗨飲料（虛構公司）']],
    save: p => `省 ${p}`, plansH: '裝一箱', packIt: '就裝這箱', perCan: p => `平均一罐 NT$${p}`, offTag: { 6: '原價', 12: '95 折', 18: '9 折' }, shipTag: ['首購免運', '一律免運'], repeatNote: '定期配送再打 95 折，隨時可以暫停或取消。',
    launchH: '3 月 20 日，開罐', launchP: '早上十點開賣', units: ['天', '時', '分', '秒'], email: 'Email', notify: '提醒我', notifyBad: '這個 Email 好像少了一點東西，例如 name@mail.com', notifyOk: '記下來了。這是展示網站，Email 只存在你這台裝置，不會寄信。', forget: '刪除我的 Email', forgot: '已刪除', live: '已經上市了',
    faqH: '常見問題', faq: [['什麼時候會收到？', '預購訂單從 3 月 20 日開始送，可以自己選日期和時段。上市後，下午兩點前下單，隔天可以到。目前只送台灣本島。'], ['運費怎麼算？', `第一次買免運。之後每箱 NT$${SHIPPING}，${FREE_FROM} 罐以上免運。`], ['罐子凹了或漏了怎麼辦？', '收到後 7 天內拍照給我們，直接補寄，不用把壞的寄回來。'], ['可以退貨嗎？', '收到 7 天內、沒開封的整箱可以退。開過的罐子因為是食品，不能退。'], ['小孩和孕婦可以喝嗎？', '葡萄烏龍有咖啡因，其他四種沒有。每罐都有 9 到 15 公克的糖，小孩建議和大人分著喝。'], ['可以放冷凍嗎？', '不行。結冰會膨脹，罐子可能爆開。想喝很冰的，放冷藏一個晚上就好。'], ['怎麼聯絡你們？', '寫信到 hello@bohi.example，或在箱子裡留言。這是虛構的信箱，寄了不會有人收到。']],
    fiction: '啵嗨 BOHI 是虛構品牌。商品、價格、產地都是設計出來的，不會收款或出貨。', credits: '照片來源', creditsP: '大張產品照是我們用 3D 攝影棚拍的。飄浮的水果來自 Wikimedia Commons，經過去背和調色。', top: '回到最上面'
  },
  en: {
    title: 'BOHI fruit soda', langBtn: '中文', langLabel: '切換成中文', myBox: 'My crate', nTaste: 'Flavours', nPlans: 'Plans', nFaq: 'Questions',
    shelf: 'Choose a flavour', open: n => `Open ${n}. Drag sideways to turn the can`, less: 'One less', more: 'One more', add: p => `Pre-order ${p}`, full: 'Crate full, see crate', info: 'See the full label', launchLine: 'Out 20 March. First order ships free',
    added: (n, name) => `Added ${n} ${name}`, grew: s => `Moved to a ${s}-can crate`, undo: 'Undo', undone: 'Undone', back: 'Back', close: 'Close',
    cans: n => `${n} cans`, packed: (n, s) => `${n} of ${s} packed`, hint: 'Tap a gap to add the current flavour, tap a can to take it out.', empty: 'Empty', mix: n => `Fill ${n} for me`, remix: 'Mix again',
    subtotal: 'Subtotal', off: 'Discount', ship: 'Delivery', free: 'Free', first: 'Free, first order', total: 'Total', toDelivery: 'Choose delivery', toCard: 'Choose a card', toReview: 'Review', finish: 'Finish preview', toBox: 'Pack a crate', again: 'Pack another', done: 'Done',
    size: 'Crate size', each: 'each', slotEmpty: (i, n) => `Space ${i}, empty, add ${n}`, slotFull: (i, n) => `Space ${i}, ${n}, take out`,
    delivery: 'Delivery', day: 'Which day', time: 'What time', am: 'Morning', amT: '9:00–12:00', pm: 'Evening', pmT: '18:00–21:00',
    shipNote: pre => `${pre ? 'Pre-orders ship from launch day, 20 March. ' : 'Order before 2 pm for next-day delivery. '}Your first order ships free. After that it is NT$${SHIPPING} a crate, free from ${FREE_FROM} cans.`,
    card: 'Card', cover: 'Pick a cover', message: 'Your message', ph: 'Such as: there is one in the fridge for you. Don’t tell the flatmates.', flipIn: 'See the inside', flipOut: 'See the cover', blank: 'Nothing written yet. Blank is fine too.',
    covers: ['Cheers!', 'Happy\nbirthday', 'Thank\nyou'], review: 'Review', edit: 'Edit', noCard: 'Blank card', doneTitle: 'All packed', doneText: 'This is a demo site. Nothing was charged and nothing will ship.', demo: 'Demo site, nothing is charged or shipped', resizeNo: s => `Take a few out before moving to ${s} cans`,
    how: 'How often', plans: { once: 'Just once', w2: 'Every 2 weeks', w4: 'Every 4 weeks' },

    who: ['floral fans', 'a small lift', 'sour lovers', 'first timers', 'less sugar'], whoLine: w => `For ${w}.`, pairLine: p => `Goes with ${p[0].toLowerCase() + p.slice(1)}.`, kcalU: 'kcal',
    juiceM: n => `${n}% juice`, sugarM: n => `${n} g sugar`, cubesM: n => `about ${n} sugar cubes`, canM: 'One 330 ml can', caffM: n => `${n} mg caffeine`, fullLabel: 'See the full label',
    mapH: 'How sour today?', axis: ['Very sour', 'Not sour', 'Less sugar', 'More sugar'],
    labelH: 'On the label', nutH: 'Nutrition facts', serving: 'Serving size 330 ml', servings: '1 serving per can', per: 'Per can', per100: 'Per 100 ml',
    nut: { kcal: ['Energy', 'kcal'], protein: ['Protein', 'g'], fat: ['Fat', 'g'], sat: ['Saturated fat', 'g'], trans: ['Trans fat', 'g'], carb: ['Carbohydrate', 'g'], sugar: ['Sugars', 'g'], sodium: ['Sodium', 'mg'] },
    spec: f => [['Product', `BOHI ${f.en.join(' ')} soda`], ['Ingredients', f.made.en], ['Contents', '330 ml'], ['Juice', `${f.juice}%`], ['Caffeine', f.caffeine ? `Under 20 mg per 100 ml (about ${f.caffeine} mg a can)` : 'None'], ['Allergens', f.has ? `Contains ${f.has.en}. Avoid if you are sensitive to them` : 'None that need declaring'], ['Shelf life', '12 months unopened. The date is printed on the base'], ['Storage', 'Keep cool and out of the sun. Do not freeze. Drink the same day once open'], ['Made in', 'Taiwan'], ['Maker', 'BOHI Drinks (a fictional company)']],
    save: p => `Save ${p}`, plansH: 'Pack a crate', packIt: 'Pack this crate', perCan: p => `NT$${p} a can on average`, offTag: { 6: 'Full price', 12: '5% off', 18: '10% off' }, shipTag: ['First order ships free', 'Always ships free'], repeatNote: 'Repeat deliveries take off another 5%. Pause or cancel any time.',
    launchH: 'Opens 20 March', launchP: 'On sale at 10 am', units: ['days', 'hours', 'min', 'sec'], email: 'Email', notify: 'Remind me', notifyBad: 'That email looks incomplete. Try something like name@mail.com', notifyOk: 'Saved. This is a demo site, so your email stays on this device and nothing is sent.', forget: 'Delete my email', forgot: 'Deleted', live: 'Out now',
    faqH: 'Questions', faq: [['When will it arrive?', 'Pre-orders ship from 20 March, and you choose the day and time. After launch, order before 2 pm for next-day delivery. Main island of Taiwan only for now.'], ['What does delivery cost?', `Your first order is free. After that it is NT$${SHIPPING} a crate, and free from ${FREE_FROM} cans.`], ['What if a can is dented or leaking?', 'Send us a photo within 7 days and we will replace it. No need to return the damaged one.'], ['Can I return it?', 'Unopened crates can come back within 7 days. Opened cans cannot, because this is food.'], ['Is it fine for children or during pregnancy?', 'Grape Oolong has caffeine, the other four do not. Every can has 9 to 15 g of sugar, so children may want to share one.'], ['Can I freeze it?', 'No. It expands as it freezes and the can may burst. A night in the fridge is cold enough.'], ['How do I reach you?', 'Write to hello@bohi.example. The address is fictional, so nobody will receive it.']],
    fiction: 'BOHI is a fictional brand. Products, prices and growers are made up. Nothing is charged or shipped.', credits: 'Photo credits', creditsP: 'The large product photos were made in our own 3D studio. The floating fruit is from Wikimedia Commons, cut out and colour adjusted.', top: 'Back to top'
  }
};
