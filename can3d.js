/* 3D 鋁罐與攝影棚。app.js 只用 createStage()，沒有 WebGL 時改顯示 img/ 裡的靜態圖。 */
import * as THREE from 'three';

const TAU = Math.PI * 2, R = 1, LABEL = [-2.12, 2.02]; // 罐身印刷範圍（y）
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- 罐子外型（單位：罐身半徑 = 1，比例照 330 ml 瘦高罐） ---------- */
const v2 = pts => pts.map(([x, y]) => new THREE.Vector2(x, y));
function smooth(pts, n) { return new THREE.SplineCurve(v2(pts)).getPoints(n); }
function bodyGeometry() {
  const pts = [...smooth([[.87, -2.12], [.94, -2.03], [.985, -1.93], [1, -1.8]], 14), ...v2([[1, -1.2], [1, 0], [1, 1]]), ...smooth([[1, 1.52], [.99, 1.66], [.945, 1.82], [.885, 1.95], [.85, 2.02]], 20)];
  const g = new THREE.LatheGeometry(pts, 128), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - LABEL[0]) / (LABEL[1] - LABEL[0]));
  return g;
}
const rimGeometry = () => new THREE.LatheGeometry([...smooth([[.85, 2.02], [.838, 2.06], [.842, 2.09]], 6), ...smooth([[.872, 2.105], [.89, 2.135], [.888, 2.19], [.868, 2.215], [.846, 2.2]], 14), ...smooth([[.835, 2.15], [.825, 2.07], [.8, 2.045], [.775, 2.06], [.765, 2.09]], 14), ...v2([[.75, 2.095], [.3, 2.095], [0, 2.095]])], 96);
const baseGeometry = () => new THREE.LatheGeometry([...smooth([[0, -2.02], [.4, -2.06], [.66, -2.18], [.72, -2.24]], 12), ...smooth([[.75, -2.255], [.78, -2.24], [.82, -2.18], [.87, -2.12]], 10)], 96);

function tabGeometry() {
  const s = new THREE.Shape(); s.absellipse(0, 0, .2, .33, 0, TAU);
  const h = new THREE.Path(); h.absellipse(0, -.13, .115, .12, 0, TAU, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .025, bevelThickness: .018, bevelSegments: 4, curveSegments: 40 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0, -.2); // 轉軸在鉚釘上
  return g;
}
function lineGeometry(rx, rz, w) { // 蓋子上的壓痕
  const s = new THREE.Shape(); s.absellipse(0, 0, rx, rz, 0, TAU);
  const h = new THREE.Path(); h.absellipse(0, 0, rx - w, rz - w, 0, TAU, true); s.holes.push(h);
  const g = new THREE.ShapeGeometry(s, 48); g.rotateX(-Math.PI / 2); return g;
}

/* ---------- 冰過的水珠：畫成高度圖，再轉成法線 ---------- */
function dropMaps(size = 1024) {
  const W = size, H = size, h = new Float32Array(W * H), rand = rng(7);
  const drop = (cx, cy, r, sy, a) => {
    const ry = r * sy, y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = (x - cx) / r, dy = (y - cy) / ry, wob = 1 + .12 * Math.sin(Math.atan2(dy, dx) * 3 + a), d = (dx * dx + dy * dy) * wob;
      if (d < 1) { const k = y * W + ((x % W) + W) % W, z = r * .62 * Math.sqrt(1 - d); if (z > h[k]) h[k] = z; }
    }
  };
  for (let i = 0; i < 5200; i++) drop(rand() * W, rand() * H, 1 + rand() ** 3 * 2.6, 1.1, rand() * 6);
  for (let i = 0; i < 420; i++) drop(rand() * W, rand() * H, 3 + rand() ** 2 * 5, 1.2 + rand() * .3, rand() * 6);
  for (let i = 0; i < 64; i++) { // 流下來的大水珠，後面拖一串小的
    const x = rand() * W, y = rand() * H, r = 6 + rand() * 6; drop(x, y, r, 1.4, rand() * 6);
    if (i % 3 === 0) for (let k = 1; k < 9; k++) drop(x + (rand() - .5) * 3, y - r * 1.6 - k * 9, 1 + rand() * 2.4, 1.5, 0);
  }
  const n = new Uint8Array(W * H * 4), m = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, dx = h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W], dy = h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x];
    const l = 1 / Math.hypot(dx, dy, 1.5), o = ((H - 1 - y) * W + x) * 4;
    n[o] = 127.5 - dx * l * 127.5; n[o + 1] = 127.5 + dy * l * 127.5; n[o + 2] = 1.5 * l * 127.5 + 127.5; n[o + 3] = 255;
    m[o] = m[o + 1] = m[o + 2] = h[k] > 0 ? 70 : 255; m[o + 3] = 255;
  }
  const tex = d => { const t = new THREE.DataTexture(d, W, H); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
  return { normal: tex(n), rough: tex(m) };
}

/* ---------- 罐身印刷 ---------- */
const LATIN = '"Bagel Fat One","Arial Rounded MT Bold",sans-serif', CJK = '"Chiron GoRound TC","PingFang TC","Microsoft JhengHei",sans-serif';
export function drawLabel(f, imgs, W = 2048) {
  const H = Math.round(W * .66), c = document.createElement('canvas'), k = W / 2048; c.width = W; c.height = H;
  const x = c.getContext('2d'); x.scale(k, k); const w = 2048, h = H / k;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, f.can); g.addColorStop(.62, f.can); g.addColorStop(1, f.deep); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const wave = (y0, a, col, ph) => { x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 + a * Math.sin(i / w * TAU * 4 + ph) + a * .4 * Math.sin(i / w * TAU * 6 + ph * 2)); x.lineTo(w, h); x.fillStyle = col; x.fill(); };
  wave(812, 34, f.mid, 1.2); wave(868, 30, f.wave, 0);
  const text = (s, px, py, font, col, o = {}) => { x.font = font; x.fillStyle = col; x.textAlign = o.align || 'center'; x.letterSpacing = o.ls || '0px'; x.fillText(s, px, py, o.max); x.letterSpacing = '0px'; };
  for (const cx of [512, 1536]) { // 兩個正面
    text('BOHI', cx, 430, `212px ${LATIN}`, '#fff');
    text('啵嗨', cx, 190, `900 58px ${CJK}`, f.wave, { ls: '18px' });
    text(f.zh, cx, 556, `900 96px ${CJK}`, '#fff', { ls: '10px' });
    text(f.en.join(' '), cx, 624, `46px ${LATIN}`, f.wave);
    x.save(); x.shadowColor = f.deep + '88'; x.shadowBlur = 26; x.shadowOffsetY = 12;
    for (const [key, dx, y, s, r] of f.print) { const im = imgs[key]; if (!im) continue; const q = s / Math.max(im.width, im.height); x.save(); x.translate(cx + dx, y); x.rotate(r); x.drawImage(im, -im.width * q / 2, -im.height * q / 2, im.width * q, im.height * q); x.restore(); }
    x.restore();
    text('330 ml', cx - 150, 1196, `700 40px ${CJK}`, f.ink); text(`果汁 ${f.juice}%`, cx + 150, 1196, `700 40px ${CJK}`, f.ink);
  }
  for (const cx of [0, 1024, 2048]) { // 背面標示
    x.fillStyle = '#ffffffec'; x.beginPath(); x.roundRect(cx - 170, 250, 340, 560, 14); x.fill();
    text('營養標示', cx, 304, `900 38px ${CJK}`, '#111');
    f.table.forEach(([a, b], i) => { const y = 352 + i * 37; x.fillStyle = '#111'; x.fillRect(cx - 150, y - 29, 300, 1.5); text(a, cx - 148, y, `700 23px ${CJK}`, '#111', { align: 'left' }); text(b, cx + 148, y, `700 23px ${CJK}`, '#111', { align: 'right' }); });
    const r = rng(f.zh.charCodeAt(0)); x.fillStyle = '#111'; for (let i = -120; i < 120;) { const b = 2 + Math.floor(r() * 4) * 2; x.fillRect(cx + i, 700, b, 78); i += b + 2 + Math.floor(r() * 3) * 2; }
  }
  c.dataset.tint = f.mid; return c;
}

/* ---------- 攝影棚燈光（拿來當反射） ---------- */
export function studio(renderer) {
  const s = new THREE.Scene(), box = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=smoothstep(-.7,.9,p.y);gl_FragColor=vec4(mix(vec3(.16),vec3(.62),t)*(1.-.35*smoothstep(.0,1.,p.z)),1.);}' })));
  box(4.2, 13, -8, 1.5, 4.5, 9); box(1.6, 12, 8.6, 1, 2.2, 8); box(9, 5, 0, 10, 2, 5); box(1.1, 9, 5, 0, 8.6, 1.7); box(8, 3, 0, -9, 4, 1.1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .015).texture; p.dispose(); return t;
}

/* ---------- 一個罐子 ---------- */
let shared;
function parts() {
  if (shared) return shared;
  const metal = new THREE.MeshPhysicalMaterial({ color: '#d9dde1', metalness: 1, roughness: .24, envMapIntensity: 1.05 });
  return shared = { body: bodyGeometry(), rim: rimGeometry(), base: baseGeometry(), tab: tabGeometry(), ring: lineGeometry(.62, .62, .014), mouth: lineGeometry(.3, .235, .014), metal,
    hole: new THREE.MeshBasicMaterial({ color: '#0d1114' }), groove: new THREE.MeshStandardMaterial({ color: '#7c848b', metalness: 1, roughness: .5 }), drops: dropMaps() };
}
export function makeCan(label, aniso = 8, tint = label.dataset.tint) {
  const q = parts(), g = new THREE.Group(), map = new THREE.CanvasTexture(label);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso; map.wrapS = THREE.RepeatWrapping; map.offset.x = .25; // 正面朝鏡頭
  const print = new THREE.MeshPhysicalMaterial({ map, metalness: .26, roughness: .36, clearcoat: 1, clearcoatRoughness: .07, clearcoatNormalMap: q.drops.normal, clearcoatNormalScale: new THREE.Vector2(.85, .85), normalMap: q.drops.normal, normalScale: new THREE.Vector2(.22, .22), envMapIntensity: 1.12 });
  const add = (geo, mat, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, z); g.add(m); return m; };
  add(q.body, print); add(q.rim, q.metal); add(q.base, q.metal);
  add(q.ring, q.groove, 2.098); add(q.mouth, q.groove, 2.099, .34);
  const hole = add(new THREE.CircleGeometry(.225, 40).rotateX(-Math.PI / 2), q.hole, 2.1, .34); hole.scale.x = 1.25; hole.visible = false;
  const tab = add(q.tab, new THREE.MeshPhysicalMaterial({ color: tint, metalness: 1, roughness: .28 }), 2.12, .08); // 拉環用口味的顏色
  add(new THREE.CylinderGeometry(.065, .075, .05, 24), q.metal, 2.135, .08);
  g.userData = { tab, hole, print, map }; return g;
}

/* ---------- 首頁舞台 ---------- */
const BACK_FS = `precision highp float;uniform vec3 a,b;uniform float t,time;uniform vec2 res,c;uniform float r;
void main(){vec2 u=gl_FragCoord.xy/res;float asp=res.x/res.y;
 float amp=.022*smoothstep(0.,.12,t)*smoothstep(1.,.88,t);
 float y=t*1.0+amp*sin(u.x*asp*7.+t*9.+time)+amp*.5*sin(u.x*asp*13.-t*7.);
 float e=1.5/res.y;float k=smoothstep(y+e,y-e,u.y)*step(.0001,t);
 vec3 col=mix(a,b,k);
 vec2 d=(gl_FragCoord.xy-c)/r;float spot=exp(-dot(d-vec2(-.25,.25),d-vec2(-.25,.25))*.55);
 col=mix(pow(col,vec3(1.22)),mix(col,vec3(1.),.24),spot);
 float line=smoothstep(.014,.0,abs(u.y-y))*k*amp*22.;col=mix(col,vec3(1.),line);
 vec2 s=(d-vec2(.30,-.20))*vec2(1.5,.82);float sh=exp(-dot(s,s)*2.1);col=mix(col,pow(col,vec3(1.9))*.92,.55*sh);
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);col+=(n-.5)/200.;
 gl_FragColor=vec4(col,1.);}`;
const rgb = hex => { const c = new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace); return new THREE.Vector3(c.r, c.g, c.b); }; // 直接輸出 sRGB，和 CSS 顏色一致

export function createStage({ canvas, flavours, images, anchor, calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 100); scene.environment = studio(renderer); cam.position.z = 20;
  const key = new THREE.DirectionalLight('#fff', 1.1); key.position.set(-4, 6, 8); scene.add(key);
  const back = new THREE.Scene(), bcam = new THREE.Camera();
  const U = { a: { value: null }, b: { value: null }, t: { value: 0 }, time: { value: 0 }, res: { value: new THREE.Vector2() }, c: { value: new THREE.Vector2() }, r: { value: 1 } };
  back.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BACK_FS })));
  const bgs = flavours.map(f => rgb(f.bg)), plane = new THREE.PlaneGeometry(1, 1), texOf = {};
  const tex = n => texOf[n] ||= (() => { const t = new THREE.Texture(images[n]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; })();
  const sets = flavours.map(f => {
    const g = new THREE.Group(), can = makeCan(drawLabel(f, images), Math.min(8, renderer.capabilities.getMaxAnisotropy())); g.add(can);
    const bits = f.scene.map(([n, x, y, z, s, r]) => {
      const im = images[n]; if (!im) return null; const a = im.width / im.height;
      const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: tex(n), transparent: true, depthWrite: false, toneMapped: false }));
      m.scale.set(a > 1 ? s : s * a, a > 1 ? s / a : s, 1); m.position.set(x, y, z); m.renderOrder = z; m.userData = { x, y, z, r, ph: x * 3 + y }; g.add(m); return m;
    }).filter(Boolean);
    can.renderOrder = 0; scene.add(g); return { g, can, bits, f };
  });
  let W = 1, H = 1, unit = 1, ox = 0, oy = 0, p = 0, spin = 0, spinV = 0, open = 0, openT = 0, burst = 1, last = 0, raf = 0, on = true, settled = 0;
  const viewH = 2 * Math.tan(10 * Math.PI / 180) * 20;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const a = anchor.getBoundingClientRect(), b = canvas.getBoundingClientRect(), px = viewH / H;
    unit = a.height * px / 5.15; ox = (a.left + a.width / 2 - b.left - W / 2) * px; oy = -(a.top + a.height / 2 - b.top - H / 2) * px;
    U.res.value.set(W * dpr, H * dpr); U.c.value.set((a.left + a.width / 2 - b.left) * dpr, (H - (a.top + a.height / 2 - b.top)) * dpr); U.r.value = a.height * dpr * .62; kick();
  }
  function draw(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const time = calm() ? 0 : now / 1000;
    if (!dragging) { spin += spinV * dt; spinV *= Math.exp(-3 * dt); const home = Math.round(spin / Math.PI) * Math.PI; if (Math.abs(spinV) < .6) spin += (home - spin) * (1 - Math.exp(-5 * dt)); }
    openT = Math.max(0, openT - dt); open += ((openT > 0 ? 1 : 0) - open) * (1 - Math.exp(-(openT > 0 ? 22 : 7) * dt)); burst = Math.min(1, burst + dt / .75);
    const i = Math.min(flavours.length - 1, Math.floor(p + 1e-4)), t = Math.max(0, p - i);
    U.a.value = bgs[i]; U.b.value = bgs[Math.min(i + 1, flavours.length - 1)]; U.t.value = t < .001 ? 0 : t; U.time.value = time * .8;
    const e = 1 - (1 - burst) ** 3;
    sets.forEach((s, n) => {
      const d = n - p; s.g.visible = Math.abs(d) < 1; if (!s.g.visible) return;
      s.g.position.set(ox, oy - d * viewH * 1.02, 0); s.g.scale.setScalar(unit);
      const bob = Math.sin(time * 1.1) * .035;
      s.can.position.y = bob; s.can.rotation.set(.17 + open * .1, 0, 0); s.can.rotation.z = -.12 + d * .25; s.can.rotateY(-.1 + Math.sin(time * .5) * .07 + spin + d * 2.6 + Math.PI * 0);
      const u = s.can.userData; u.tab.rotation.x = -open * .95; u.hole.visible = open > .35;
      for (const m of s.bits) {
        const q = m.userData, near = 1 + q.z * .16;
        m.position.set(q.x * (e * 1), q.y * e + 2.2 * (1 - e) + Math.sin(time * .9 + q.ph) * .06 - d * q.z * .9, q.z);
        m.rotation.z = q.r + Math.sin(time * .6 + q.ph) * .06 + d * near * .8 + (1 - e) * 2.4; m.material.opacity = Math.min(1, e * 2);
      }
    });
    renderer.clear(); renderer.render(back, bcam); renderer.render(scene, cam);
    if (on && (!calm() || dragging || Math.abs(spinV) > .01 || openT > 0 || open > .01 || burst < 1)) kick();
  }
  function kick() { if (!raf && on) raf = requestAnimationFrame(draw); }
  let dragging = false, lx = 0, lt = 0;
  resize();
  return {
    set(v) { p = v; kick(); }, resize,
    active(v) { if (v !== on) { on = v; if (v) { last = performance.now(); kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } } },
    pop() { openT = 1.9; if (!calm()) { burst = 0; spinV += 1.2; } kick(); },
    dragStart(x) { dragging = true; lx = x; lt = performance.now(); spinV = 0; kick(); },
    dragMove(x) { const n = performance.now(), dx = (x - lx) * .011; spin += dx; spinV = spinV * .5 + dx / Math.max(.008, (n - lt) / 1000) * .5; lx = x; lt = n; kick(); },
    dragEnd() { dragging = false; if (performance.now() - lt > 90) spinV = 0; kick(); },
    async warm() { // 每個口味先畫一次，貼圖和著色器都在滑動前準備好
      const keep = p; for (let i = flavours.length - 1; i >= 0; i--) { p = i; draw(performance.now()); await new Promise(r => setTimeout(r)); }
      p = keep; kick();
    }
  };
}
