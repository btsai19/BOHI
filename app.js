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
let trackTop = 0, step = 400, pos = -1, raf = 0;
function measure() {
  trackTop = track.offsetTop; step = Math.max(1, (track.offsetHeight - $('#hero').offsetHeight) / LAST);
  stage3d?.resize(); onScroll();
}
const rawPos = () => (scrollY - trackTop) / step;
function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
function frame() {
  raf = 0;
  const raw = rawPos(), p = Math.max(0, Math.min(LAST, raw)), inHero = raw <= LAST + .5;
  $('#top').classList.toggle('solid-bg', scrollY > trackTop + step * LAST + innerHeight - 90);
  stage3d?.active(scrollY < trackTop + step * LAST + innerHeight && !document.hidden);
  if (!inHero) return;
  if (p !== pos) {
    pos = p; stage3d?.set(p);
    [...names.children].forEach((el, i) => { const d = i - p, on = Math.abs(d) < .95; el.style.visibility = on ? 'visible' : 'hidden'; if (on) { el.style.transform = `translate3d(0,${(d * 46).toFixed(2)}vh,0)`; el.style.opacity = Math.max(0, 1 - Math.abs(d) * 1.7).toFixed(3); } });
    buy.style.opacity = Math.max(0, 1 - Math.abs(p - Math.round(p)) * 2.1).toFixed(3);
  }
  const i = Math.round(p); if (i !== cur) pickFlavour(i);
}

// 停下來的時候滑到最近的口味。滾輪和觸控板用這個，手機交給瀏覽器的 scroll-snap。
let anim = 0, idle = 0, lastY = scrollY, dir = 1;
const stopAnim = () => { cancelAnimationFrame(anim); anim = 0; };
function scrollToY(y, ms = 340) {
  stopAnim(); clearTimeout(idle);
  if (calm.matches) return scrollTo(0, y);
  if (touch.matches) return scrollTo({ top: y, behavior: 'smooth' });
  const from = scrollY, t0 = performance.now(), ease = t => 1 - (1 - t) ** 3;
  const go = now => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, from + (y - from) * ease(t)); anim = t < 1 ? requestAnimationFrame(go) : 0; };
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
document.addEventListener('visibilitychange', () => stage3d?.active(!document.hidden && scrollY < trackTop + step * LAST + innerHeight));
const goTo = i => { i = Math.max(0, Math.min(LAST, i)); scrollToY(trackTop + i * step, 320 + 90 * Math.abs(i - rawPos())); };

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
  $$('.pick,.chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === cur));
  renderOrder(); clearTimeout(lowerTimer); // 下方的資訊等滑動停了再畫，才不會卡
  if (now) renderByFlavour(); else lowerTimer = setTimeout(renderByFlavour, 180);
}
function pickFlavour(i, now = false) { cur = i; qty = 1; paintFlavour(now); say(`${nameOf(FLAVOURS[i])}, ${money(FLAVOURS[i].price)}`); }

const dots = (n, label) => `<span class="dots" role="img" aria-label="${label}">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
function renderByFlavour() {
  const f = FLAVOURS[cur], t = T(), L = state.lang, n = nutrition(f);
  $('#taste').innerHTML = `<div class="taste-art">${pic(f.scene[0][0], 'f1')}${canPic(f)}${pic(f.scene[f.scene.findIndex(s => s[3] > 1)][0], 'f2')}</div>
    <div><h2>${t.tasteH}</h2><ol class="phases">${f.notes[L].map((x, i) => `<li><b>${t.phases[i]}</b>${x}</li>`).join('')}</ol>
    <dl class="meters">${t.meters.map((m, i) => `<div><dt>${m}</dt><dd>${dots(f.taste[i], t.outOf(f.taste[i]))}</dd></div>`).join('')}</dl></div>
    <div class="serve"><div><h3>${t.tempH}</h3><p class="temp">${f.temp}</p></div><div><h3>${t.pairH}</h3><p>${f.pair[L]}</p></div>
    <div class="recipe"><h3>${t.recipeH}${zh() ? '：' : ': '}${f.recipe[L][0]}</h3><ol>${f.recipe[L].slice(1).map(x => `<li>${x}</li>`).join('')}</ol></div></div>`;
  $('#label').innerHTML = `<div class="label-can">${pic('back-' + cur, 'can-pic')}</div><div><h2>${t.labelH}</h2><p>${t.labelP}</p>
    <table class="nut"><caption>${t.nutH}</caption><thead><tr><td colspan="3">${t.serving}<br>${t.servings}</td></tr><tr><td></td><th scope="col">${t.per}</th><th scope="col">${t.per100}</th></tr></thead>
    <tbody>${Object.entries(t.nut).map(([k, [name, u]]) => `<tr class="${['sat', 'trans', 'sugar'].includes(k) ? 'sub' : ''}"><th scope="row">${name}</th>${n[k].map(v => `<td>${v} ${u}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <dl class="spec">${t.spec(f).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  $('#source').innerHTML = `<h2>${t.sourceH}</h2><div class="farms n${f.from.length}">${f.from.map(x => `<figure><img src="img/${x.img}.webp" alt="${x[L][0]}" loading="lazy" decoding="async"><figcaption><b>${x[L][0]}</b><span>${x[L][1]}</span><p>${x[L][2]}</p></figcaption></figure>`).join('')}</div>
    <ol class="steps">${t.steps.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('')}</ol>`;
  renderPlans();
}
function renderPlans() {
  const t = T(), f = FLAVOURS[cur];
  $('#plans').innerHTML = `<div class="plans-head"><h2>${t.plansH}</h2><p>${t.plansP(nameOf(f))}</p><div class="seg" role="group" aria-label="${t.how}">${Object.entries(t.plans).map(([k, v]) => `<button data-act="plan" data-v="${k}" aria-pressed="${k === state.plan}">${v}</button>`).join('')}</div><p class="small">${t.repeatNote}</p></div>
    <div class="offers">${SIZES.map(s => { const full = f.price * s, now = Math.round(full * rate(s)); return `<div class="offer"><div class="stack" aria-hidden="true">${Array.from({ length: s / 6 }, () => `<span>${canPic(f).repeat(6)}</span>`).join('')}</div>
      <h3>${t.cans(s)}</h3><p class="price">${money(now)}${now < full ? ` <s>${money(full)}</s>` : ''}</p><p>${t.perCan((now / s).toFixed(1).replace('.0', ''))}</p><p class="tags"><span>${now < full ? t.save(money(full - now)) : t.offTag[6]}</span><span>${s >= FREE_FROM ? t.shipTag[1] : state.ordered ? `${t.ship} ${money(SHIPPING)}` : t.shipTag[0]}</span></p><button class="solid" data-act="pack" data-v="${s}">${t.pack(s)}</button></div>`; }).join('')}</div>`;
}
function renderStatic() {
  const t = T(), L = state.lang, row = (k, fn) => `<tr><th scope="row">${t.rows[k]}</th>${FLAVOURS.map((f, i) => `<td>${fn(f, i)}</td>`).join('')}</tr>`;
  names.innerHTML = FLAVOURS.map(f => `<h2 class="name">${zh() ? f.zh : f.en.map(w => `<span>${w}</span>`).join(' ')}</h2>`).join('');
  $('#shelf').setAttribute('aria-label', t.shelf); $('#pickbar').setAttribute('aria-label', t.shelf);
  $('#shelf').innerHTML = FLAVOURS.map((f, i) => `<button class="pick" data-act="go" data-v="${i}" aria-label="${nameOf(f)}, ${money(f.price)}">${canPic(f)}<span class="tag"><span>${nameOf(f)}</span><b>${f.price}</b></span></button>`).join('');
  $('#pickbar').innerHTML = FLAVOURS.map((f, i) => `<button class="chip" data-act="pick" data-v="${i}" aria-label="${nameOf(f)}">${canPic(f)}<span>${nameOf(f)}</span></button>`).join('');
  $('#compare').innerHTML = `<h2>${t.compareH}</h2><div class="scroll" tabindex="0" role="region" aria-label="${t.compareH}"><table><thead><tr><td></td>${FLAVOURS.map(f => `<th scope="col">${canPic(f)}${nameOf(f)}</th>`).join('')}</tr></thead><tbody>
    ${row('price', f => money(f.price))}${row('kcal', f => `${nutrition(f).kcal[0]} ${t.kcalU}`)}${row('sugar', f => f.sugar + ' g')}${row('juice', f => f.juice + '%')}${row('caffeine', f => f.caffeine + ' mg')}${row('sweet', f => dots(f.taste[0], t.outOf(f.taste[0])))}${row('fizz', f => dots(f.taste[2], t.outOf(f.taste[2])))}${row('who', (f, i) => t.who[i])}</tbody></table></div>`;
  $('#launch').innerHTML = `<h2>${presale() ? t.launchH : t.live}</h2><div class="clock" id="clock" role="timer">${t.units.map(u => `<div><b>0</b>${u}</div>`).join('')}</div><p>${t.launchP}</p>
    <form id="mail" novalidate><label for="email">${t.email}</label><input id="email" type="email" autocomplete="email" placeholder="name@mail.com" aria-describedby="mail-msg"><button class="solid">${t.notify}</button></form><p id="mail-msg" role="status"></p>`;
  renderMail(); tick();
  $('#story').innerHTML = `<div class="tale"><h2>${t.storyH}</h2>${t.storyP.map(p => `<p>${p}</p>`).join('')}</div><div class="alu">${pic('lid-3')}<div><h3>${t.canH}</h3><p>${t.canP}</p></div></div>
    <div class="notes"><h3>${t.reviewH}</h3><p class="small">${t.reviewTag}</p><div>${t.reviews.map(([a, b]) => `<blockquote><p>${b}</p><footer>${a}</footer></blockquote>`).join('')}</div></div>`;
  $('#faq').innerHTML = `<h2>${t.faqH}</h2><div>${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
  $('#foot').innerHTML = `<b class="mark">BOHI</b><p>${t.fiction}</p><details><summary>${t.credits}</summary><p>${t.creditsP}</p><ul>${CREDITS.map(c => `<li>${c.join(', ')}</li>`).join('')}</ul></details><button class="link" data-act="home">${t.top}</button>`;
}
function renderMail(msg) {
  const el = $('#mail-msg'); if (!el) return;
  $('#mail').hidden = !!state.email; el.innerHTML = '';
  if (state.email) { el.textContent = T().notifyOk + ' '; const b = document.createElement('button'); b.className = 'link'; b.dataset.act = 'forget'; b.textContent = T().forget; el.append(b); } else el.textContent = msg || '';
}
function tick() {
  const s = Math.max(0, Math.floor((new Date(LAUNCH) - Date.now()) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  $$('#clock b').forEach((b, i) => { const x = String(v[i]).padStart(i ? 2 : 1, '0'); if (b.textContent !== x) b.textContent = x; });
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
function pop() {
  popSound(); stage3d?.pop();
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
  renderStatic(); syncCount(); paintFlavour(true); pos = -1; measure();
}
function setLang(lang) { // 兩種語言的頁面長度不同，換完要停在同一區
  const at = $$('#more section').findLast(s => s.getBoundingClientRect().top < innerHeight * .5), y = at?.getBoundingClientRect().top;
  state.lang = lang; persist(); applyLang();
  if (at) scrollTo(0, scrollY + at.getBoundingClientRect().top - y);
}
function jump(id) { // 直接跳過去，不會把中間的口味全部捲一遍
  const el = $('#' + id), off = id === 'taste' ? $('#pickbar').offsetHeight + $('#top').offsetHeight - 8 : $('#top').offsetHeight - 8, keep = cur;
  stopAnim(); clearTimeout(idle); scrollTo({ top: el.getBoundingClientRect().top + scrollY - off, behavior: 'instant' });
  if (cur !== keep) pickFlavour(keep, true);
  if (!calm.matches) [...el.children].forEach(c => c.animate([{ opacity: .2, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }));
}

const ACTS = {
  home: () => { stopAnim(); scrollTo({ top: 0, behavior: 'instant' }); }, lang: () => setLang(zh() ? 'en' : 'zh'), go: v => goTo(+v), pop, add, jump,
  pick: v => pickFlavour(+v, true),
  less: () => { qty--; renderOrder(); }, more: () => { qty++; renderOrder(); },
  box: () => openView('box'), delivery: () => openView('delivery'), card: () => openView('card'), review: () => openView('review'), done: () => openView('done'),
  pack: v => { const s = +v; if (!resizeCrate(s)) { openView('box'); refuse(s); return; } openView('box'); },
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
  if (drawer.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,.scroll') || rawPos() > LAST + .5) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur + (e.key === 'ArrowRight' ? 1 : -1)); }
});

/* ================= 開始 ================= */
window.history.scrollRestoration = 'manual';
applyLang();
addEventListener('load', measure); document.fonts.ready.then(measure);

(async () => { // 3D 在背景載入；失敗就維持靜態圖
  try {
    const need = [...new Set(FLAVOURS.flatMap(f => [...f.print.map(p => p[0]), ...f.scene.map(s => s[0])]))], images = {};
    const load = n => new Promise(ok => { const im = new Image(); im.onload = () => { images[n] = im; ok(); }; im.onerror = ok; im.src = `img/${n.replace('~', '-b')}.webp`; });
    const zhText = FLAVOURS.map(f => f.zh).join('') + '啵嗨營養標示每份毫升熱量大卡蛋白質脂肪碳水化合物糖鈉克咖啡因果汁';
    const [mod] = await Promise.all([import('./can3d.js'), ...need.map(load), document.fonts.load('40px "Bagel Fat One"', 'BOHI'), document.fonts.load('900 40px "Chiron GoRound TC"', zhText), document.fonts.load('700 40px "Chiron GoRound TC"', zhText)]);
    const st = mod.createStage({ canvas: $('#gl'), flavours: FLAVOURS, images, anchor: $('#stage'), calm: () => calm.matches });
    await st.warm(); stage3d = st; pos = -1; measure(); frame();
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('live')));
  } catch (err) { stage3d = null; console.warn('3D 無法使用，改用靜態圖', err); }
})();
