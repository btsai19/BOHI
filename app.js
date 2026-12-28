'use strict';

/* ================= 資料層 =================
   所有存取都經過 Store。之後要換 Firebase，只要改 load / save。 */
const Store = {
  key: 'bohi.v1',
  load() {
    try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; }
  },
  save(data) {
    try { localStorage.setItem(this.key, JSON.stringify(data)); } catch { /* 無痕模式等情況：這次就不記 */ }
  }
};

/* ================= 商品 ================= */
const FLAVOURS = [
  {
    zh: '荔枝玫瑰', en: ['Lychee', 'Rose'], price: 49, sugar: 14, caffeine: 0, juice: 18,
    bg: '#ff8fab', ink: '#4f0522', can: '#e11d55', wave: '#ffd3de', art: ['lychee', 'petal'],
    text: { zh: '荔枝汁加一點玫瑰。打開就聞得到香，喝起來不會太甜。', en: 'Lychee juice with a little rose. You smell it the second it opens, and it stays light on sugar.' },
    made: { zh: '碳酸水、荔枝汁（18%）、蔗糖、玫瑰萃取、檸檬酸', en: 'Carbonated water, lychee juice (18%), cane sugar, rose extract, citric acid' }, has: null
  },
  {
    zh: '葡萄烏龍', en: ['Grape', 'Oolong'], price: 52, sugar: 12, caffeine: 22, juice: 15,
    bg: '#b79af0', ink: '#2a0f57', can: '#5b2bb5', wave: '#dccbff', art: ['grape', 'leaf'],
    text: { zh: '巨峰葡萄配焙過的烏龍茶。先是果香，最後留一點茶的回甘。', en: 'Kyoho grape over roasted oolong. Fruit first, then a clean tea finish.' },
    made: { zh: '碳酸水、烏龍茶（30%）、葡萄汁（15%）、蔗糖、檸檬酸', en: 'Carbonated water, oolong tea (30%), grape juice (15%), cane sugar, citric acid' }, has: null
  },
  {
    zh: '梅子檸檬', en: ['Plum', 'Lemon'], price: 45, sugar: 13, caffeine: 0, juice: 12,
    bg: '#ffdb2e', ink: '#4a1030', can: '#9b1c46', wave: '#ffe978', art: ['lemon', 'plum'],
    text: { zh: '醃過的梅子和整顆檸檬。酸、鹹、甜一起來，配炸雞剛好。', en: 'Pickled plum and whole lemon. Sour, salty and sweet at once. Made for fried chicken.' },
    made: { zh: '碳酸水、檸檬汁（8%）、梅子汁（4%）、蔗糖、鹽、亞硫酸鹽', en: 'Carbonated water, lemon juice (8%), plum juice (4%), cane sugar, salt, sulphites' }, has: { zh: '亞硫酸鹽', en: 'sulphites' }
  },
  {
    zh: '冰鎮白桃', en: ['White', 'Peach'], price: 49, sugar: 15, caffeine: 0, juice: 20,
    bg: '#ffb08a', ink: '#5a1a0c', can: '#ee4f2b', wave: '#ffe0cf', art: ['peach', 'ice'],
    text: { zh: '熟透的白桃打成果汁，氣泡放得很細。冰到最冰再打開。', en: 'Ripe white peach with very fine bubbles. Get it as cold as you can before you open it.' },
    made: { zh: '碳酸水、白桃汁（20%）、蔗糖、檸檬酸、維生素 C', en: 'Carbonated water, white peach juice (20%), cane sugar, citric acid, vitamin C' }, has: null
  },
  {
    zh: '柚子海鹽', en: ['Yuzu', 'Salt'], price: 52, sugar: 9, caffeine: 0, juice: 10,
    bg: '#6ccbe8', ink: '#06324a', can: '#0d68ab', wave: '#c4ecf8', art: ['yuzu', 'salt'],
    text: { zh: '柚子的清香加一小撮海鹽。五種裡面最不甜，流汗之後最好喝。', en: 'Bright yuzu and a pinch of sea salt. The least sweet of the five, best after a sweat.' },
    made: { zh: '碳酸水、柚子汁（10%）、蔗糖、海鹽（0.2%）', en: 'Carbonated water, yuzu juice (10%), cane sugar, sea salt (0.2%)' }, has: null
  }
];
const SIZES = [6, 12, 18], SHIPPING = 80, FREE_FROM = 12, NOTE_MAX = 80;

/* ================= 文字 ================= */
const TEXT = {
  zh: {
    title: '啵嗨 BOHI 水果氣泡飲', story: '故事', delivery: '配送', myBox: '我的箱子', info: '成分與營養', langBtn: 'EN', langLabel: 'Switch to English',
    shelf: '選口味', open: n => `打開${n}`, less: '少一罐', more: '多一罐', add: p => `放進箱子 ${p}`, full: '箱子滿了，看箱子',
    added: (n, name) => `已放入 ${n} 罐${name}`, grew: s => `已換成 ${s} 罐箱`, undo: '復原', undone: '已復原', back: '返回', close: '關閉',
    cans: n => `${n} 罐`, packed: (n, s) => `已裝 ${n} / ${s} 罐`, hint: '點空格放入目前口味，點罐子拿掉。', empty: '清空', mix: n => `幫我配滿 ${n} 罐`, remix: '重新搭配',
    subtotal: '小計', ship: '運費', free: '免運', total: '總計', toDelivery: '選配送時間', toCard: '選卡片', toReview: '確認內容', finish: '完成預覽', toBox: '去裝箱', again: '再裝一箱', done: '完成',
    size: '箱子大小', each: '每罐', slotEmpty: (i, n) => `第 ${i} 格，空的，放入${n}`, slotFull: (i, n) => `第 ${i} 格，${n}，拿掉`,
    day: '哪一天', time: '什麼時段', am: '早上', amT: '9:00–12:00', pm: '晚上', pmT: '18:00–21:00', shipNote: `每箱運費 NT$${SHIPPING}，${FREE_FROM} 罐以上免運。下午兩點後下單，最快後天到。`,
    card: '卡片', cover: '選封面', message: '想說的話', ph: '例如：冰箱有我留給你的，別跟室友說。', flipIn: '看卡片內頁', flipOut: '看卡片封面', blank: '還沒寫字，留白也可以。',
    covers: ['乾杯！', '生日\n快樂', '謝謝你'], review: '確認內容', edit: '修改', noCard: '空白卡片', doneTitle: '裝好了', doneText: '這是展示網站，沒有收款，也不會真的出貨。',
    demo: '展示網站，不會收款或出貨', sugar: '糖', caffeine: '咖啡因', juice: '果汁', made: '成分', contains: x => `含${x}，對亞硫酸鹽過敏的人請避開。`, perCan: '每罐 330 ml',
    storyH: '先有「啵」，才有飲料', storyP: ['啵嗨的名字來自開罐的那一聲「啵」，還有喝下第一口之後的「嗨」。', '五種口味都從台灣人熟悉的味道開始：荔枝、烏龍、醃梅子、水蜜桃，還有柚子。每罐都看得到果汁比例和糖量。', '點一下首頁的罐子，就能聽到那一聲。'],
    fiction: '啵嗨 BOHI 是虛構品牌，商品、價格和成分都是為了這個網站設計的。', restored: '箱子要先裝滿才能繼續。', resizeNo: s => `先拿掉幾罐，才能換成 ${s} 罐箱`
  },
  en: {
    title: 'BOHI fruit soda', story: 'Story', delivery: 'Delivery', myBox: 'My crate', info: 'Ingredients and nutrition', langBtn: '中文', langLabel: '切換成中文',
    shelf: 'Choose a flavour', open: n => `Open ${n}`, less: 'One less', more: 'One more', add: p => `Add to crate ${p}`, full: 'Crate full, see crate',
    added: (n, name) => `Added ${n} ${name}`, grew: s => `Moved to a ${s}-can crate`, undo: 'Undo', undone: 'Undone', back: 'Back', close: 'Close',
    cans: n => `${n} cans`, packed: (n, s) => `${n} of ${s} packed`, hint: 'Tap a gap to add the current flavour, tap a can to take it out.', empty: 'Empty', mix: n => `Fill ${n} for me`, remix: 'Mix again',
    subtotal: 'Subtotal', ship: 'Delivery', free: 'Free', total: 'Total', toDelivery: 'Choose delivery', toCard: 'Choose a card', toReview: 'Review', finish: 'Finish preview', toBox: 'Pack a crate', again: 'Pack another', done: 'Done',
    size: 'Crate size', each: 'each', slotEmpty: (i, n) => `Space ${i}, empty, add ${n}`, slotFull: (i, n) => `Space ${i}, ${n}, take out`,
    day: 'Which day', time: 'What time', am: 'Morning', amT: '9:00–12:00', pm: 'Evening', pmT: '18:00–21:00', shipNote: `Delivery is NT$${SHIPPING} a crate, free from ${FREE_FROM} cans. After 2 pm, the earliest day is the day after tomorrow.`,
    card: 'Card', cover: 'Pick a cover', message: 'Your message', ph: 'Such as: there is one in the fridge for you. Don’t tell the flatmates.', flipIn: 'See the inside', flipOut: 'See the cover', blank: 'Nothing written yet. Blank is fine too.',
    covers: ['Cheers!', 'Happy\nbirthday', 'Thank\nyou'], review: 'Review', edit: 'Edit', noCard: 'Blank card', doneTitle: 'All packed', doneText: 'This is a demo site. Nothing was charged and nothing will ship.',
    demo: 'Demo site, nothing is charged or shipped', sugar: 'sugar', caffeine: 'caffeine', juice: 'juice', made: 'Ingredients', contains: x => `Contains ${x}. Avoid if you are sensitive to them.`, perCan: 'per 330 ml can',
    storyH: 'The “bo” came first', storyP: ['BOHI is two sounds: the “bo” of a can opening, and the “hi” after the first sip.', 'All five flavours start with something people in Taiwan grew up on: lychee, oolong, pickled plum, peach and yuzu. Every can shows its juice and sugar.', 'Tap the can on the home page to hear it.'],
    fiction: 'BOHI is a fictional brand. The products, prices and ingredients were made up for this site.', restored: 'Fill the crate to continue.', resizeNo: s => `Take a few out before moving to ${s} cans`
  }
};

/* ================= 插畫 ================= */
const wedge = (n, r, fill) => Array.from({ length: n }, (_, k) => {
  const a = k / n * 2 * Math.PI, g = .1, b = (k + 1) / n * 2 * Math.PI, p = (t, q) => `${(50 + q * Math.cos(t)).toFixed(1)} ${(50 + q * Math.sin(t)).toFixed(1)}`;
  return `<path d="M${p((a + b) / 2, 5)}L${p(a + g, r)}A${r} ${r} 0 0 1 ${p(b - g, r)}Z" fill="${fill}" stroke="${fill}" stroke-width="3" stroke-linejoin="round"/>`;
}).join('');
const slice = (rind, pith, flesh) => `<circle cx="50" cy="50" r="47" fill="${rind}"/><circle cx="50" cy="50" r="41" fill="${pith}"/>${wedge(9, 35, flesh)}<path d="M24 30Q36 14 56 15" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
const ART = {
  lychee: `<circle cx="50" cy="50" r="45" fill="#fff3f1"/><path d="M62 14Q86 24 89 50" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M88 62Q84 78 70 87" stroke="#f3cfd3" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M31 9C12 18 5 34 5 50C5 76 26 95 50 95C62 95 72 91 80 84L73 74L62 76L58 65L47 63L48 51L38 44L42 32L32 25Z" fill="#c4183f"/>
    ${[[17, 35], [27, 48], [13, 52], [22, 64], [37, 60], [34, 76], [48, 74], [50, 87], [63, 85], [27, 21], [30, 34]].map(([x, y]) => `<path d="M${x - 6} ${y + 3}l6-8 6 8-6 4Z" fill="#e2476a" stroke="#e2476a" stroke-width="2" stroke-linejoin="round"/>`).join('')}
    <path d="M32 25L42 32L38 44L48 51L47 63L58 65L62 76L73 74" stroke="#f0a3b2" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`,
  petal: `<path d="M50 94C14 74 2 34 22 12C34 0 46 8 50 18C56 6 72 2 82 16C98 40 84 76 50 94Z" fill="#ff6f97"/><path d="M50 94C36 70 34 40 50 18C64 40 66 70 50 94Z" fill="#ff9db8"/><path d="M24 24Q18 40 27 58" stroke="#ffd0dd" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  grape: `<path d="M50 24Q48 10 60 2" stroke="#2f6b35" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M50 18C36 2 18 4 12 14C22 26 38 28 50 18Z" fill="#46a862"/>${[[26, 36], [74, 36], [50, 32], [38, 54], [62, 54], [50, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#3f1890"/><circle cx="${x - 1}" cy="${y - 1}" r="14.5" fill="#6a37cf"/><path d="M${x - 9} ${y - 3}q2-7 9-8" stroke="#d3bcff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}`,
  leaf: `<path d="M6 82C4 34 42 6 94 10C96 60 62 98 6 82Z" fill="#2f8a4b"/><path d="M6 82C30 54 60 28 94 10C96 60 62 98 6 82Z" fill="#46a862"/><path d="M10 80Q46 50 82 22M34 60l-2-22M50 47l0-22M38 58l24 6M54 45l24 2" stroke="#1f6335" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  lemon: slice('#ffc400', '#fff8d2', '#ffe24a'),
  yuzu: slice('#ffab1a', '#fff4cf', '#ffcf45'),
  plum: `<circle cx="50" cy="52" r="44" fill="#7d1235"/><path d="M50 9C92 6 104 66 70 90C52 78 44 40 50 9Z" fill="#a4234c"/><path d="M50 10Q42 48 66 90" stroke="#5d0a25" stroke-width="3.5" fill="none"/><path d="M20 48Q22 28 36 20" stroke="#f1a0b6" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 12q2-9 11-10" stroke="#5b3a1c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  peach: `<path d="M50 20C74 2 100 26 95 54C91 80 68 96 50 96C32 96 9 80 5 54C0 26 26 2 50 20Z" fill="#ff8f7a"/><path d="M50 20C26 2 0 26 5 54C9 80 32 96 50 96C28 78 30 42 50 20Z" fill="#ffd9c2"/><path d="M50 20C38 42 38 74 50 96" stroke="#e5604e" stroke-width="3.5" fill="none"/><path d="M50 20C52 4 70-4 88 4C82 20 66 26 50 20Z" fill="#4aa45c"/><path d="M72 34Q86 42 82 60" stroke="#ffc4b4" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ice: `<path d="M18 28L54 12L88 30L84 72L48 90L14 70Z" fill="#fff" opacity=".55"/><path d="M18 28L52 44L88 30L54 12Z" fill="#fff" opacity=".8"/><path d="M18 28L52 44L48 90M52 44L88 30" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 44l2 18" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  salt: `<path d="M50 8L90 28L50 48L10 28Z" fill="#fff"/><path d="M10 28L50 48V94L10 72Z" fill="#dff4fb"/><path d="M90 28L50 48V94L90 72Z" fill="#a9ddf0"/>`,
  bubble: `<circle cx="50" cy="50" r="44" fill="#fff" opacity=".28"/><circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="6"/><path d="M26 42Q30 26 46 23" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`
};
const BODY = 'M42 40C42 58 18 62 18 90V378C18 400 40 402 46 416Q120 434 194 416C200 402 222 400 222 378V90C222 62 198 58 198 40Q120 58 42 40Z';
document.getElementById('defs').innerHTML = `<svg width="0" height="0"><defs>
  ${Object.entries(ART).map(([k, v]) => `<symbol id="a-${k}" viewBox="0 0 100 100" overflow="visible">${v}</symbol>`).join('')}
  <clipPath id="body"><path d="${BODY}"/></clipPath>
  <linearGradient id="shade"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".12" stop-color="#000" stop-opacity=".08"/><stop offset=".2" stop-color="#fff" stop-opacity=".5"/><stop offset=".29" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity=".26"/><stop offset=".95" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  <linearGradient id="metal"><stop offset="0" stop-color="#8d99a3"/><stop offset=".22" stop-color="#fff"/><stop offset=".5" stop-color="#c3ccd4"/><stop offset=".78" stop-color="#eef2f5"/><stop offset="1" stop-color="#7f8b95"/></linearGradient>
</defs></svg>`;
const art = k => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#a-${k}"/></svg>`;
function canArt(f) {
  const drops = [[52, 250, 5], [196, 214, 4], [184, 126, 5], [40, 180, 4], [70, 386, 4], [204, 330, 5], [150, 372, 3.5], [96, 104, 3.5]];
  return `<svg viewBox="0 0 240 440" aria-hidden="true">
    <g clip-path="url(#body)">
      <rect width="240" height="440" fill="${f.can}"/>
      <path d="M0 262q30-30 60 0t60 0t60 0t60 0V440H0Z" fill="${f.wave}"/>
      <circle cx="200" cy="232" r="9" fill="${f.wave}"/><circle cx="176" cy="214" r="5" fill="${f.wave}"/><circle cx="44" cy="224" r="6" fill="${f.wave}"/>
      <use href="#a-${f.art[1]}" x="138" y="292" width="74" height="74"/><use href="#a-${f.art[0]}" x="42" y="252" width="118" height="118"/>
      <g transform="rotate(-7 120 150)"><text x="120" y="160" text-anchor="middle" textLength="176" lengthAdjust="spacingAndGlyphs" font-family="Bagel Fat One,Arial Rounded MT Bold,sans-serif" font-size="80" fill="#fff">BOHI</text>
      <text x="120" y="193" text-anchor="middle" font-family="Chiron GoRound TC,Microsoft JhengHei,PingFang TC,sans-serif" font-weight="900" font-size="25" letter-spacing="5" fill="${f.wave}">${f.zh}</text></g>
      <text x="120" y="402" text-anchor="middle" font-family="Chiron GoRound TC,sans-serif" font-weight="700" font-size="14" fill="${f.ink}">330 ml</text>
      <path d="M0 0H240V62Q120 88 0 62Z" fill="url(#metal)"/><path d="M0 408Q120 432 240 408V440H0Z" fill="url(#metal)"/>
      <rect width="240" height="440" fill="url(#shade)"/>
      ${drops.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.35}" fill="#fff" opacity=".55"/>`).join('')}
    </g>
    <ellipse cx="120" cy="38" rx="80" ry="17" fill="url(#metal)"/><ellipse cx="120" cy="38" rx="70" ry="12.5" fill="#aeb9c2"/><ellipse cx="120" cy="40" rx="66" ry="10" fill="#d5dce2"/>
    <ellipse class="hole" cx="120" cy="45" rx="22" ry="5" fill="#26313a"/>
    <g class="tab"><rect x="104" y="29" width="32" height="13" rx="6.5" fill="#f7fafc" stroke="#7f8b95" stroke-width="2"/><ellipse cx="120" cy="33.5" rx="8" ry="2.4" fill="#97a3ad"/></g>
  </svg>`;
}
const lidArt = f => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${f.can}"/><circle cx="50" cy="50" r="42" fill="#eef2f5"/><circle cx="50" cy="50" r="37" fill="#c6cfd7"/><circle cx="50" cy="50" r="34" fill="${f.wave}"/>
  <ellipse cx="50" cy="33" rx="13" ry="10" fill="none" stroke="${f.can}" stroke-width="2.5"/><rect x="38" y="42" width="24" height="33" rx="12" fill="#f8fafb" stroke="#82909b" stroke-width="2.5"/><rect x="44" y="59" width="12" height="10" rx="5" fill="${f.can}"/><circle cx="50" cy="49" r="3.5" fill="#82909b"/><path d="M17 40Q22 25 35 18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

/* ================= 狀態 ================= */
const saved = Store.load();
const okSlots = Array.isArray(saved.slots) && SIZES.includes(saved.slots.length) && saved.slots.every(v => v === null || FLAVOURS[v]);
const state = {
  lang: saved.lang === 'en' || saved.lang === 'zh' ? saved.lang : (navigator.language || 'zh').startsWith('zh') ? 'zh' : 'en',
  slots: okSlots ? saved.slots : Array(6).fill(null),
  cover: [0, 1, 2].includes(saved.cover) ? saved.cover : 0,
  note: typeof saved.note === 'string' ? saved.note.slice(0, NOTE_MAX) : '',
  day: typeof saved.day === 'string' ? saved.day : '',
  time: saved.time === 'pm' ? 'pm' : 'am'
};
const persist = () => Store.save(state);

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const T = () => TEXT[state.lang];
const nameOf = f => state.lang === 'zh' ? f.zh : f.en.join(' ');
const money = n => 'NT$' + n;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const drawer = $('#drawer');
let cur = 0, qty = 1, views = [], history = [], flipped = false, mixTurn = 0;

const count = () => state.slots.filter(v => v !== null).length;
const amount = i => state.slots.filter(v => v === i).length;
const subtotal = () => state.slots.reduce((s, v) => s + (v === null ? 0 : FLAVOURS[v].price), 0);
const isFull = () => count() === state.slots.length;
const shipping = () => state.slots.length >= FREE_FROM ? 0 : SHIPPING;

function setSlots(next) {
  if (next.length === state.slots.length && next.every((v, i) => v === state.slots[i])) return [];
  const before = state.slots;
  history.push(before); if (history.length > 30) history.shift();
  state.slots = next; persist(); syncCount();
  return next.flatMap((v, i) => v !== null && v !== before[i] ? [i] : []);
}
function addCans(id, n) {
  const need = count() + n, size = SIZES.find(s => s >= Math.max(need, state.slots.length));
  if (!size) return null;
  const next = [...state.slots, ...Array(size - state.slots.length).fill(null)];
  for (let k = 0; k < n; k++) next[next.indexOf(null)] = id;
  return setSlots(next);
}
function mix() {
  const next = isFull() ? state.slots.map(() => null) : [...state.slots];
  const n = FLAVOURS.map((_, i) => next.filter(v => v === i).length), start = mixTurn++;
  next.forEach((v, i) => {
    if (v !== null) return;
    let best = start % 5;
    for (let k = 1; k < 5; k++) { const c = (start + k) % 5; if (n[c] < n[best]) best = c; }
    next[i] = best; n[best]++;
  });
  return setSlots(next);
}
function days() {
  const now = new Date(), first = now.getHours() >= 14 ? 2 : 1;
  return [0, 1, 2].map(k => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + first + k, 12);
    const loc = state.lang === 'zh' ? 'zh-TW' : 'en-GB';
    return { key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, week: d.toLocaleDateString(loc, { weekday: 'short' }), date: d.toLocaleDateString(loc, { month: 'short', day: 'numeric' }) };
  });
}
function chosenDay() {
  const list = days(), d = list.find(x => x.key === state.day) || list[0];
  if (d.key !== state.day) { state.day = d.key; persist(); }
  return d;
}

/* ================= 首頁 ================= */
function say(text) { const el = $(drawer.open ? '#d-live' : '#live'); el.textContent = ''; requestAnimationFrame(() => el.textContent = text); }
function syncCount() {
  $('#count').textContent = count();
  $('.crate-btn').setAttribute('aria-label', `${T().myBox}, ${T().cans(count())}`);
  renderOrder();
}
function renderOrder() {
  const t = T(), room = 18 - count(), had = document.activeElement?.dataset?.act;
  qty = Math.max(1, Math.min(qty, room));
  $('#order').innerHTML = room ? `<div class="qty"><button data-act="less" aria-label="${t.less}" ${qty < 2 ? 'disabled' : ''}>−</button><output>${qty}</output><button data-act="more" aria-label="${t.more}" ${qty >= room ? 'disabled' : ''}>+</button></div>
    <button class="solid" data-act="add">${t.add(money(FLAVOURS[cur].price * qty))}</button>` : `<button class="solid" data-act="box">${t.full}</button>`;
  if (had && ['less', 'more', 'add'].includes(had)) ($(`#order [data-act=${had}]:not(:disabled)`) || $('#order .solid')).focus({ preventScroll: true });
}
// x, y（舞台的百分比）, 大小, 圖案（0/1 = 口味的兩種素材, 2 = 氣泡）, 角度, 是否在罐子前面
const LAYOUT = [
  [14, 30, 19, 0, -18, 0], [87, 34, 17, 0, 24, 0], [80, 78, 23, 0, 12, 1], [19, 72, 15, 0, 40, 0], [35, 5, 10, 0, 10, 0],
  [9, 52, 12, 1, 30, 0], [92, 57, 12, 1, -20, 0], [26, 88, 17, 1, -30, 1], [77, 14, 13, 1, 50, 0], [18, 11, 9, 1, -40, 0], [97, 82, 8, 1, 15, 0],
  [27, 43, 6, 2, 0, 0], [6, 14, 5, 2, 0, 0], [77, 54, 6, 2, 0, 1], [90, 15, 5, 2, 0, 0], [7, 87, 6, 2, 0, 0], [63, 1, 4, 2, 0, 0], [33, 62, 5, 2, 0, 1], [70, 94, 4, 2, 0, 1]
];
function renderBits() {
  const f = FLAVOURS[cur];
  for (const front of [0, 1]) $(front ? '#bits-front' : '#bits-back').innerHTML = LAYOUT.map(([x, y, s, k, r, z], i) => z !== front ? '' :
    `<span class="bit" data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%;width:${s}%;--r:${r}deg;--d:${-(i * 7 % 36) / 10}s">${art(k === 2 ? 'bubble' : f.art[k])}</span>`).join('');
}
function burst() {
  if (calm.matches) return;
  const s = $('#stage').clientWidth;
  $$('.bit').forEach((el, i) => {
    const dx = (55 - el.dataset.x) / 100 * s, dy = (9 - el.dataset.y) / 100 * s;
    el.animate([
      { transform: `translate(${dx}px,${dy}px) scale(.1) rotate(${i % 2 ? 160 : -160}deg)`, opacity: 0 },
      { transform: `translate(${dx * .45}px,${dy * .55 - s * .1}px) scale(.85) rotate(${i % 2 ? 50 : -50}deg)`, opacity: 1, offset: .4 },
      { transform: 'none', opacity: 1 }
    ], { duration: 780, delay: i * 14, easing: 'cubic-bezier(.2,.9,.35,1.12)', fill: 'backwards' });
  });
}
function show(next, dir = next > cur ? 1 : -1, first = false) {
  const changed = next !== cur; cur = next;
  const f = FLAVOURS[cur], t = T(), root = document.documentElement.style;
  for (const k of ['bg', 'ink', 'can', 'wave']) root.setProperty('--' + k, f[k]);
  $('meta[name=theme-color]').content = f.bg;
  $('#name').innerHTML = state.lang === 'zh' ? f.zh : f.en.map(w => `<span>${w}</span>`).join(' ');
  $('#text').textContent = f.text[state.lang];
  $('#can').innerHTML = canArt(f); $('#can').classList.remove('opened');
  $('#can').setAttribute('aria-label', t.open(nameOf(f)));
  $$('.pick').forEach((b, i) => b.setAttribute('aria-pressed', i === cur));
  if (changed) qty = 1;
  renderOrder(); renderBits();
  if (changed || first) {
    if (!calm.matches) {
      $('#can svg').animate([{ transform: `translateX(${dir * 45}%) rotate(${dir * 22}deg) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.1,.35,1)' });
      if (!first) $('#name').animate([{ opacity: 0, transform: 'translateY(6%)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    }
    burst();
  }
  if (changed) say(`${nameOf(f)}, ${money(f.price)}`);
}
const shift = d => show((cur + d + 5) % 5, d);

let audio;
function popSound() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(90, t + .09);
    g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .13);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .14);
    const len = audio.sampleRate * 1.3, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const n = audio.createBufferSource(), hp = audio.createBiquadFilter(), ng = audio.createGain();
    n.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 4500; ng.gain.value = .09;
    n.connect(hp).connect(ng).connect(audio.destination); n.start(t + .05);
  } catch { /* 沒有聲音也沒關係 */ }
}
let shutTimer;
function pop() {
  const can = $('#can');
  can.classList.remove('opened'); void can.offsetWidth; can.classList.add('opened');
  popSound(); burst();
  clearTimeout(shutTimer); shutTimer = setTimeout(() => can.classList.remove('opened'), 2200);
  if (calm.matches) return;
  $('#can svg').animate([{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.03)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 300 });
  $('#bo').animate([{ opacity: 0, transform: 'scale(.2) rotate(-25deg)' }, { opacity: 1, transform: 'scale(1.12)', offset: .2 }, { opacity: 1, transform: 'none', offset: .75 }, { opacity: 0, transform: 'translateY(-20%)' }], { duration: 950, easing: 'ease-out' });
}

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.innerHTML = `<span>${text}</span><button data-act="undo">${T().undo}</button>`; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { if (el.contains(document.activeElement)) $('.crate-btn').focus(); el.hidden = true; }, 4500);
}
function flyCan() {
  const badge = $('#count');
  if (calm.matches) return;
  const a = $('#order').getBoundingClientRect(), b = badge.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'fly'; el.innerHTML = canArt(FLAVOURS[cur]); document.body.append(el);
  const x0 = a.left + a.width * .6, y0 = a.top - 60;
  el.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + b.left) / 2}px,${b.top + 20}px) rotate(160deg) scale(.8)`, offset: .6 }, { transform: `translate(${b.left - 10}px,${b.top - 30}px) rotate(330deg) scale(.25)` }], { duration: 560, easing: 'ease-in-out' }).onfinish = () => el.remove();
  badge.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 320, delay: 480 });
}
function add() {
  const n = qty, size = state.slots.length, fresh = addCans(cur, n);
  if (!fresh) return openView('box');
  qty = 1; renderOrder();
  const msg = T().added(n, nameOf(FLAVOURS[cur])) + (state.slots.length > size ? (state.lang === 'zh' ? '，' : '. ') + T().grew(state.slots.length) : '');
  flyCan(); toast(msg); say(msg);
}

/* ================= 側邊面板 ================= */
const crate = (editable, fresh = []) => {
  const t = T(), s = state.slots;
  return `<div class="crate c${s.length}">${s.map((v, i) => {
    const cls = `slot${v === null ? ' empty' : ''}${fresh.includes(i) ? ' new' : ''}`, style = `style="animation-delay:${Math.max(0, fresh.indexOf(i)) * 35}ms"`;
    const inner = v === null ? (editable ? '+' : '') : lidArt(FLAVOURS[v]);
    return editable ? `<button class="${cls}" ${style} data-act="slot" data-v="${i}" aria-label="${v === null ? t.slotEmpty(i + 1, nameOf(FLAVOURS[cur])) : t.slotFull(i + 1, nameOf(FLAVOURS[v]))}">${inner}</button>` : `<span class="${cls}">${inner}</span>`;
  }).join('')}</div>`;
};
const bills = withShip => FLAVOURS.map((f, i) => amount(i) ? `<div class="bill"><span>${nameOf(f)} × ${amount(i)}</span><span>${money(f.price * amount(i))}</span></div>` : '').join('') +
  (withShip ? `<div class="bill"><span>${T().ship}</span><span>${shipping() ? money(shipping()) : T().free}</span></div><div class="bill total"><span>${T().total}</span><span>${money(subtotal() + shipping())}</span></div>` : '');
const COVER_ART = [['lemon', 'bubble', 'leaf'], ['peach', 'grape', 'bubble'], ['lychee', 'petal', 'bubble']], COVER_BG = [['#6ccbe8', '#06324a'], ['#ffdb2e', '#4a1030'], ['#ffb08a', '#5a1a0c']];
const cardArt = () => `<button class="card${flipped ? ' back' : ''}" data-act="flip" aria-label="${flipped ? T().flipOut : T().flipIn}"><span>
  <span class="face cover" style="background:${COVER_BG[state.cover][0]};color:${COVER_BG[state.cover][1]}">${COVER_ART[state.cover].map(art).join('')}<b style="white-space:pre-line">${T().covers[state.cover]}</b></span>
  <span class="face in"></span></span></button>`;
const sum = (label, n) => `<div class="sum">${label}<b>${money(n)}</b></div>`;
const btn = (act, label) => `<button class="solid" data-act="${act}">${label}</button>`;

const VIEWS = {
  story: t => ({ title: t.story, body: `<div class="trio">${[2, 0, 4].map(i => canArt(FLAVOURS[i])).join('')}</div><h3>${t.storyH}</h3>${t.storyP.map(p => `<p>${p}</p>`).join('')}<p class="note">${t.fiction}</p>`, foot: btn('box', t.toBox) }),
  info: t => {
    const f = FLAVOURS[cur];
    return { title: nameOf(f), body: `<div class="info-can">${canArt(f)}<p>${f.text[state.lang]}</p></div>
      <div class="facts"><div><b>${f.juice}%</b>${t.juice}</div><div><b>${f.sugar} g</b>${t.sugar}</div><div><b>${f.caffeine} mg</b>${t.caffeine}</div></div><p class="small">${t.perCan}</p>
      <h3>${t.made}</h3><p>${f.made[state.lang]}</p>${f.has ? `<p class="note"><b>${t.contains(f.has[state.lang])}</b></p>` : ''}`, foot: btn('close', t.back) };
  },
  box: (t, fresh) => {
    const n = count(), size = state.slots.length;
    return { title: t.myBox, body: `<h3>${t.size}</h3><div class="seg" role="group" aria-label="${t.size}">${SIZES.map(s => `<button data-act="size" data-v="${s}" aria-pressed="${s === size}">${t.cans(s)}</button>`).join('')}</div>
      ${crate(true, fresh)}
      <div class="bar"><b>${t.packed(n, size)}</b><span class="links">${history.length ? `<button class="link" data-act="undo">${t.undo}</button>` : ''}${isFull() ? `<button class="link" data-act="mix">${t.remix}</button>` : ''}${n ? `<button class="link" data-act="empty">${t.empty}</button>` : ''}</span></div>
      <p class="small">${t.hint}</p>
      <div style="margin-top:12px">${FLAVOURS.map((f, i) => `<div class="row">${canArt(f)}<div><b>${nameOf(f)}</b><br><span class="small">${money(f.price)} ${state.lang === 'zh' ? '一罐' : t.each}</span></div>
        <div class="qty" role="group" aria-label="${nameOf(f)}"><button data-act="minus" data-v="${i}" aria-label="${t.less}" ${amount(i) ? '' : 'disabled'}>−</button><output>${amount(i)}</output><button data-act="plus" data-v="${i}" aria-label="${t.more}" ${n >= 18 ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>`,
      foot: sum(t.subtotal, subtotal()) + (isFull() ? btn('delivery', t.toDelivery) : btn('mix', t.mix(size - n))) };
  },
  delivery: t => {
    const d = chosenDay();
    return { title: t.delivery, body: `<h3>${t.day}</h3><div class="seg" role="group" aria-label="${t.day}">${days().map(x => `<button data-act="day" data-v="${x.key}" aria-pressed="${x.key === d.key}">${x.week}<small>${x.date}</small></button>`).join('')}</div>
      <h3>${t.time}</h3><div class="seg" role="group" aria-label="${t.time}">${['am', 'pm'].map(k => `<button data-act="time" data-v="${k}" aria-pressed="${state.time === k}">${t[k]}<small>${t[k + 'T']}</small></button>`).join('')}</div><p class="note">${t.shipNote}</p>`,
      foot: isFull() ? sum(t.ship, shipping()) + btn('card', t.toCard) : btn('box', t.toBox) };
  },
  card: t => ({ title: t.card, body: `<h3>${t.cover}</h3><div class="seg" role="group" aria-label="${t.cover}">${t.covers.map((c, i) => `<button data-act="cover" data-v="${i}" aria-pressed="${i === state.cover}">${c.replace('\n', state.lang === 'zh' ? '' : ' ')}</button>`).join('')}</div>
      ${cardArt()}<div style="text-align:center"><button class="link" data-act="flip" id="flip-txt">${flipped ? t.flipOut : t.flipIn}</button></div>
      <h3 class="bar"><label for="note">${t.message}</label><span class="small" id="note-n">${state.note.length} / ${NOTE_MAX}</span></h3><textarea id="note" maxlength="${NOTE_MAX}" placeholder="${t.ph}"></textarea>`, foot: btn('review', t.toReview) }),
  review: t => ({ title: t.review, body: `<div class="bar"><h3>${t.cans(state.slots.length)}</h3><button class="link" data-act="edit" data-v="box">${t.edit}</button></div>${crate(false)}${bills(true)}
      <div class="bar" style="margin-top:20px"><h3 style="margin:0">${t.delivery}</h3><button class="link" data-act="edit" data-v="delivery">${t.edit}</button></div><p>${chosenDay().date} ${chosenDay().week}${state.lang === 'zh' ? '，' : ', '}${t[state.time]} ${t[state.time + 'T']}</p>
      <div class="bar" style="margin-top:20px"><h3 style="margin:0">${t.card}</h3><button class="link" data-act="edit" data-v="card">${t.edit}</button></div><p><b>${t.covers[state.cover].replace('\n', state.lang === 'zh' ? '' : ' ')}</b></p><p class="say" style="white-space:pre-wrap;overflow-wrap:anywhere"></p><p class="note">${t.demo}</p>`,
    foot: isFull() ? sum(t.total, subtotal() + shipping()) + btn('done', t.finish) : btn('box', t.toBox) }),
  done: t => ({ title: t.doneTitle, body: `<p>${t.doneText}</p>${crate(false)}${bills(true)}`, foot: `<button class="ghost" data-act="again">${t.again}</button>${btn('close', t.done)}` })
};
function fillNote() {
  const face = $('.face.in'), text = state.note.trim();
  if (face) { face.textContent = text || T().blank; face.classList.toggle('blank', !text); }
  if ($('.say')) $('.say').textContent = text || T().noCard;
}
let opener;
function paint(fresh = [], reset = false) {
  const t = T(), name = views.at(-1), a = document.activeElement, key = a?.dataset?.act, val = a?.dataset?.v, y = $('#d-body').scrollTop;
  const v = VIEWS[name](t, fresh);
  $('#d-head').innerHTML = `${views.length > 1 ? `<button class="sq" data-act="back" aria-label="${t.back}">←</button>` : ''}<h2 id="d-title" tabindex="-1">${v.title}</h2><button class="sq" data-act="close" aria-label="${t.close}">✕</button>`;
  $('#d-body').innerHTML = v.body; $('#d-foot').innerHTML = v.foot;
  if (name === 'card') $('#note').value = state.note;
  fillNote();
  if (!drawer.open) drawer.showModal();
  $('#d-body').scrollTop = reset ? 0 : y;
  const again = !reset && key && $$(`[data-act="${key}"]`, drawer).find(b => b.dataset.v === val && !b.disabled);
  (again || $('#d-title')).focus({ preventScroll: true });
}
function openView(name) {
  if (!drawer.open) { opener = document.activeElement; $('#toast').hidden = true; views = []; }
  const at = views.indexOf(name);
  if (at >= 0) views.length = at + 1; else views.push(name);
  if (name === 'card') flipped = false;
  paint([], true);
}
function closeDrawer() {
  drawer.close(); views = [];
  (opener?.isConnected && opener !== document.body ? opener : $('.crate-btn')).focus({ preventScroll: true });
}
function back() { views.pop(); views.length ? paint([], true) : closeDrawer(); }
function changed(fresh) { paint(fresh); say(T().packed(count(), state.slots.length)); }

function flip(to = !flipped) {
  flipped = to; $('.card').classList.toggle('back', to);
  $('#flip-txt').textContent = to ? T().flipOut : T().flipIn; $('.card').setAttribute('aria-label', $('#flip-txt').textContent);
}
function setLang(lang) {
  state.lang = lang; persist(); applyLang(); show(cur);
}
function applyLang() {
  const t = T();
  document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : 'en'; document.title = t.title;
  $$('[data-t]').forEach(el => el.textContent = t[el.dataset.t]);
  $('#lang').textContent = t.langBtn; $('#lang').setAttribute('aria-label', t.langLabel);
  $('#shelf').setAttribute('aria-label', t.shelf);
  $('#shelf').innerHTML = FLAVOURS.map((f, i) => `<button class="pick" data-act="pick" data-v="${i}" aria-pressed="${i === cur}" aria-label="${nameOf(f)}, ${money(f.price)}">${canArt(f)}<span class="tag"><span>${nameOf(f)}</span><b>${f.price}</b></span></button>`).join('');
  syncCount();
}

const ACTS = {
  home: () => show(0), lang: () => setLang(state.lang === 'zh' ? 'en' : 'zh'), pick: v => show(+v), pop, add,
  less: () => { qty--; renderOrder(); }, more: () => { qty++; renderOrder(); },
  story: () => openView('story'), info: () => openView('info'), box: () => openView('box'), delivery: () => openView('delivery'), card: () => openView('card'), review: () => openView('review'), done: () => openView('done'),
  edit: v => openView(v), back, close: closeDrawer,
  undo: () => {
    if (!history.length) return;
    state.slots = history.pop(); persist(); syncCount();
    if (drawer.open) changed([]); else { $('#toast').hidden = true; $('.crate-btn').focus(); say(T().undone); }
  },
  size: v => {
    const s = +v, cans = state.slots.filter(x => x !== null);
    if (s === state.slots.length) return;
    if (cans.length > s) { $('.small', $('#d-body')).textContent = T().resizeNo(s); say(T().resizeNo(s)); return; }
    const next = s > state.slots.length ? [...state.slots] : cans;
    while (next.length < s) next.push(null);
    setSlots(next); changed([]);
  },
  slot: v => { const next = [...state.slots]; next[v] = next[v] === null ? cur : null; changed(setSlots(next)); },
  plus: v => changed(addCans(+v, 1) || []),
  minus: v => { const next = [...state.slots]; next[next.lastIndexOf(+v)] = null; changed(setSlots(next)); },
  mix: () => changed(mix()), empty: () => changed(setSlots(state.slots.map(() => null))),
  day: v => { state.day = v; persist(); paint(); }, time: v => { state.time = v; persist(); paint(); },
  cover: v => { state.cover = +v; flipped = false; persist(); paint(); }, flip: () => flip(),
  again: () => { state.slots = Array(6).fill(null); history = []; state.note = ''; persist(); syncCount(); views = []; openView('box'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) ACTS[b.dataset.act]?.(b.dataset.v);
});
drawer.addEventListener('input', e => {
  if (e.target.id !== 'note') return;
  state.note = e.target.value; persist();
  $('#note-n').textContent = `${state.note.length} / ${NOTE_MAX}`; fillNote(); if (!flipped) flip(true);
});
drawer.addEventListener('cancel', e => { e.preventDefault(); back(); });
drawer.addEventListener('click', e => { if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left) closeDrawer(); });
document.addEventListener('keydown', e => {
  if (drawer.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); shift(e.key === 'ArrowRight' ? 1 : -1); if (document.activeElement.classList.contains('pick')) $$('.pick')[cur].focus(); }
});
// 滾輪換口味：每 0.7 秒最多一次。頁面本身需要捲動時不攔截。
let lastWheel = 0;
addEventListener('wheel', e => {
  if (drawer.open || e.ctrlKey || document.documentElement.scrollHeight > innerHeight + 4) return;
  e.preventDefault();
  const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, now = performance.now();
  if (Math.abs(d) < 8 || now - lastWheel < 700) return;
  lastWheel = now; shift(d > 0 ? 1 : -1);
}, { passive: false });
// 手機左右滑
let start = null, swiped = false;
const stage = $('#stage'); stage.style.touchAction = 'pan-y';
stage.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; swiped = false; });
stage.addEventListener('pointerup', e => {
  if (!start) return;
  const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; shift(dx < 0 ? 1 : -1); }
});
stage.addEventListener('pointercancel', () => start = null);
stage.addEventListener('click', e => { if (swiped) { e.stopPropagation(); swiped = false; } }, true);

applyLang();
show(0, 1, true);
