import { FLAVOURS, TEXT, CREDITS, LAUNCH, SIZES, SHIPPING, FREE_FROM, NOTE_MAX, SIZE_RATE, REPEAT_RATE, nutrition } from './content.js';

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

/* ================= 狀態 ================= */
const saved = Store.load(), LAST = FLAVOURS.length - 1;
const okSlots = Array.isArray(saved.slots) && SIZES.includes(saved.slots.length) && saved.slots.every(v => v === null || FLAVOURS[v]);
const state = {
  lang: saved.lang === 'en' || saved.lang === 'zh' ? saved.lang : (navigator.language || 'zh').startsWith('zh') ? 'zh' : 'en',
  slots: okSlots ? saved.slots : Array(6).fill(null),
  cover: [0, 1, 2].includes(saved.cover) ? saved.cover : 0,
  note: typeof saved.note === 'string' ? saved.note.slice(0, NOTE_MAX) : '',
  day: typeof saved.day === 'string' ? saved.day : '',
  time: saved.time === 'pm' ? 'pm' : 'am',
  plan: ['once', 'w2', 'w4'].includes(saved.plan) ? saved.plan : 'once',
  ordered: saved.ordered === true,
  email: typeof saved.email === 'string' ? saved.email : ''
};
const persist = () => Store.save(state);

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const T = () => TEXT[state.lang], zh = () => state.lang === 'zh';
const nameOf = f => zh() ? f.zh : f.en.join(' ');
const money = n => 'NT$' + n;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
const drawer = $('#drawer'), root = document.documentElement;
const pic = (n, cls = '') => `<img src="img/${n}.webp" class="${cls}" alt="" decoding="async" draggable="false">`;
const canPic = f => pic('can-' + FLAVOURS.indexOf(f), 'can-pic'), lidPic = f => pic('lid-' + FLAVOURS.indexOf(f));
let cur = 0, qty = 1, views = [], history = [], flipped = false, mixTurn = 0, stage3d = null;

const presale = () => Date.now() < +new Date(LAUNCH);
const count = () => state.slots.filter(v => v !== null).length;
const amount = i => state.slots.filter(v => v === i).length;
const isFull = () => count() === state.slots.length;
const shipping = () => !state.ordered || state.slots.length >= FREE_FROM ? 0 : SHIPPING;
const rate = (size, plan = state.plan) => SIZE_RATE[size] * (plan === 'once' ? 1 : REPEAT_RATE);
const listPrice = () => state.slots.reduce((s, v) => s + (v === null ? 0 : FLAVOURS[v].price), 0);
const subtotal = () => Math.round(listPrice() * rate(state.slots.length));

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
function mix0() { if (!isFull()) setSlots(previewSlots(state.slots.length)); }
function resizeCrate(s) {
  const cans = state.slots.filter(x => x !== null);
  if (cans.length > s) return false;
  const next = s > state.slots.length ? [...state.slots] : cans;
  while (next.length < s) next.push(null);
  setSlots(next); return true;
}
function days() { // 上市前從上市日開始送
  const now = new Date(), launch = new Date(LAUNCH), first = presale() ? launch : new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() >= 14 ? 2 : 1));
  return [0, 1, 2].map(k => {
    const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + k, 12), loc = zh() ? 'zh-TW' : 'en-GB';
    return { key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, week: d.toLocaleDateString(loc, { weekday: 'short' }), date: d.toLocaleDateString(loc, { month: 'short', day: 'numeric' }) };
  });
}
function chosenDay() {
  const list = days(), d = list.find(x => x.key === state.day) || list[0];
  if (d.key !== state.day) { state.day = d.key; persist(); }
  return d;
}

/* ================= 首頁：捲動位置就是口味 =================
   pos 0–4 對應五種口味。每一格畫面都直接由捲動位置算出來，沒有鎖定時間。 */
const track = $('#flavours'), names = $('#names'), buy = $('#buy');
let trackTop = 0, step = 400, pourLen = 1, pos = -1, raf = 0, shift = 0, lastF = 0, popped = false;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
function measure() {
  trackTop = track.offsetTop; step = Math.max(1, $$('.stop')[1].offsetTop); pourLen = Math.max(1, track.offsetHeight - $('#hero').offsetHeight - step * LAST);
  stage3d?.resize(); placeMarks(); pos = -1; onScroll();
}
const rawPos = () => (scrollY - trackTop) / step, pourPos = () => clamp((scrollY - trackTop - step * LAST) / pourLen);
function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
function frame(now = performance.now()) {
  raf = 0;
  const dt = Math.min(.05, (now - lastF) / 1000); lastF = now;
  const end = trackTop + step * LAST + pourLen, showing = scrollY < end + innerHeight;
  $('#top').classList.toggle('solid-bg', scrollY > end + innerHeight - 90);
  const at = pourPos(); if (at > .3) root.classList.add('free'); else if (at < .25) root.classList.remove('free');
  stage3d?.active(showing && !document.hidden);
  if (!showing) return scenes();
  let q = pourPos(); if (calm.matches) q = q > .3 ? 1 : 0;
  const raw = clamp(rawPos(), 0, LAST), want = q > 0 ? cur - LAST : 0; // 倒飲料時換口味，罐子從旁邊滑進來
  shift = calm.matches || Math.abs(want - shift) < .003 ? want : shift + (want - shift) * (1 - Math.exp(-9 * dt)); if (shift !== want) onScroll();
  const p = clamp(raw + shift, 0, LAST), key = p + q * 100;
  if (key !== pos) {
    pos = key; stage3d?.set(p, q); const gone = 1 - ease(.01, .08, q);
    [...names.children].forEach((el, i) => { const d = i - p, o = Math.max(0, 1 - Math.abs(d) * 1.7) * gone; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (o > .01) { el.style.transform = `translate3d(0,${(d * 46 - (1 - gone) * 12).toFixed(2)}vh,0)`; el.style.opacity = o.toFixed(3); } });
    const o = Math.max(0, 1 - Math.abs(p - Math.round(p)) * 2.1) * gone; buy.style.opacity = o.toFixed(3); buy.style.visibility = o > .01 ? 'visible' : 'hidden';
    $('#hero').classList.toggle('pouring', q > .05); paintPour(q);
    if (q > .09 && !popped) { popped = true; boom(); } else if (q < .03) popped = false;
  }
  if (q <= 0) { const i = Math.round(raw); if (i !== cur && Math.abs(shift) < .5) pickFlavour(i); }
  scenes();
}

/* ---------- 倒飲料時的文字：跟著杯子的高度出現 ---------- */
const WIN = [[.38, .51], [.53, .65], [.67, .8], [.86, 9]];
function renderPour() {
  const f = FLAVOURS[cur], t = T(), n = nutrition(f);
  $('#pour').innerHTML = `<div class="sips">${f.notes[state.lang].map(x => `<p>${x}</p>`).join('')}<div><b class="big">${n.kcal[0]}<small>${t.kcalU}</small></b><span>${t.canM}${f.caffeine ? `<br>${t.caffM(f.caffeine)}` : ''}</span><button class="ghost" data-act="label">${t.fullLabel}</button></div></div>
    <b class="m-juice">${t.juiceM(f.juice)}</b><p class="m-sugar"><b>${t.sugarM(f.sugar)}</b><span>${t.cubesM(Math.round(f.sugar / 4 * 10) / 10)}</span></p>`;
  placeMarks(); paintPour(pourPos());
}
function placeMarks() {
  const g = stage3d?.glass(), el = $('#pour'); if (!g || !el) return;
  const y = g.y(g.floor + (g.full - g.floor) * FLAVOURS[cur].juice / 100) + g.r * .1;
  for (const [k, v] of [['x', g.x], ['r', g.r], ['juice', y], ['sugar', g.sugar], ['cube', g.y(1.12)]]) el.style.setProperty('--' + k, v.toFixed(1) + 'px');
}
function paintPour(q) {
  const show = (el, o, y) => { if (!el) return; el.style.opacity = o.toFixed(3); el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; };
  $$('.sips>*').forEach((el, i) => { const [a, b] = WIN[i], o = ease(a, a + .035, q) * (1 - ease(b - .02, b + .015, q)); show(el, o, (1 - ease(a, a + .05, q)) * 46 - ease(b - .02, b + .03, q) * 46); });
  show($('.m-juice'), ease(.86, .91, q), 0); show($('.m-sugar'), ease(.91, .96, q), (1 - ease(.91, .97, q)) * 20);
}

/* ---------- 下面幾區：動畫由捲動位置決定 ---------- */
let mapT = -1, shotT = -1;
const prog = (el, lead) => { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight ? null : calm.matches ? 1 : clamp((innerHeight * lead - r.top) / (innerHeight * lead + r.height - innerHeight)); };
function scenes() {
  const m = prog($('#map'), .75), s = prog($('#shot'), .8), f = prog($('#foot'), 1);
  if (m !== null && m !== mapT) { mapT = m; paintMap(); }
  if (s !== null && s !== shotT) { shotT = s; paintShot(); }
  if (f !== null) $('.mark')?.style.setProperty('--fill', (calm.matches ? 1 : clamp((innerHeight - $('.mark').getBoundingClientRect().top) / (innerHeight * .62))).toFixed(3));
}
const SPOT = FLAVOURS.map(f => [(f.sugar - 9) / 6, (5 - f.taste[1]) / 4]); // 左右是糖量，上下是酸度
function paintMap() {
  const spread = ease(.08, .62, mapT), box = $('#field'); if (!box) return; const w = box.clientWidth, h = box.clientHeight;
  $$('.dot').forEach((el, i) => { const k = ease(i * .06, .66 + i * .085, spread), [x, y] = SPOT[i], sx = .5 + (i - 2) * .075; el.style.transform = `translate3d(${((sx + (x - sx) * k) * w).toFixed(1)}px,${((.5 + (y - .5) * k - Math.sin(k * Math.PI) * .12) * h).toFixed(1)}px,0) rotate(${((i - 2) * 9 * (1 - k) + Math.sin(k * Math.PI) * 24 * (i % 2 ? 1 : -1)).toFixed(1)}deg)`; });
  $('#map').style.setProperty('--k', spread.toFixed(3)); $('#map-pin').classList.toggle('done', spread > .9);
}
function paintShot() {
  const k = ease(0, .72, shotT), el = $('#shot-pin'); el.style.setProperty('--k', k.toFixed(4)); el.style.setProperty('--z', (1.22 - .22 * ease(0, 1, shotT)).toFixed(4));
}

// 停下來的時候滑到最近的口味。滾輪和觸控板用這個，手機交給瀏覽器的 scroll-snap。
let anim = 0, idle = 0, lastY = scrollY, dir = 1;
const stopAnim = () => { cancelAnimationFrame(anim); anim = 0; };
function scrollToY(y, ms = 340) {
  stopAnim(); clearTimeout(idle);
  if (calm.matches) return scrollTo(0, y);
  if (touch.matches) return scrollTo({ top: y, behavior: 'smooth' });
  const from = scrollY, t0 = performance.now(), out = t => 1 - (1 - t) ** 3;
  const go = now => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, from + (y - from) * out(t)); anim = t < 1 ? requestAnimationFrame(go) : 0; };
  anim = requestAnimationFrame(go);
}
function settle() {
  const r = rawPos(); if (touch.matches || anim || drawer.open || r <= 0 || r >= LAST || Math.abs(r - Math.round(r)) < .004) return;
  const to = dir > 0 ? Math.ceil(r - .1) : Math.floor(r + .1); scrollToY(trackTop + to * step, 300);
}
addEventListener('scroll', () => {
  const y = scrollY; if (y !== lastY && !anim) dir = y > lastY ? 1 : -1; lastY = y;
  onScroll(); clearTimeout(idle); if (!anim) idle = setTimeout(settle, 80);
}, { passive: true });
addEventListener('wheel', stopAnim, { passive: true }); addEventListener('touchstart', stopAnim, { passive: true }); addEventListener('pointerdown', stopAnim, { passive: true });
addEventListener('resize', () => { const keep = rawPos() < LAST + .5 ? Math.round(Math.max(0, Math.min(LAST, rawPos()))) : -1; measure(); if (keep >= 0 && !touch.matches) scrollTo(0, trackTop + keep * step); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stage3d?.active(false); else onScroll(); });
const goTo = i => { i = Math.max(0, Math.min(LAST, i)); if (pourPos() > 0) { if (i !== cur) pickFlavour(i, true); return onScroll(); } scrollToY(trackTop + i * step, 320 + 90 * Math.abs(i - rawPos())); };

/* ================= 畫面 ================= */
function say(text) { const el = $(drawer.open ? '#d-live' : '#live'); el.textContent = ''; requestAnimationFrame(() => el.textContent = text); }
function syncCount() {
  $('#count').textContent = count();
  $('.crate-btn').setAttribute('aria-label', `${T().myBox}, ${T().cans(count())}`);
  renderOrder();
}
function renderOrder() {
  const t = T(), room = 18 - count(), had = document.activeElement?.closest?.('#order') && document.activeElement.dataset.act;
  qty = Math.max(1, Math.min(qty, room));
  $('#order').innerHTML = room > 0 ? `<div class="qty"><button data-act="less" aria-label="${t.less}" ${qty < 2 ? 'disabled' : ''}>−</button><output>${qty}</output><button data-act="more" aria-label="${t.more}" ${qty >= room ? 'disabled' : ''}>+</button></div>
    <button class="solid" data-act="add">${t.add(money(FLAVOURS[cur].price * qty))}</button>` : `<button class="solid" data-act="box">${t.full}</button>`;
  if (had) ($(`#order [data-act=${had}]:not(:disabled)`) || $('#order .solid')).focus({ preventScroll: true });
}
let lowerTimer = 0;
function paintFlavour(now = false) {
  const f = FLAVOURS[cur], t = T();
  for (const k of ['bg', 'ink', 'can', 'wave']) root.style.setProperty('--' + k, f[k]);
  $('meta[name=theme-color]').content = f.bg;
  $('#text').textContent = f.text[state.lang]; $('#still').src = `img/can-${cur}.webp`;
  $('#can').setAttribute('aria-label', t.open(nameOf(f)));
  $$('.pick,.chip,.dot').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === cur));
  renderOrder(); clearTimeout(lowerTimer); // 下方的資訊等滑動停了再畫，才不會卡
  if (now) renderByFlavour(); else lowerTimer = setTimeout(renderByFlavour, 180);
}
function pickFlavour(i, now = false) { cur = i; qty = 1; paintFlavour(now); onScroll(); say(`${nameOf(FLAVOURS[i])}, ${money(FLAVOURS[i].price)}`); }

function renderByFlavour() {
  const f = FLAVOURS[cur], t = T(), L = state.lang, en = L === 'en' ? 2 : 0;
  renderPour();
  const say = $('#map-say'); if (!say) return;
  say.innerHTML = `<b>${nameOf(f)}</b><span>${t.whoLine(t.who[cur])} ${t.pairLine(f.pair[L])}</span><button class="solid" data-act="add">${t.add(money(f.price))}</button>`;
  $('#burst').innerHTML = [0, 1, 2].map(k => pic(f.scene[[0, 1, f.scene.findIndex(s => s[3] > 1)][k]][0])).join('');
  const dot = $$('.dot')[cur]; dot.append($('#burst'));
  if (!calm.matches) { say.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    [...$('#burst').children].forEach((im, k) => im.animate([{ scale: 0, rotate: '-90deg', translate: '0 0' }, { scale: 1, rotate: '0deg' }], { duration: 420, delay: k * 50, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' })); }
  const frames = $('#frames'), old = frames.lastElementChild;
  if (old?.dataset.v !== String(cur)) {
    const d = document.createElement('picture'); d.dataset.v = cur; d.innerHTML = `<source media="(max-aspect-ratio:1/1)" srcset="img/shot-${cur}-m.webp"><img src="img/shot-${cur}.webp" alt="${nameOf(f)}" draggable="false">`; frames.append(d);
    const im = $('img', d), wipe = () => { if (!old || calm.matches) { old?.remove(); return; } d.animate([{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(100% at 50% 60%)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { while (frames.children.length > 1 && frames.firstElementChild !== d) frames.firstElementChild.remove(); }; };
    im.decode().then(wipe, wipe);
  }
  $('#farms').innerHTML = f.farms.map(x => `<p><b>${x[en]}</b><span>${x[en + 1]}</span></p>`).join('');
}
/* 箱子預覽：先放已經選的，剩下的用五種口味補滿 */
let packSize = state.slots.length, rolled = 0;
function previewSlots(s) {
  const next = state.slots.filter(v => v !== null).slice(0, s), n = FLAVOURS.map((_, i) => next.filter(v => v === i).length);
  while (next.length < s) { const k = n.indexOf(Math.min(...n)); next.push(k); n[k]++; } return next;
}
function renderPlans(drop = false) {
  const t = T(), s = packSize, slots = previewSlots(s), full = slots.reduce((x, v) => x + FLAVOURS[v].price, 0), now = Math.round(full * rate(s));
  $('#plans').innerHTML = `<div class="deal"><h2>${t.plansH}</h2>
    <div class="seg" role="group" aria-label="${t.size}">${SIZES.map(x => `<button data-act="psize" data-v="${x}" aria-pressed="${x === s}">${t.cans(x)}</button>`).join('')}</div>
    <p class="price"><span id="roll">${money(now)}</span>${now < full ? `<s>${money(full)}</s>` : ''}</p>
    <p class="tags">${t.perCan((now / s).toFixed(1).replace('.0', ''))}<span>${s >= FREE_FROM ? t.shipTag[1] : state.ordered ? `${t.ship} ${money(SHIPPING)}` : t.shipTag[0]}</span></p>
    <div class="seg thin" role="group" aria-label="${t.how}">${Object.entries(t.plans).map(([k, v]) => `<button data-act="plan" data-v="${k}" aria-pressed="${k === state.plan}">${v}</button>`).join('')}</div>
    <button class="solid" data-act="pack" data-v="${s}">${t.packIt}</button></div>
    <div class="table" aria-hidden="true"><div class="crate c${s}">${slots.map(v => `<span class="slot">${lidPic(FLAVOURS[v])}</span>`).join('')}</div></div>`;
  if (drop) dropCans(); rollPrice(now);
}
function dropCans() { // 罐子一個一個掉進箱子
  if (calm.matches) return; const box = $('#plans .crate');
  $$('.slot', box).forEach((el, i, all) => { const d = i * Math.min(70, 640 / all.length); $('img', el).animate([{ transform: `translate(${(i % 3 - 1) * 60}px,-46vh) scale(1.9) rotate(${i % 2 ? 200 : -200}deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'scale(.94)', offset: .72 }, { transform: 'scale(1.05)', offset: .86 }, { transform: 'none' }], { duration: 560, delay: d, easing: 'cubic-bezier(.45,0,.8,.6)', fill: 'backwards' }); });
  box.animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(.4deg)' }, { transform: 'none' }], { duration: 160, delay: 380, iterations: 5 });
}
function rollPrice(to) {
  const from = rolled, el = $('#roll'), t0 = performance.now(); rolled = to; if (!from || from === to || calm.matches) return;
  const go = now => { const k = Math.min(1, (now - t0) / 420); if (!el.isConnected) return; el.textContent = money(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(go); }; go(t0);
}
const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { seen.disconnect(); renderPlans(true); } }), { threshold: .35 });
function renderStatic() {
  const t = T();
  names.innerHTML = FLAVOURS.map(f => `<h2 class="name">${zh() ? f.zh : f.en.map(w => `<span>${w}</span>`).join(' ')}</h2>`).join('');
  $('#shelf').setAttribute('aria-label', t.shelf);
  $('#shelf').innerHTML = FLAVOURS.map((f, i) => `<button class="pick" data-act="go" data-v="${i}" aria-label="${nameOf(f)}, ${money(f.price)}">${canPic(f)}<span class="tag"><span>${nameOf(f)}</span><b>${f.price}</b></span></button>`).join('');
  $('#map-pin').innerHTML = `<h2>${t.mapH}</h2><div class="field-wrap"><b class="ax n">${t.axis[0]}</b><b class="ax s">${t.axis[1]}</b><b class="ax w">${t.axis[2]}</b><b class="ax e">${t.axis[3]}</b><i class="line v"></i><i class="line h"></i>
    <div id="field">${FLAVOURS.map((f, i) => `<button class="dot" data-act="pick" data-v="${i}" aria-label="${nameOf(f)}">${canPic(f)}</button>`).join('')}</div></div><div id="map-say" aria-live="polite"></div><div id="burst" hidden></div>`;
  $('#burst').hidden = false;
  $('#shot-pin').innerHTML = `<div id="frames"></div><div id="farms"></div><nav class="chips" aria-label="${t.shelf}">${FLAVOURS.map((f, i) => `<button class="chip" data-act="pick" data-v="${i}" aria-label="${nameOf(f)}">${canPic(f)}</button>`).join('')}</nav>`;
  $('#launch').innerHTML = `<h2>${presale() ? t.launchH : t.live}</h2><div class="clock" id="clock" role="timer">${t.units.map(u => `<div><b></b>${u}</div>`).join('')}</div><p>${t.launchP}</p>
    <form id="mail" novalidate><label for="email" class="sr-in">${t.email}</label><input id="email" type="email" autocomplete="email" placeholder="name@mail.com" aria-describedby="mail-msg"><button class="solid">${t.notify}</button></form><p id="mail-msg" role="status"></p>`;
  renderMail(); tick(); renderPlans();
  $('#foot').innerHTML = `<b class="mark" aria-hidden="true">BOHI</b><p>${t.fiction}</p><nav>${[['label', t.labelH], ['faq', t.faqH], ['credits', t.credits], ['home', t.top]].map(([k, v]) => `<button class="link" data-act="${k}">${v}</button>`).join('')}</nav>`;
  mapT = shotT = -1;
}
function renderMail(msg) {
  const el = $('#mail-msg'); if (!el) return;
  $('#mail').hidden = !!state.email; el.innerHTML = '';
  if (state.email) { el.textContent = T().notifyOk + ' '; const b = document.createElement('button'); b.className = 'link'; b.dataset.act = 'forget'; b.textContent = T().forget; el.append(b); } else el.textContent = msg || '';
}
function tick() {
  const s = Math.max(0, Math.floor((new Date(LAUNCH) - Date.now()) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  $$('#clock b').forEach((b, i) => {
    const x = String(v[i]).padStart(i ? 2 : 1, '0'); if (b.dataset.x === x) return; const old = b.dataset.x || ''; b.dataset.x = x;
    b.innerHTML = [...x].map(c => `<i>${c}</i>`).join('');
    if (old && !calm.matches) [...b.children].forEach((el, k) => { if (old[k] !== x[k]) el.animate([{ transform: 'translateY(38%) scale(.8)', opacity: 0 }, { transform: 'translateY(-6%)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); });
  });
}
setInterval(tick, 1000);
document.addEventListener('submit', e => {
  if (e.target.id !== 'mail') return; e.preventDefault();
  const v = $('#email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { renderMail(T().notifyBad); $('#email').setAttribute('aria-invalid', 'true'); $('#email').focus(); return; }
  state.email = v; persist(); renderMail();
});

/* ================= 開罐 ================= */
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
function pop() { popSound(); stage3d?.pop(); boom(); }
function boom() {
  if (!calm.matches) $('#bo').animate([{ opacity: 0, transform: 'scale(.2) rotate(-25deg)' }, { opacity: 1, transform: 'scale(1.12)', offset: .2 }, { opacity: 1, transform: 'none', offset: .75 }, { opacity: 0, transform: 'translateY(-20%)' }], { duration: 950, easing: 'ease-out' });
}
// 左右拖曳轉罐子
const can = $('#can'); let drag = null;
can.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, moved: false }; stage3d?.dragStart(e.clientX); });
addEventListener('pointermove', e => { if (!drag) return; if (Math.abs(e.clientX - drag.x) > 6) drag.moved = true; if (drag.moved) stage3d?.dragMove(e.clientX); });
const endDrag = () => { if (!drag) return; stage3d?.dragEnd(); const d = drag; drag = null; can.dataset.moved = d.moved ? '1' : ''; };
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
can.addEventListener('click', e => { if (can.dataset.moved) { e.stopPropagation(); can.dataset.moved = ''; } });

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
  el.className = 'fly'; el.innerHTML = canPic(FLAVOURS[cur]); document.body.append(el);
  const x0 = a.left + a.width * .6, y0 = a.top - 60;
  el.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + b.left) / 2}px,${b.top + 20}px) rotate(160deg) scale(.8)`, offset: .6 }, { transform: `translate(${b.left - 10}px,${b.top - 30}px) rotate(330deg) scale(.25)` }], { duration: 560, easing: 'ease-in-out' }).onfinish = () => el.remove();
  badge.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 320, delay: 480 });
}
function add() {
  const n = qty, size = state.slots.length, fresh = addCans(cur, n);
  if (!fresh) return openView('box');
  qty = 1; renderOrder();
  const msg = T().added(n, nameOf(FLAVOURS[cur])) + (state.slots.length > size ? (zh() ? '，' : '. ') + T().grew(state.slots.length) : '');
  flyCan(); toast(msg); say(msg);
}

/* ================= 側邊面板 ================= */
const crate = (editable, fresh = []) => {
  const t = T(), s = state.slots;
  return `<div class="crate c${s.length}">${s.map((v, i) => {
    const cls = `slot${v === null ? ' empty' : ''}${fresh.includes(i) ? ' new' : ''}`, style = `style="animation-delay:${Math.max(0, fresh.indexOf(i)) * 35}ms"`;
    const inner = v === null ? (editable ? '+' : '') : lidPic(FLAVOURS[v]);
    return editable ? `<button class="${cls}" ${style} data-act="slot" data-v="${i}" aria-label="${v === null ? t.slotEmpty(i + 1, nameOf(FLAVOURS[cur])) : t.slotFull(i + 1, nameOf(FLAVOURS[v]))}">${inner}</button>` : `<span class="${cls}">${inner}</span>`;
  }).join('')}</div>`;
};
const bills = () => {
  const t = T(), off = listPrice() - subtotal(), line = (a, b, c = '') => `<div class="bill ${c}"><span>${a}</span><span>${b}</span></div>`;
  return FLAVOURS.map((f, i) => amount(i) ? line(`${nameOf(f)} × ${amount(i)}`, money(f.price * amount(i))) : '').join('') + (off ? line(t.off, '−' + money(off)) : '') +
    line(t.ship, shipping() ? money(shipping()) : state.ordered ? t.free : t.first) + line(t.total, money(subtotal() + shipping()), 'total');
};
const COVER_ART = [['lemon', 'ice', 'yuzu'], ['peach1', 'grapes', 'peach2'], ['lychee1', 'petal2', 'petal3']], COVER_BG = [['#6ccbe8', '#06324a'], ['#ffdb2e', '#4a1030'], ['#ffb08a', '#5a1a0c']];
const cardArt = () => `<button class="card${flipped ? ' back' : ''}" data-act="flip" aria-label="${flipped ? T().flipOut : T().flipIn}"><span>
  <span class="face cover" style="background:${COVER_BG[state.cover][0]};color:${COVER_BG[state.cover][1]}">${COVER_ART[state.cover].map(n => pic(n)).join('')}<b style="white-space:pre-line">${T().covers[state.cover]}</b></span>
  <span class="face in"></span></span></button>`;
const sum = (label, n) => `<div class="sum">${label}<b>${money(n)}</b></div>`;
const btn = (act, label) => `<button class="solid" data-act="${act}">${label}</button>`;
const planSeg = t => `<div class="seg" role="group" aria-label="${t.how}">${Object.entries(t.plans).map(([k, v]) => `<button data-act="plan" data-v="${k}" aria-pressed="${k === state.plan}">${v}</button>`).join('')}</div>`;

const VIEWS = {
  box: (t, fresh) => {
    const n = count(), size = state.slots.length;
    return { title: t.myBox, body: `<h3>${t.size}</h3><div class="seg" role="group" aria-label="${t.size}">${SIZES.map(s => `<button data-act="size" data-v="${s}" aria-pressed="${s === size}">${t.cans(s)}<small>${t.offTag[s]}</small></button>`).join('')}</div>
      ${crate(true, fresh)}
      <div class="bar"><b>${t.packed(n, size)}</b><span class="links">${history.length ? `<button class="link" data-act="undo">${t.undo}</button>` : ''}${isFull() ? `<button class="link" data-act="mix">${t.remix}</button>` : ''}${n ? `<button class="link" data-act="empty">${t.empty}</button>` : ''}</span></div>
      <p class="small" id="hint">${t.hint}</p>
      <div style="margin-top:12px">${FLAVOURS.map((f, i) => `<div class="row">${canPic(f)}<div><b>${nameOf(f)}</b><br><span class="small">${money(f.price)} ${t.each}</span></div>
        <div class="qty" role="group" aria-label="${nameOf(f)}"><button data-act="minus" data-v="${i}" aria-label="${t.less}" ${amount(i) ? '' : 'disabled'}>−</button><output>${amount(i)}</output><button data-act="plus" data-v="${i}" aria-label="${t.more}" ${n >= 18 ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>`,
      foot: sum(t.subtotal, subtotal()) + (isFull() ? btn('delivery', t.toDelivery) : btn('mix', t.mix(size - n))) };
  },
  delivery: t => {
    const d = chosenDay();
    return { title: t.delivery, body: `<h3>${t.how}</h3>${planSeg(t)}<h3>${t.day}</h3><div class="seg" role="group" aria-label="${t.day}">${days().map(x => `<button data-act="day" data-v="${x.key}" aria-pressed="${x.key === d.key}">${x.week}<small>${x.date}</small></button>`).join('')}</div>
      <h3>${t.time}</h3><div class="seg" role="group" aria-label="${t.time}">${['am', 'pm'].map(k => `<button data-act="time" data-v="${k}" aria-pressed="${state.time === k}">${t[k]}<small>${t[k + 'T']}</small></button>`).join('')}</div><p class="note">${t.shipNote(presale())}</p>`,
      foot: isFull() ? sum(t.total, subtotal() + shipping()) + btn('card', t.toCard) : btn('box', t.toBox) };
  },
  card: t => ({ title: t.card, body: `<h3>${t.cover}</h3><div class="seg" role="group" aria-label="${t.cover}">${t.covers.map((c, i) => `<button data-act="cover" data-v="${i}" aria-pressed="${i === state.cover}">${c.replace('\n', zh() ? '' : ' ')}</button>`).join('')}</div>
      ${cardArt()}<div style="text-align:center"><button class="link" data-act="flip" id="flip-txt">${flipped ? t.flipOut : t.flipIn}</button></div>
      <h3 class="bar"><label for="note">${t.message}</label><span class="small" id="note-n">${state.note.length} / ${NOTE_MAX}</span></h3><textarea id="note" maxlength="${NOTE_MAX}" placeholder="${t.ph}"></textarea>`, foot: btn('review', t.toReview) }),
  review: t => ({ title: t.review, body: `<div class="bar"><h3>${t.cans(state.slots.length)}</h3><button class="link" data-act="edit" data-v="box">${t.edit}</button></div>${crate(false)}${bills()}
      <div class="bar" style="margin-top:20px"><h3 style="margin:0">${t.delivery}</h3><button class="link" data-act="edit" data-v="delivery">${t.edit}</button></div><p>${chosenDay().date} ${chosenDay().week}${zh() ? '，' : ', '}${t[state.time]} ${t[state.time + 'T']}</p><p>${t.plans[state.plan]}</p>
      <div class="bar" style="margin-top:20px"><h3 style="margin:0">${t.card}</h3><button class="link" data-act="edit" data-v="card">${t.edit}</button></div><p><b>${t.covers[state.cover].replace('\n', zh() ? '' : ' ')}</b></p><p class="say" style="white-space:pre-wrap;overflow-wrap:anywhere"></p><p class="note">${t.demo}</p>`,
    foot: isFull() ? sum(t.total, subtotal() + shipping()) + btn('done', t.finish) : btn('box', t.toBox) }),
  label: t => { const f = FLAVOURS[cur], n = nutrition(f); return { title: nameOf(f), body: `<table class="nut"><caption>${t.nutH}</caption><thead><tr><td colspan="3">${t.serving}<br>${t.servings}</td></tr><tr><td></td><th scope="col">${t.per}</th><th scope="col">${t.per100}</th></tr></thead>
    <tbody>${Object.entries(t.nut).map(([k, [name, u]]) => `<tr class="${['sat', 'trans', 'sugar'].includes(k) ? 'sub' : ''}"><th scope="row">${name}</th>${n[k].map(v => `<td>${v} ${u}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <dl class="spec">${t.spec(f).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`, foot: btn('close', t.close) }; },
  faq: t => ({ title: t.faqH, body: t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''), foot: btn('close', t.close) }),
  credits: t => ({ title: t.credits, body: `<p>${t.creditsP}</p><ul class="credits">${CREDITS.map(c => `<li>${c.join(', ')}</li>`).join('')}</ul>`, foot: btn('close', t.close) }),
  done: t => ({ title: t.doneTitle, body: `<p>${t.doneText}</p>${crate(false)}${bills()}`, foot: `<button class="ghost" data-act="again">${t.again}</button>${btn('close', t.done)}` })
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
  if (views.at(-1) === 'done') { state.ordered = true; persist(); }
  drawer.close(); views = []; renderPlans();
  (opener?.isConnected && opener !== document.body ? opener : $('.crate-btn')).focus({ preventScroll: true });
}
function back() { views.pop(); views.length ? paint([], true) : closeDrawer(); }
function changed(fresh) { paint(fresh); say(T().packed(count(), state.slots.length)); }

function flip(to = !flipped) {
  flipped = to; $('.card').classList.toggle('back', to);
  $('#flip-txt').textContent = to ? T().flipOut : T().flipIn; $('.card').setAttribute('aria-label', $('#flip-txt').textContent);
}
function applyLang() {
  const t = T();
  root.lang = zh() ? 'zh-Hant' : 'en'; document.title = t.title;
  $$('[data-t]').forEach(el => el.textContent = t[el.dataset.t]);
  $('#lang').textContent = t.langBtn; $('#lang').setAttribute('aria-label', t.langLabel);
  renderStatic(); syncCount(); paintFlavour(true); measure();
}
function setLang(lang) { // 兩種語言的頁面長度不同，換完要停在同一區
  const at = $$('#more>section').findLast(s => s.getBoundingClientRect().top < innerHeight * .5), y = at?.getBoundingClientRect().top;
  state.lang = lang; persist(); applyLang();
  if (at) scrollTo(0, scrollY + at.getBoundingClientRect().top - y);
}
function jump(id) { // 直接跳過去，不會把中間的口味全部捲一遍
  const el = $('#' + id), keep = cur, long = id === 'map' && !calm.matches ? innerHeight * .75 : -8 + $('#top').offsetHeight; // 口味地圖直接跳到罐子散開之後
  stopAnim(); clearTimeout(idle); scrollTo({ top: el.getBoundingClientRect().top + scrollY + (id === 'map' ? long : -long), behavior: 'instant' });
  if (cur !== keep) pickFlavour(keep, true);
}

const ACTS = {
  home: () => { stopAnim(); scrollTo({ top: 0, behavior: 'instant' }); }, lang: () => setLang(zh() ? 'en' : 'zh'), go: v => goTo(+v), pop, add, jump,
  pick: v => pickFlavour(+v, true),
  less: () => { qty--; renderOrder(); }, more: () => { qty++; renderOrder(); },
  label: () => openView('label'), faq: () => openView('faq'), credits: () => openView('credits'), psize: v => { packSize = +v; renderPlans(true); $(`#plans [data-act=psize][data-v="${v}"]`).focus({ preventScroll: true }); },
  box: () => openView('box'), delivery: () => openView('delivery'), card: () => openView('card'), review: () => openView('review'), done: () => openView('done'),
  pack: v => { const s = +v; if (!resizeCrate(s)) { openView('box'); refuse(s); return; } mix0(); openView('box'); },
  plan: v => { state.plan = v; persist(); renderPlans(); if (drawer.open) paint(); else $(`#plans [data-act=plan][data-v=${v}]`).focus({ preventScroll: true }); },
  forget: () => { state.email = ''; persist(); renderMail(T().forgot); $('#email').focus(); },
  edit: v => openView(v), back, close: closeDrawer,
  undo: () => {
    if (!history.length) return;
    state.slots = history.pop(); persist(); syncCount();
    if (drawer.open) changed([]); else { $('#toast').hidden = true; $('.crate-btn').focus(); say(T().undone); }
  },
  size: v => { if (+v === state.slots.length) return; if (resizeCrate(+v)) changed([]); else refuse(+v); },
  slot: v => { const next = [...state.slots]; next[v] = next[v] === null ? cur : null; changed(setSlots(next)); },
  plus: v => changed(addCans(+v, 1) || []),
  minus: v => { const next = [...state.slots]; next[next.lastIndexOf(+v)] = null; changed(setSlots(next)); },
  mix: () => changed(mix()), empty: () => changed(setSlots(state.slots.map(() => null))),
  day: v => { state.day = v; persist(); paint(); }, time: v => { state.time = v; persist(); paint(); },
  cover: v => { state.cover = +v; flipped = false; persist(); paint(); }, flip: () => flip(),
  again: () => { state.slots = Array(6).fill(null); history = []; state.note = ''; state.ordered = true; persist(); syncCount(); views = []; openView('box'); }
};
function refuse(s) { $('#hint').textContent = T().resizeNo(s); $('#hint').classList.add('warn'); say(T().resizeNo(s)); }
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
  if (drawer.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,.scroll') || pourPos() >= 1) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur + (e.key === 'ArrowRight' ? 1 : -1)); }
});

/* ================= 開始 ================= */
window.history.scrollRestoration = 'manual';
applyLang(); seen.observe($('#plans'));
addEventListener('load', measure); document.fonts.ready.then(measure);

(async () => { // 3D 在背景載入；失敗就維持靜態圖
  try {
    const need = [...new Set(FLAVOURS.flatMap(f => [...f.print.map(p => p[0]), ...f.scene.map(s => s[0])]))], images = {};
    const load = n => new Promise(ok => { const im = new Image(); im.onload = () => { images[n] = im; ok(); }; im.onerror = ok; im.src = `img/${n.replace('~', '-b')}.webp`; });
    const zhText = FLAVOURS.map(f => f.zh).join('') + '啵嗨營養標示每份毫升熱量大卡蛋白質脂肪碳水化合物糖鈉克咖啡因果汁';
    const [mod] = await Promise.all([import('./can3d.js'), ...need.map(load), document.fonts.load('40px "Bagel Fat One"', 'BOHI'), document.fonts.load('900 40px "Chiron GoRound TC"', zhText), document.fonts.load('700 40px "Chiron GoRound TC"', zhText)]);
    const st = mod.createStage({ canvas: $('#gl'), flavours: FLAVOURS, images, anchor: $('#stage'), calm: () => calm.matches });
    await st.warm(); stage3d = st; measure(); frame();
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('live')));
  } catch (err) { stage3d = null; root.classList.add('flat'); measure(); console.warn('3D 無法使用，改用靜態圖', err); }
})();
