/* 所有商品資料和文字都在這裡。改口味、價格、文案只要動這個檔。
   BOHI 是虛構品牌，數字都是示範值。 */
export const LAUNCH = '2027-03-20T10:00:00+08:00';
export const SIZES = [6, 12, 18], SHIPPING = 80, FREE_FROM = 12, NOTE_MAX = 80;
export const SIZE_RATE = { 6: 1, 12: .95, 18: .9 }, REPEAT_RATE = .95;

/* print：罐身上的水果 [圖, 左右, 上下, 大小, 角度]
   scene：首頁飄的水果 [圖, x, y, 前後, 大小, 角度]，罐子半徑是 1 */
export const FLAVOURS = [
  {
    zh: '荔枝玫瑰', en: ['Lychee', 'Rose'], price: 49, sugar: 14, caffeine: 0, juice: 18, sodium: 15,
    bg: '#ff8fab', ink: '#4f0522', can: '#d8123f', deep: '#8d0527', mid: '#f0537a', wave: '#ffd3de',
    print: [['petal3', 170, 930, 190, .5], ['lychee2', -90, 960, 290, -.2], ['lychee1', 120, 1040, 210, .3]],
    scene: [['petal2', -1.75, 1.55, -1.6, 1.0, .5], ['lychee1', 1.85, 1.1, -1.2, 1.25, .2], ['petal3', 1.55, 2.25, -1.8, .75, 1.2], ['lychee2', -1.75, -.35, -1, 1.35, -.3], ['petal2', 2.2, -.45, -1.5, .7, 2.4], ['lychee3', 1.35, -1.6, 1.5, 1.3, .3], ['petal3', -1.25, -1.75, 1.6, .95, -.7], ['petal2~', -2.5, -2.2, 3.2, 1.2, .2], ['lychee1~', 2.6, 2.4, -3, .8, 0]],
    text: { zh: '荔枝汁加一點玫瑰。打開就聞得到香，喝起來不會太甜。', en: 'Lychee juice with a little rose. You smell it the second it opens, and it stays light on sugar.' },
    made: { zh: '碳酸水、荔枝汁（18%）、蔗糖、檸檬酸、玫瑰萃取', en: 'Carbonated water, lychee juice (18%), cane sugar, citric acid, rose extract' }, has: null,
    taste: [3, 2, 3, 5], temp: '4–6°C',
    notes: { zh: ['剝開荔枝那一刻的香', '多汁、清甜，酸味很輕', '玫瑰留在鼻腔，嘴巴是乾淨的'], en: ['The smell of a lychee as you peel it', 'Juicy and clean, barely sour', 'Rose stays in the nose, the mouth is clear'] },
    pair: { zh: '鹽烤蝦、起司蛋糕、涼拌木瓜絲', en: 'Salt-grilled prawns, cheesecake, green papaya salad' },
    recipe: { zh: ['荔枝莫希托', '杯裡放 6 片薄荷和半顆萊姆，輕輕壓。', '加滿冰塊。', '倒入一罐荔枝玫瑰，攪一圈。'], en: ['Lychee mojito, no rum', 'Press 6 mint leaves with half a lime.', 'Fill the glass with ice.', 'Pour in one can and stir once.'] },
    from: [{ img: 'p-lychee', zh: ['玉荷包荔枝', '高雄大樹', '六月採收，清晨摘、當天榨。只取果肉，不壓到籽，才不會有澀味。'], en: ['Yu Her Pau lychee', 'Dashu, Kaohsiung', 'Picked in June at dawn, pressed the same day. Flesh only, so the seed never adds bitterness.'] },
      { img: 'p-rose', zh: ['食用玫瑰', '南投埔里', '花瓣用低溫萃取。一罐裡大約用到三片花瓣的香氣。'], en: ['Edible rose', 'Puli, Nantou', 'Petals are extracted cold. Each can carries the scent of about three petals.'] }]
  },
  {
    zh: '葡萄烏龍', en: ['Grape', 'Oolong'], price: 52, sugar: 12, caffeine: 22, juice: 15, sodium: 12,
    bg: '#b79af0', ink: '#2a0f57', can: '#4d219f', deep: '#260a5e', mid: '#8257d6', wave: '#dccbff',
    print: [['grapes', 10, 950, 400, .25], ['grape1', 190, 1050, 130, 0], ['grape3', -190, 1060, 130, .4]],
    scene: [['grapes', -1.85, .95, -1.3, 1.75, -.25], ['grape1', 1.7, 1.75, -1.5, .75, .2], ['ice', 2.0, .35, -1.4, .95, .3], ['grape3', 1.45, 2.4, -2, .5, 0], ['ice', -1.9, -1.2, -1.2, .85, -.5], ['grape2', -1.25, -1.95, 1.5, .85, .6], ['grapes', 1.6, -1.45, 1.4, 1.55, .5], ['grape1', -2.35, 2.2, -2, .5, 1], ['grape3~', 2.7, -2.2, 3, .9, 0], ['ice~', -2.7, .1, -3, .8, .4]],
    text: { zh: '巨峰葡萄配焙過的烏龍茶。先是果香，最後留一點茶的回甘。', en: 'Kyoho grape over roasted oolong. Fruit first, then a clean tea finish.' },
    made: { zh: '碳酸水、烏龍茶（30%）、葡萄汁（15%）、蔗糖、檸檬酸', en: 'Carbonated water, oolong tea (30%), grape juice (15%), cane sugar, citric acid' }, has: null,
    taste: [3, 2, 3, 4], temp: '4–8°C',
    notes: { zh: ['巨峰葡萄皮的香', '果汁和焙火茶香疊在一起', '茶的回甘，慢慢變乾淨'], en: ['Kyoho grape skin', 'Juice layered over roasted tea', 'Tea sweetness that slowly clears'] },
    pair: { zh: '滷肉飯、烤鴨、黑巧克力', en: 'Braised pork rice, roast duck, dark chocolate' },
    recipe: { zh: ['葡萄冰茶', '前一晚把 10 顆葡萄冷凍。', '杯裡放冷凍葡萄代替冰塊。', '倒入一罐葡萄烏龍，喝完再吃葡萄。'], en: ['Frozen grape tea', 'Freeze 10 grapes the night before.', 'Use them in place of ice.', 'Pour in one can, then eat the grapes.'] },
    from: [{ img: 'p-grape', zh: ['巨峰葡萄', '彰化大村', '連皮一起榨，顏色和香氣都來自果皮，沒有另外加色素。'], en: ['Kyoho grape', 'Dacun, Changhua', 'Pressed with the skins on. All of the colour comes from there, none is added.'] },
      { img: 'p-tea', zh: ['烏龍茶', '南投名間', '中度焙火，熱泡後馬上降溫。咖啡因大約是一杯美式的五分之一。'], en: ['Oolong tea', 'Mingjian, Nantou', 'Medium roast, brewed hot and chilled at once. About a fifth of the caffeine in an americano.'] }]
  },
  {
    zh: '梅子檸檬', en: ['Plum', 'Lemon'], price: 45, sugar: 13, caffeine: 0, juice: 12, sodium: 190,
    bg: '#ffdb2e', ink: '#4a1030', can: '#9b1c46', deep: '#5c0a28', mid: '#d8537a', wave: '#ffe978',
    print: [['lemon', -70, 940, 300, .3], ['plum1', 130, 1010, 220, 0]],
    scene: [['lemon', -1.8, 1.25, -1.3, 1.4, .3], ['plum1', 1.75, 1.6, -1.4, 1.05, -.2], ['ice', 2.05, .2, -1.6, .85, .5], ['plum2', -1.95, -.5, -1.2, 1.0, .4], ['lemon', 1.5, -1.45, 1.45, 1.35, -.5], ['plum1', -1.3, -1.85, 1.6, .95, .7], ['lemon', 1.5, 2.45, -2.2, .65, 1], ['lemon~', -2.65, -2.1, 3.1, 1.2, .3], ['plum2~', 2.7, 2.3, -3, .7, 0]],
    text: { zh: '醃過的梅子和整顆檸檬。酸、鹹、甜一起來，配炸雞剛好。', en: 'Pickled plum and whole lemon. Sour, salty and sweet at once. Made for fried chicken.' },
    made: { zh: '碳酸水、蔗糖、檸檬汁（8%）、梅子汁（4%）、鹽、亞硫酸鹽', en: 'Carbonated water, cane sugar, lemon juice (8%), plum juice (4%), salt, sulphites' }, has: { zh: '亞硫酸鹽', en: 'sulphites' },
    taste: [2, 5, 4, 3], temp: '2–5°C',
    notes: { zh: ['檸檬皮的精油味先衝出來', '酸和鹹一起到，口水直流', '梅子的果香，像剛吃完話梅'], en: ['Lemon peel comes first', 'Sour and salt land together', 'Plum fruit, like a preserved plum just gone'] },
    pair: { zh: '鹽酥雞、炸排骨、麻辣鍋', en: 'Popcorn chicken, fried pork chop, spicy hot pot' },
    recipe: { zh: ['梅檸冰沙', '一罐梅子檸檬倒進製冰盒，冷凍 6 小時。', '打成冰沙。', '上面刨一點檸檬皮。'], en: ['Plum lemon slush', 'Freeze one can in an ice tray for 6 hours.', 'Blend it.', 'Grate a little lemon peel on top.'] },
    from: [{ img: 'p-lemon', zh: ['檸檬', '屏東九如', '整顆帶皮榨，香味主要來自果皮的精油。'], en: ['Lemon', 'Jiuru, Pingtung', 'Pressed whole, peel included. Most of the scent is in the oil of the skin.'] },
      { img: 'p-plum', zh: ['青梅', '南投信義', '四月採收後用鹽醃三個月，再壓出梅汁。'], en: ['Ume plum', 'Xinyi, Nantou', 'Picked in April, salted for three months, then pressed.'] }]
  },
  {
    zh: '冰鎮白桃', en: ['White', 'Peach'], price: 49, sugar: 15, caffeine: 0, juice: 20, sodium: 14,
    bg: '#ffb08a', ink: '#5a1a0c', can: '#e2431f', deep: '#97220a', mid: '#f7845f', wave: '#ffe0cf',
    print: [['peach2', 110, 930, 270, .2], ['peach1', -90, 980, 290, -.2]],
    scene: [['peach2', -1.85, 1.2, -1.3, 1.5, -.2], ['ice', 1.75, 1.8, -1.5, .95, .3], ['peach1', 2.0, .2, -1.2, 1.35, .3], ['ice', -1.95, -.65, -1.4, .9, .7], ['peach1', -1.35, -1.75, 1.5, 1.25, -.5], ['ice', 1.35, -1.75, 1.6, 1.05, -.3], ['peach3', 1.45, 2.5, -2.4, .65, 0], ['peach3~', 2.75, -2.2, 3.1, 1.2, .3], ['ice~', -2.6, 2.4, -3, .8, 0]],
    text: { zh: '熟透的白桃打成果汁，氣泡放得很細。冰到最冰再打開。', en: 'Ripe white peach with very fine bubbles. Get it as cold as you can before you open it.' },
    made: { zh: '碳酸水、白桃汁（20%）、蔗糖、檸檬酸、維生素 C', en: 'Carbonated water, white peach juice (20%), cane sugar, citric acid, vitamin C' }, has: null,
    taste: [4, 1, 2, 4], temp: '2–4°C',
    notes: { zh: ['熟透白桃的甜香', '果汁感最重，氣泡最細', '像剛咬完一口桃子'], en: ['The smell of ripe white peach', 'The juiciest of the five, finest bubbles', 'As if you just bit into one'] },
    pair: { zh: '生火腿、優格、香草冰淇淋', en: 'Cured ham, yoghurt, vanilla ice cream' },
    recipe: { zh: ['白桃漂浮', '高杯放一球香草冰淇淋。', '沿著杯緣慢慢倒入一罐冰鎮白桃。', '泡沫升起來就開始喝。'], en: ['Peach float', 'Put a scoop of vanilla in a tall glass.', 'Pour one can slowly down the side.', 'Drink it as the foam rises.'] },
    from: [{ img: 'p-peach', zh: ['白桃', '桃園拉拉山', '七月等到樹上熟才摘。果肉現打，加維生素 C 防止變色。'], en: ['White peach', 'Lalashan, Taoyuan', 'Left on the tree until ripe in July. Vitamin C keeps the juice from browning.'] }]
  },
  {
    zh: '柚子海鹽', en: ['Yuzu', 'Salt'], price: 52, sugar: 9, caffeine: 0, juice: 10, sodium: 260,
    bg: '#6ccbe8', ink: '#06324a', can: '#0a5a9c', deep: '#04335f', mid: '#4aa3d8', wave: '#c4ecf8',
    print: [['yuzu', -70, 940, 300, 0], ['yuzu-slice', 140, 1010, 220, .5]],
    scene: [['yuzu', -1.85, 1.15, -1.3, 1.45, -.2], ['yuzu-slice', 1.8, 1.6, -1.4, 1.15, .4], ['ice', 2.05, .15, -1.5, .95, .2], ['ice', -1.95, -.55, -1.2, .95, .6], ['yuzu-slice', -1.35, -1.8, 1.5, 1.15, -.4], ['yuzu', 1.5, -1.5, 1.4, 1.25, .5], ['ice', 1.35, 2.5, -2.2, .6, 1], ['ice~', -2.6, -2.1, 3.1, 1.1, .3], ['yuzu~', 2.7, 2.4, -3, .7, 0]],
    text: { zh: '柚子的清香加一小撮海鹽。五種裡面最不甜，流汗之後最好喝。', en: 'Bright yuzu and a pinch of sea salt. The least sweet of the five, best after a sweat.' },
    made: { zh: '碳酸水、柚子汁（10%）、蔗糖、海鹽（0.2%）', en: 'Carbonated water, yuzu juice (10%), cane sugar, sea salt (0.2%)' }, has: null,
    taste: [1, 3, 5, 4], temp: '4–6°C',
    notes: { zh: ['柚子皮的清香，很亮', '氣泡最強，甜度最低', '海鹽收尾，越喝越想喝'], en: ['Bright yuzu peel', 'The strongest fizz, the least sugar', 'Sea salt at the end, and you want another sip'] },
    pair: { zh: '生魚片、鹽水雞、烤飯糰', en: 'Sashimi, poached chicken, grilled rice balls' },
    recipe: { zh: ['鹽柚高球', '杯緣抹一圈鹽。', '加滿大冰塊。', '倒入一罐柚子海鹽，擠一片檸檬。'], en: ['Salted yuzu highball', 'Run salt around the rim.', 'Fill with large ice.', 'Pour in one can and squeeze a lemon wedge.'] },
    from: [{ img: 'p-yuzu', zh: ['香橙（日本柚子）', '日本高知', '冬天採收。果汁很少，十顆才榨得出半杯，香味都在果皮。'], en: ['Yuzu', 'Kochi, Japan', 'Harvested in winter. Ten fruits give half a cup of juice, and the scent is all in the peel.'] },
      { img: 'p-salt', zh: ['日曬海鹽', '嘉義布袋', '一罐加 0.66 公克，剛好襯出酸味，不會喝到鹹。'], en: ['Sun-dried sea salt', 'Budai, Chiayi', '0.66 g a can. Enough to lift the sourness without tasting salty.'] }]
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
  ['Kyoho grapes', 'Wikimedia Commons', 'CC0'], ['Lemon slice', 'GiftedGirI', 'CC0'], ['Oolong tea', 'Fumikas Sagisavas', 'CC0'], ['Yuzu', 'Mycomp', 'Public domain'], ['Umeboshi', 'Batholith', 'Public domain'], ['Drying plums', 'Syced', 'CC0'], ['Salt crystals', 'NASA Expedition 6', 'Public domain']
];

export const TEXT = {
  zh: {
    title: '啵嗨 BOHI 水果氣泡飲', langBtn: 'EN', langLabel: 'Switch to English', myBox: '我的箱子', nTaste: '產品', nPlans: '方案', nFaq: '常見問題',
    shelf: '選口味', open: n => `打開${n}，左右拖曳可以轉罐子`, less: '少一罐', more: '多一罐', add: p => `預購 ${p}`, full: '箱子滿了，看箱子', info: '看這個口味的資訊', launchLine: '3 月 20 日上市，現在預購首單免運',
    added: (n, name) => `已放入 ${n} 罐${name}`, grew: s => `已換成 ${s} 罐箱`, undo: '復原', undone: '已復原', back: '返回', close: '關閉',
    cans: n => `${n} 罐`, packed: (n, s) => `已裝 ${n} / ${s} 罐`, hint: '點空格放入目前口味，點罐子拿掉。', empty: '清空', mix: n => `幫我配滿 ${n} 罐`, remix: '重新搭配',
    subtotal: '小計', off: '優惠', ship: '運費', free: '免運', first: '首購免運', total: '總計', toDelivery: '選配送時間', toCard: '選卡片', toReview: '確認內容', finish: '完成預覽', toBox: '去裝箱', again: '再裝一箱', done: '完成',
    size: '箱子大小', each: '一罐', slotEmpty: (i, n) => `第 ${i} 格，空的，放入${n}`, slotFull: (i, n) => `第 ${i} 格，${n}，拿掉`,
    delivery: '配送', day: '哪一天', time: '什麼時段', am: '早上', amT: '9:00–12:00', pm: '晚上', pmT: '18:00–21:00',
    shipNote: pre => `${pre ? '預購訂單從 3 月 20 日上市當天開始配送。' : '下午兩點前下單，隔天可以到。'}首購免運，之後每箱運費 NT$${SHIPPING}，${FREE_FROM} 罐以上免運。`,
    card: '卡片', cover: '選封面', message: '想說的話', ph: '例如：冰箱有我留給你的，別跟室友說。', flipIn: '看卡片內頁', flipOut: '看卡片封面', blank: '還沒寫字，留白也可以。',
    covers: ['乾杯！', '生日\n快樂', '謝謝你'], review: '確認內容', edit: '修改', noCard: '空白卡片', doneTitle: '裝好了', doneText: '這是展示網站，沒有收款，也不會真的出貨。', demo: '展示網站，不會收款或出貨', resizeNo: s => `先拿掉幾罐，才能換成 ${s} 罐箱`,
    how: '多久送一次', plans: { once: '只買一次', w2: '每 2 週', w4: '每 4 週' },

    tasteH: '喝起來怎樣', phases: ['第一口', '中間', '最後'], meters: ['甜度', '酸度', '氣泡', '香氣'], outOf: n => `${n} 分，滿分 5 分`, pairH: '配什麼吃', tempH: '最好喝的溫度', recipeH: '調一杯',
    labelH: '罐身標示', labelP: '和罐子背面印的一樣。', nutH: '營養標示', serving: '每一份量 330 毫升', servings: '本包裝含 1 份', per: '每份', per100: '每 100 毫升',
    nut: { kcal: ['熱量', '大卡'], protein: ['蛋白質', '公克'], fat: ['脂肪', '公克'], sat: ['飽和脂肪', '公克'], trans: ['反式脂肪', '公克'], carb: ['碳水化合物', '公克'], sugar: ['糖', '公克'], sodium: ['鈉', '毫克'] },
    spec: f => [['品名', `啵嗨 ${f.zh}氣泡飲`], ['成分', f.made.zh], ['內容量', '330 毫升'], ['果汁含量', `${f.juice}%`], ['咖啡因', f.caffeine ? `每 100 毫升 20 毫克以下（一罐約 ${f.caffeine} 毫克）` : '不含'], ['過敏原', f.has ? `含${f.has.zh}，對亞硫酸鹽過敏的人請避開` : '不含需標示的過敏原'], ['保存期限', '未開封 12 個月，有效日期印在罐底'], ['保存方式', '放陰涼處，避免日曬和冷凍。開罐後請當天喝完'], ['原產地', '臺灣'], ['製造商', '啵嗨飲料（虛構公司）']],
    sourceH: '從果園到罐子', steps: [['採收', '每種水果只在產季採，熟了才摘。'], ['壓榨', '採收當天榨汁，不用濃縮還原。'], ['過濾', '濾掉粗渣，留一點細果肉。'], ['調配', '加糖、酸和水，每批都量甜度。'], ['打氣', '降到 4°C 再灌入二氧化碳，氣泡才細。'], ['封罐', '封好後用 65°C 溫水殺菌，不加防腐劑。']],
    compareH: '五種放在一起看', rows: { price: '價格', kcal: '熱量', sugar: '糖', juice: '果汁', caffeine: '咖啡因', sweet: '甜度', fizz: '氣泡', who: '適合' }, who: ['喜歡花香', '想提神一點', '愛吃酸', '第一次喝', '怕太甜'], kcalU: '大卡',
    save: p => `省 ${p}`, plansH: '買越多越便宜', plansP: n => `價格以${n}計算，混搭會照每罐的價格算。`, one: '單罐', perCan: p => `平均一罐 NT$${p}`, offTag: { 6: '原價', 12: '95 折', 18: '9 折' }, shipTag: ['首購免運', '一律免運'], pack: s => `裝 ${s} 罐`, repeatNote: '定期配送再打 95 折，隨時可以暫停或取消。',
    launchH: '3 月 20 日，開罐', launchP: '上市當天早上十點開賣。留下 Email，開賣前一天提醒你。', units: ['天', '時', '分', '秒'], email: 'Email', notify: '提醒我', notifyBad: '這個 Email 好像少了一點東西，例如 name@mail.com', notifyOk: '記下來了。這是展示網站，Email 只存在你這台裝置，不會寄信。', forget: '刪除我的 Email', forgot: '已刪除', live: '已經上市了',
    storyH: '先有「啵」，才有飲料', storyP: ['啵嗨的名字來自開罐的那一聲「啵」，還有喝下第一口之後的「嗨」。', '我們從一個簡單的問題開始：為什麼水果飲料喝起來都不像水果？所以每一罐都寫清楚果汁比例、糖量，還有水果從哪裡來。', '五種口味都是台灣人熟悉的味道：荔枝、烏龍、醃梅子、水蜜桃，還有柚子。'],
    canH: '為什麼用鋁罐', canP: '鋁可以一直回收再做成新的罐子，用回收鋁製造，比從鋁礦開始少用大約 95% 的能源。喝完沖一下、壓扁，丟進資源回收。',
    reviewH: '試喝筆記', reviewTag: '以下是示範內容，不是真實客人的評價。', reviews: [['荔枝玫瑰', '本來怕像香水，結果很自然。冰的比較好喝。'], ['梅子檸檬', '真的很酸，配鹽酥雞一下就沒了。'], ['柚子海鹽', '跑完步喝這個，比運動飲料清爽。']],
    faqH: '常見問題', faq: [['什麼時候會收到？', '預購訂單從 3 月 20 日開始送，可以自己選日期和時段。上市後，下午兩點前下單，隔天可以到。目前只送台灣本島。'], ['運費怎麼算？', `第一次買免運。之後每箱 NT$${SHIPPING}，${FREE_FROM} 罐以上免運。`], ['罐子凹了或漏了怎麼辦？', '收到後 7 天內拍照給我們，直接補寄，不用把壞的寄回來。'], ['可以退貨嗎？', '收到 7 天內、沒開封的整箱可以退。開過的罐子因為是食品，不能退。'], ['小孩和孕婦可以喝嗎？', '葡萄烏龍有咖啡因，其他四種沒有。每罐都有 9 到 15 公克的糖，小孩建議和大人分著喝。'], ['可以放冷凍嗎？', '不行。結冰會膨脹，罐子可能爆開。想喝很冰的，放冷藏一個晚上就好。'], ['怎麼聯絡你們？', '寫信到 hello@bohi.example，或在箱子裡留言。這是虛構的信箱，寄了不會有人收到。']],
    fiction: '啵嗨 BOHI 是虛構品牌。商品、價格、產地合作和成分都是為了這個網站設計的，不會收款或出貨。', credits: '照片來源', creditsP: '照片來自 Wikimedia Commons，經過去背、裁切和調色。', top: '回到最上面'
  },
  en: {
    title: 'BOHI fruit soda', langBtn: '中文', langLabel: '切換成中文', myBox: 'My crate', nTaste: 'Product', nPlans: 'Plans', nFaq: 'Questions',
    shelf: 'Choose a flavour', open: n => `Open ${n}. Drag sideways to turn the can`, less: 'One less', more: 'One more', add: p => `Pre-order ${p}`, full: 'Crate full, see crate', info: 'About this flavour', launchLine: 'Out 20 March. First order ships free',
    added: (n, name) => `Added ${n} ${name}`, grew: s => `Moved to a ${s}-can crate`, undo: 'Undo', undone: 'Undone', back: 'Back', close: 'Close',
    cans: n => `${n} cans`, packed: (n, s) => `${n} of ${s} packed`, hint: 'Tap a gap to add the current flavour, tap a can to take it out.', empty: 'Empty', mix: n => `Fill ${n} for me`, remix: 'Mix again',
    subtotal: 'Subtotal', off: 'Discount', ship: 'Delivery', free: 'Free', first: 'Free, first order', total: 'Total', toDelivery: 'Choose delivery', toCard: 'Choose a card', toReview: 'Review', finish: 'Finish preview', toBox: 'Pack a crate', again: 'Pack another', done: 'Done',
    size: 'Crate size', each: 'each', slotEmpty: (i, n) => `Space ${i}, empty, add ${n}`, slotFull: (i, n) => `Space ${i}, ${n}, take out`,
    delivery: 'Delivery', day: 'Which day', time: 'What time', am: 'Morning', amT: '9:00–12:00', pm: 'Evening', pmT: '18:00–21:00',
    shipNote: pre => `${pre ? 'Pre-orders ship from launch day, 20 March. ' : 'Order before 2 pm for next-day delivery. '}Your first order ships free. After that it is NT$${SHIPPING} a crate, free from ${FREE_FROM} cans.`,
    card: 'Card', cover: 'Pick a cover', message: 'Your message', ph: 'Such as: there is one in the fridge for you. Don’t tell the flatmates.', flipIn: 'See the inside', flipOut: 'See the cover', blank: 'Nothing written yet. Blank is fine too.',
    covers: ['Cheers!', 'Happy\nbirthday', 'Thank\nyou'], review: 'Review', edit: 'Edit', noCard: 'Blank card', doneTitle: 'All packed', doneText: 'This is a demo site. Nothing was charged and nothing will ship.', demo: 'Demo site, nothing is charged or shipped', resizeNo: s => `Take a few out before moving to ${s} cans`,
    how: 'How often', plans: { once: 'Just once', w2: 'Every 2 weeks', w4: 'Every 4 weeks' },

    tasteH: 'How it tastes', phases: ['First sip', 'Middle', 'Finish'], meters: ['Sweet', 'Sour', 'Fizz', 'Aroma'], outOf: n => `${n} out of 5`, pairH: 'Eat it with', tempH: 'Best served at', recipeH: 'Make a drink',
    labelH: 'On the label', labelP: 'The same details as the back of the can.', nutH: 'Nutrition facts', serving: 'Serving size 330 ml', servings: '1 serving per can', per: 'Per can', per100: 'Per 100 ml',
    nut: { kcal: ['Energy', 'kcal'], protein: ['Protein', 'g'], fat: ['Fat', 'g'], sat: ['Saturated fat', 'g'], trans: ['Trans fat', 'g'], carb: ['Carbohydrate', 'g'], sugar: ['Sugars', 'g'], sodium: ['Sodium', 'mg'] },
    spec: f => [['Product', `BOHI ${f.en.join(' ')} soda`], ['Ingredients', f.made.en], ['Contents', '330 ml'], ['Juice', `${f.juice}%`], ['Caffeine', f.caffeine ? `Under 20 mg per 100 ml (about ${f.caffeine} mg a can)` : 'None'], ['Allergens', f.has ? `Contains ${f.has.en}. Avoid if you are sensitive to them` : 'None that need declaring'], ['Shelf life', '12 months unopened. The date is printed on the base'], ['Storage', 'Keep cool and out of the sun. Do not freeze. Drink the same day once open'], ['Made in', 'Taiwan'], ['Maker', 'BOHI Drinks (a fictional company)']],
    sourceH: 'From orchard to can', steps: [['Pick', 'Each fruit is picked in season, when it is ripe.'], ['Press', 'Pressed the same day, never from concentrate.'], ['Filter', 'Coarse pulp comes out, a little fine pulp stays.'], ['Blend', 'Sugar, acid and water go in. Every batch is measured.'], ['Carbonate', 'Chilled to 4°C first, which keeps the bubbles fine.'], ['Seal', 'Sealed, then warmed to 65°C. No preservatives added.']],
    compareH: 'All five, side by side', rows: { price: 'Price', kcal: 'Energy', sugar: 'Sugar', juice: 'Juice', caffeine: 'Caffeine', sweet: 'Sweet', fizz: 'Fizz', who: 'Good for' }, who: ['Floral fans', 'A small lift', 'Sour lovers', 'First timers', 'Less sugar'], kcalU: 'kcal',
    save: p => `Save ${p}`, plansH: 'More cans, lower price', plansP: n => `Prices shown for ${n}. Mixed crates use each can’s own price.`, one: 'Single can', perCan: p => `NT$${p} a can on average`, offTag: { 6: 'Full price', 12: '5% off', 18: '10% off' }, shipTag: ['First order ships free', 'Always ships free'], pack: s => `Pack ${s} cans`, repeatNote: 'Repeat deliveries take off another 5%. Pause or cancel any time.',
    launchH: 'Opens 20 March', launchP: 'On sale at 10 am on launch day. Leave your email for a reminder the day before.', units: ['days', 'hours', 'min', 'sec'], email: 'Email', notify: 'Remind me', notifyBad: 'That email looks incomplete. Try something like name@mail.com', notifyOk: 'Saved. This is a demo site, so your email stays on this device and nothing is sent.', forget: 'Delete my email', forgot: 'Deleted', live: 'Out now',
    storyH: 'The “bo” came first', storyP: ['BOHI is two sounds: the “bo” of a can opening, and the “hi” after the first sip.', 'It began with a simple question. Why do fruit drinks never taste like fruit? So every can tells you how much juice is in it, how much sugar, and where the fruit grew.', 'All five flavours are ones people in Taiwan grew up with: lychee, oolong, pickled plum, peach and yuzu.'],
    canH: 'Why aluminium', canP: 'Aluminium can be recycled into new cans again and again. Making it from recycled metal takes about 95% less energy than starting from ore. Rinse it, crush it, recycle it.',
    reviewH: 'Tasting notes', reviewTag: 'These are sample notes, not reviews from real customers.', reviews: [['Lychee Rose', 'I expected perfume and got fruit. Better very cold.'], ['Plum Lemon', 'Properly sour. Gone in a minute with fried chicken.'], ['Yuzu Salt', 'After a run this is lighter than a sports drink.']],
    faqH: 'Questions', faq: [['When will it arrive?', 'Pre-orders ship from 20 March, and you choose the day and time. After launch, order before 2 pm for next-day delivery. Main island of Taiwan only for now.'], ['What does delivery cost?', `Your first order is free. After that it is NT$${SHIPPING} a crate, and free from ${FREE_FROM} cans.`], ['What if a can is dented or leaking?', 'Send us a photo within 7 days and we will replace it. No need to return the damaged one.'], ['Can I return it?', 'Unopened crates can come back within 7 days. Opened cans cannot, because this is food.'], ['Is it fine for children or during pregnancy?', 'Grape Oolong has caffeine, the other four do not. Every can has 9 to 15 g of sugar, so children may want to share one.'], ['Can I freeze it?', 'No. It expands as it freezes and the can may burst. A night in the fridge is cold enough.'], ['How do I reach you?', 'Write to hello@bohi.example. The address is fictional, so nobody will receive it.']],
    fiction: 'BOHI is a fictional brand. The products, prices, growers and ingredients were made up for this site. Nothing is charged or shipped.', credits: 'Photo credits', creditsP: 'Photos are from Wikimedia Commons, cut out, cropped and colour adjusted.', top: 'Back to top'
  }
};
