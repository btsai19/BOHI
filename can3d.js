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
  const lid = new THREE.Group(); let into = g; // 蓋子可以單獨轉，倒的時候開口才會朝下
  const add = (geo, mat, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, z); into.add(m); return m; };
  add(q.body, print); add(q.rim, q.metal); add(q.base, q.metal); g.add(lid); into = lid;
  add(q.ring, q.groove, 2.098); add(q.mouth, q.groove, 2.099, .34);
  const hole = add(new THREE.CircleGeometry(.225, 40).rotateX(-Math.PI / 2), q.hole, 2.1, .34); hole.scale.x = 1.25; hole.visible = false;
  const tab = add(q.tab, new THREE.MeshPhysicalMaterial({ color: tint, metalness: 1, roughness: .28 }), 2.12, .08); // 拉環用口味的顏色
  add(new THREE.CylinderGeometry(.065, .075, .05, 24), q.metal, 2.135, .08);
  g.userData = { tab, hole, print, map, lid }; return g;
}

/* ---------- 玻璃杯、飲料、冰塊 ---------- */
export const GLASS = { h: 3.34, floor: .24, full: 2.98 }; // 杯高、杯底厚度、倒滿的高度
export const glassR = y => .905 + (y - .24) / 3.1 * .215; // 杯子內側半徑
export function glassGeometry() {
  return new THREE.LatheGeometry(v2([[0, 0], [.86, 0], [.94, .02], [.985, .08], [1, .18], [1.06, 1.2], [1.12, 2.2], [1.182, 3.26], [1.186, 3.31], [1.172, 3.338], [1.15, 3.34], [1.13, 3.32], [1.125, 3.26], [1.055, 2.2], [.985, 1.2], [.925, .36], [.88, .27], [.8, .24], [0, .22]]), 96);
}
export function liquidGeometry(top = 3.2) {
  const pts = [[0, .235], [.79, .245], [.87, .275]]; for (let i = 0; i <= 16; i++) { const y = .36 + (top - .36) * i / 16; pts.push([glassR(y), y]); }
  return new THREE.LatheGeometry(v2(pts), 72);
}
export function iceGeometry(s = .62, seed = 3) { // 圓角、有點融化的冰塊
  const g = new THREE.BoxGeometry(s, s, s, 10, 10, 10), p = g.attributes.position, nrm = g.attributes.normal, v = new THREE.Vector3(), a = s * .5, r = s * .17;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const c = v.clone().clampScalar(-a + r, a - r), d = v.clone().sub(c).normalize().multiplyScalar(r); v.copy(c).add(d);
    nrm.setXYZ(i, d.x, d.y, d.z); v.multiplyScalar(1 + .035 * Math.sin(v.x * 9 + seed) * Math.cos(v.y * 8 - seed) + .025 * Math.sin(v.z * 11 + seed * 2)); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
export const ICE = [[-.36, .1, .3, .4, .3, .2], [.42, .16, .12, 1.1, .5, .7], [-.05, .62, -.34, .2, 1.2, .5]]; // x, 高低, z, 旋轉

function clearMaterial(tint, o = {}) { // 便宜的玻璃：只留邊緣和反光，中間透明
  const m = new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: .04, envMapIntensity: .95, transparent: true, depthWrite: false, ...o.mat });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
    float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), ${o.edge || '3.2'});
    float hi = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b) - ${o.cut || '.14'};
    diffuseColor.a = clamp(${o.base || '.05'} + fr * ${o.rim || '.55'} + max(hi, 0.) * .85, 0., 1.);
    outgoingLight = ${o.keep ? 'outgoingLight' : 'mix(vec3(.90, .95, .98), vec3(1.), clamp(hi * 3., 0., 1.))'};
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => JSON.stringify([o.base, o.rim, o.cut, o.edge, o.keep]); // 不同設定要各自編譯
  return m;
}
const LIQ_VS = 'varying vec3 n,l;void main(){n=normalize(normalMatrix*normal);l=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const LIQ_FS = `precision highp float;varying vec3 n,l;uniform vec3 col,deep;uniform float level,juice,mark,time;
void main(){ if(l.y>level) discard; float d=abs(normalize(n).z),h=l.y/3.;
 vec3 light=mix(col,vec3(1.),.2); vec3 c=mix(mix(col,deep,.42),mix(col,light,.55),smoothstep(.05,.95,d));
 c=mix(c,light,smoothstep(.5,1.,h)*.35); c*=mix(.86,1.05,smoothstep(0.,.35,h));
 c+=vec3(1.)*.13*exp(-pow((normalize(n).x-.45)*4.,2.))*smoothstep(.0,.5,h);
 c=mix(c,vec3(1.),.35*smoothstep(level-.1,level,l.y));
 float a=atan(l.x,l.z),y=juice+.022*sin(a*7.+time*1.4)+.014*sin(a*13.-time*1.9);
 c=mix(c,mix(deep,col,.12)*mix(.8,1.12,d),mark*smoothstep(y+.012,y-.012,l.y));
 gl_FragColor=vec4(c,1.); }`;
const BUB_VS = `attribute vec4 s;uniform float time,level,px;varying float o;void main(){float y=fract(s.w+time*(.10+.16*s.z))*max(level-.3,.0)+.3;
 float r=(.88+y*.06)*sqrt(s.y);float a=s.x*3.14159-1.5708;vec3 p=vec3(sin(a)*r+.02*sin(time*3.+s.w*40.),y,cos(a)*r);o=smoothstep(.3,.5,y)*step(.4,level);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.022+.05*s.z*s.z)*(.6+.5*y/3.);}`;
const BUB_FS = `precision mediump float;varying float o;void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float a=smoothstep(1.,.8,d)*(.18+.62*smoothstep(.45,.9,d))+.9*smoothstep(.28,.0,length(u-vec2(-.16,-.18))*2.);gl_FragColor=vec4(vec3(1.),a*o*.75);}`;

function makePour(px) { // 杯子這一組：玻璃、飲料、泡沫、冰塊、方糖、水柱、飛濺
  const g = new THREE.Group(), rand = rng(11), U = { col: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, level: { value: 0 }, juice: { value: .6 }, mark: { value: 0 }, time: { value: 0 }, px };
  const add = (geo, mat, order, into = g) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = order; into.add(m); return m; };
  const gg = glassGeometry(); add(gg, clearMaterial('#000', { base: '.03', rim: '.28', mat: { side: THREE.BackSide } }), 10); add(gg, clearMaterial('#000', { rim: '.5' }), 20);
  const shade = add(new THREE.PlaneGeometry(4.4, .8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float d=length(u);gl_FragColor=vec4(0.,0.,0.,.42*k*exp(-d*d*5.));}' }), 9); shade.position.set(.1, .02, -.2);
  const liq = add(liquidGeometry(), new THREE.ShaderMaterial({ uniforms: U, vertexShader: LIQ_VS, fragmentShader: LIQ_FS, transparent: true }), 12);
  const wet = new THREE.MeshPhysicalMaterial({ roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .75, transparent: true });
  const surf = add(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), wet, 13);
  const frost = clearMaterial('#c4dfe8', { base: '.14', rim: '.5', cut: '.6', keep: 1, mat: { roughness: .12, side: THREE.FrontSide } });
  const ice = ICE.map(([x, y, z, a, b, c], i) => { const m = add(iceGeometry(.62, i + 2), frost, 14); m.position.set(x, .6 + y, z); m.rotation.set(a, b, c); m.userData = { x, y, z, a, b, c }; return m; });
  const foamN = 700, foam = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({ roughness: .3, envMapIntensity: .7 }), foamN); foam.renderOrder = 15; foam.frustumCulled = false; g.add(foam);
  const fb = Array.from({ length: foamN }, () => [rand() * TAU, Math.sqrt(rand()), .014 + rand() ** 4 * .062, rand()]);
  const bg = new THREE.BufferGeometry(), bn = 190; bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bn * 3), 3)); bg.setAttribute('s', new THREE.BufferAttribute(Float32Array.from({ length: bn * 4 }, () => rand()), 4));
  const bub = new THREE.Points(bg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: BUB_VS, fragmentShader: BUB_FS, transparent: true, depthWrite: false, depthTest: false })); bub.renderOrder = 16; bub.frustumCulled = false; g.add(bub);
  const sugarMat = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .85, sheen: .4, envMapIntensity: .95 }), sg = iceGeometry(.46, 1);
  sg.translate(0, .23, 0); { const n = sg.attributes.normal, q = sg.attributes.position, h = (x, k) => { const v = Math.sin(x * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v) - .5; }; for (let i = 0; i < n.count; i++) { const k = Math.round(q.getX(i) * 90) + Math.round(q.getY(i) * 90) * 7 + Math.round(q.getZ(i) * 90) * 13; n.setXYZ(i, n.getX(i) + h(k, 1) * .5, n.getY(i) + h(k, 2) * .5, n.getZ(i) + h(k, 3) * .5); } }
  const SPOT = [[1.62, 0, .1, .2], [2.16, 0, -.05, -.25], [1.9, .46, .05, .5], [2.68, 0, .15, .1]], cubes = SPOT.map(() => add(sg, sugarMat, 11));
  // 水柱：每格重新算形狀，獨立於杯子的座標
  const N = 44, M = 14, sp = new Float32Array(N * M * 3), sn = new Float32Array(N * M * 3), idx = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); }
  const stg = new THREE.BufferGeometry(); stg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); stg.setAttribute('normal', new THREE.BufferAttribute(sn, 3)); stg.setIndex(idx);
  const stream = new THREE.Mesh(stg, new THREE.MeshPhysicalMaterial({ roughness: .07, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .8, side: THREE.DoubleSide, forceSinglePass: true, transparent: true })); stream.renderOrder = 14; stream.frustumCulled = false; stream.visible = false;
  const dn = 220, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), stream.material, dn); drops.renderOrder = 18; drops.frustumCulled = false;
  const D = Array.from({ length: dn }, () => ({ life: 0 })), o3 = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), vv = new THREE.Vector3(); let next = 0;
  o3.scale.setScalar(0); o3.updateMatrix(); for (let i = 0; i < dn; i++) drops.setMatrixAt(i, o3.matrix);
  return {
    g, stream, drops, U, liq,
    tint(c, d) { U.col.value.copy(c); U.deep.value.copy(d); const lin = c.clone().convertSRGBToLinear(); wet.color.copy(lin).lerp(new THREE.Color(1, 1, 1), .25); wet.emissive.copy(wet.color).multiplyScalar(.28); foam.material.color.copy(lin).lerp(new THREE.Color(1, 1, 1), .72); foam.material.emissive.copy(foam.material.color).multiplyScalar(.34); stream.material.color.copy(lin); stream.material.emissive.copy(lin).multiplyScalar(.22); },
    spray(x, y, z, vx, vy, spread, r, delay = 0) { const d = D[next++ % dn]; d.x = x; d.y = y; d.z = z; d.vx = vx + (Math.random() - .5) * spread; d.vy = vy + (Math.random() - .5) * spread; d.vz = (Math.random() - .3) * spread * .7; d.r = r * (.35 + Math.random() ** 2); d.life = 1.7; d.wait = delay; },
    fall(dt, G) {
      let alive = false;
      D.forEach((d, i) => {
        if (d.life <= 0) { if (d.on) { d.on = false; o3.scale.setScalar(0); o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix); } return; }
        alive = true; d.on = true; if ((d.wait -= dt) > 0) return; d.life -= dt; d.vy -= G * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
        const v = Math.hypot(d.vx, d.vy, d.vz), k = Math.min(1.9, 1 + v * .05), s = d.r * Math.min(1, d.life * 4); vv.set(d.vx, d.vy, d.vz).divideScalar(v || 1);
        o3.position.set(d.x, d.y, d.z); o3.quaternion.setFromUnitVectors(up, vv); o3.scale.set(s / Math.sqrt(k), s * k, s / Math.sqrt(k)); o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix);
      });
      drops.visible = alive; drops.instanceMatrix.needsUpdate = true; return alive;
    },
    // level 高度、froth 泡沫多寡、cube 方糖進度、n 方糖數量
    fill(level, froth, cube, n, time) {
      U.level.value = level; U.time.value = time; const wetNow = level > .3, R = glassR(level) * .995; liq.visible = surf.visible = bub.visible = wetNow; surf.position.y = level; surf.scale.set(R, 1, R); shade.material.uniforms.k.value = 1;
      ice.forEach((m, i) => { const u = m.userData, y = Math.max(.6 + u.y, level - .12 + u.y * .16), f = wetNow ? 1 : 0; m.position.set(u.x, y + Math.sin(time * 1.3 + i * 2) * .018 * f, u.z); m.rotation.set(u.a + Math.sin(time * .8 + i) * .05 * f, u.b, u.c); });
      foam.visible = wetNow && froth > .01;
      if (foam.visible) { fb.forEach(([a, r, s, k], i) => { const edge = Math.max(r, 1 - froth * 1.1 - k * .1), h = (1 - edge * .35) * froth * .3 * k; o3.quaternion.identity(); o3.position.set(Math.cos(a) * edge * (R - s * .7), level + h, Math.sin(a) * edge * (R - s * .7)); o3.scale.setScalar(s * (.55 + froth * .75)); o3.updateMatrix(); foam.setMatrixAt(i, o3.matrix); }); foam.instanceMatrix.needsUpdate = true; }
      cubes.forEach((m, i) => { const part = Math.max(0, Math.min(1, n - i)), t = Math.max(0, Math.min(1, cube * 2.2 - i * .4)), e = t * t, [x, y, z, r] = SPOT[i]; m.visible = part > .02 && t > 0; m.position.set(x, y + (1 - e) * 5, z); m.rotation.y = r + (1 - e) * 2; m.scale.set(1, part, 1); });
    },
    pour(A, S, floorY, head, tail, time) { // A 是罐口，水柱沿拋物線落到液面
      stream.visible = head > 0 && tail < 1; if (!stream.visible) return null;
      const vx = -1.15 * S, vy = -.35 * S, G = 9.5 * S, dy = A.y - floorY, T = (vy + Math.sqrt(vy * vy + 2 * G * dy)) / G, X = t => A.x + vx * t, Y = t => A.y + vy * t - .5 * G * t * t;
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), t = T * (tail + (head - tail) * u), w = t / T, cap = Math.min(1, (head < 1 ? (1 - u) * 6 : 1), tail > 0 ? u * 6 : 1), dx = vx, dyy = vy - G * t, l = Math.hypot(dx, dyy), nx = -dyy / l, ny = dx / l;
        const rad = S * .185 / (1 + 1.9 * w) ** .42 * Math.sqrt(cap), wob = S * .016 * w, cx = X(t) + wob * Math.sin(time * 13 - t * 26), cz = A.z + wob * Math.cos(time * 11 - t * 21), cy = Y(t);
        for (let j = 0; j < M; j++) { const a = j / M * TAU, tw = a + w * 2.2, rr = rad * (1 + .13 * Math.sin(tw * 2 + time * 9 - w * 9) * (.4 + w) + .06 * Math.sin(tw * 3 - time * 15)), c = Math.cos(a), s = Math.sin(a), o = (i * M + j) * 3, wide = 1 + .5 * (1 - Math.min(1, w * 3)); sp[o] = cx + nx * c * rr; sp[o + 1] = cy + ny * c * rr; sp[o + 2] = cz + s * rr * wide; sn[o] = nx * c; sn[o + 1] = ny * c; sn[o + 2] = s; }
      }
      stg.attributes.position.needsUpdate = stg.attributes.normal.needsUpdate = true;
      return head >= 1 ? { x: X(T), y: floorY, z: A.z } : null;
    }
  };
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
  const pxv = { value: 1 }, P = makePour(pxv), srgb = h => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace), drink = flavours.map(f => srgb(f.drink)), dregs = flavours.map(f => srgb(f.dregs)), c1 = new THREE.Color(), c2 = new THREE.Color();
  scene.add(P.g, P.stream, P.drops); P.g.visible = false;
  const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k, qz = new THREE.Quaternion(), qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), X1 = new THREE.Vector3(1, 0, 0), Y1 = new THREE.Vector3(0, 1, 0), Z1 = new THREE.Vector3(0, 0, 1), v3 = new THREE.Vector3(), A = new THREE.Vector3(), SPOUT = new THREE.Vector3(-.74, 2.2, 0);
  const spot = new THREE.Vector2(); let q = 0, S = 1, gx = 0, gy = 0, fizz = 0;
  let W = 1, H = 1, unit = 1, ox = 0, oy = 0, p = 0, spin = 0, spinV = 0, open = 0, openT = 0, burst = 1, last = 0, raf = 0, on = true, settled = 0;
  const viewH = 2 * Math.tan(10 * Math.PI / 180) * 20;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    const a = anchor.getBoundingClientRect(), b = canvas.getBoundingClientRect(), px = viewH / H;
    unit = a.height * px / 5.15; ox = (a.left + a.width / 2 - b.left - W / 2) * px; oy = -(a.top + a.height / 2 - b.top - H / 2) * px;
    U.res.value.set(W * dpr, H * dpr); spot.set((a.left + a.width / 2 - b.left) * dpr, (H - (a.top + a.height / 2 - b.top)) * dpr); U.r.value = a.height * dpr * .62;
    const tall = W / H < 1, low = H < 500, shelf = low ? 16 : tall ? 57 : 65, top = low ? 62 : tall ? 176 : 104; // 杯子站在下面的層架上
    S = Math.min((H - shelf - top) * px / 6.1, W * px / 4.3); gx = tall ? -.62 * S : 0; gy = -viewH / 2 + shelf * px; pxv.value = S / px * dpr; kick();
  }
  function draw(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const time = calm() ? 0 : now / 1000;
    if (!dragging) { spin += spinV * dt; spinV *= Math.exp(-3 * dt); const home = Math.round(spin / Math.PI) * Math.PI; if (Math.abs(spinV) < .6) spin += (home - spin) * (1 - Math.exp(-5 * dt)); }
    openT = Math.max(0, openT - dt); open += ((openT > 0 ? 1 : 0) - open) * (1 - Math.exp(-(openT > 0 ? 22 : 7) * dt)); burst = Math.min(1, burst + dt / .75);
    const i = Math.min(flavours.length - 1, Math.floor(p + 1e-4)), t = Math.max(0, p - i);
    U.a.value = bgs[i]; U.b.value = bgs[Math.min(i + 1, flavours.length - 1)]; U.t.value = t < .001 ? 0 : t; U.time.value = time * .8;
    const e = 1 - (1 - burst) ** 3, tip = ss(.16, .34, q), exit = ss(.8, .92, q), away = ss(.03, .2, q), pop = Math.max(open, ss(.06, .12, q)), full = Math.max(0, Math.min(1, (q - .37) / .42)), level = GLASS.floor + (GLASS.full - GLASS.floor) * (full * .75 + .25 * full * (2 - full)), rise = 1 - (1 - ss(.1, .3, q)) ** 2;
    const near = Math.max(0, Math.min(flavours.length - 1, Math.round(p)));
    U.c.value.set(mix(spot.x, (gx / viewH + .5 * W / H) * U.res.value.y, tip), mix(spot.y, U.res.value.y * .5, tip));
    sets.forEach((s, n) => {
      const d = n - p; s.g.visible = Math.abs(d) < 1; if (!s.g.visible) return;
      const drop = -d * viewH * 1.02, bob = Math.sin(time * 1.1) * .035 * (1 - tip), k = mix(unit, S, tip), u = s.can.userData;
      s.g.position.set(ox, oy + drop, 0); s.g.scale.setScalar(unit);
      const theta = mix(-.12 + d * .25, mix(1.72 + full * .42, .5, exit), tip), turn = -.1 + Math.sin(time * .5) * .07 * (1 - tip) + spin + d * 2.6 + tip * TAU;
      qz.setFromAxisAngle(Z1, theta); qx.setFromAxisAngle(X1, mix(.17 + open * .1, .1, tip)); qy.setFromAxisAngle(Y1, turn);
      s.can.quaternion.copy(qz).multiply(qx); A.copy(SPOUT).applyQuaternion(s.can.quaternion).multiplyScalar(k); // 罐口相對罐心
      const cx = mix(ox, gx + .52 * S - A.x, tip) + exit * S * 1.2, cy = mix(oy + bob * unit, gy + (GLASS.h + .42) * S - A.y, tip) + Math.sin(tip * Math.PI) * .35 * S + exit * viewH * 1.05;
      s.can.position.set((cx - ox) / unit, (cy - oy) / unit, tip * .1); s.can.scale.setScalar(k / unit); A.add(v3.set(cx, cy + drop, 0)); s.spout = s.spout || new THREE.Vector3(); s.spout.copy(A);
      s.can.quaternion.multiply(qy); let turnBack = (-Math.PI / 2 - turn) % TAU; if (turnBack < -Math.PI) turnBack += TAU; if (turnBack > Math.PI) turnBack -= TAU; u.lid.rotation.y = turnBack * tip;
      u.tab.rotation.x = -pop * .95; u.hole.visible = pop > .35;
      for (const m of s.bits) {
        const b = m.userData, near = 1 + b.z * .16, far = 1 + away * (1.1 + near * .5);
        m.position.set(b.x * far, (b.y * e + 2.2 * (1 - e)) * far + Math.sin(time * .9 + b.ph) * .06 - d * b.z * .9, b.z);
        m.rotation.z = b.r + Math.sin(time * .6 + b.ph) * .06 + d * near * .8 + (1 - e) * 2.4 + away * near; m.material.opacity = Math.min(1, e * 2) * (1 - ss(.08, .2, q)); m.visible = m.material.opacity > .01;
      }
    });
    // 杯子和飲料
    const lo = Math.max(0, Math.floor(p + 1e-4)), hi = Math.min(flavours.length - 1, lo + 1), f = flavours[near];
    P.tint(c1.copy(drink[Math.min(lo, drink.length - 1)]).lerp(drink[hi], Math.max(0, p - lo)), c2.copy(dregs[Math.min(lo, drink.length - 1)]).lerp(dregs[hi], Math.max(0, p - lo)));
    P.g.visible = rise > .001; let hit = null;
    if (P.g.visible) {
      P.g.position.set(gx, gy - (1 - rise) * viewH * .7, 0); P.g.scale.setScalar(S); P.g.rotation.x = .1;
      const flow = q > .36 && q < .8 ? 1 : 0, still = Math.max(0, 1 - (q - .78) / .16); fizz += (Math.max(flow, Math.min(1, still)) * .9 + .1 - fizz) * (1 - Math.exp(-6 * dt));
      P.U.juice.value = GLASS.floor + (GLASS.full - GLASS.floor) * f.juice / 100; P.U.mark.value = ss(.82, .9, q);
      P.fill(level, Math.min(1, full * 5) * fizz, Math.max(0, Math.min(1, (q - .84) / .12)), f.sugar / 4, time);
      const sp = sets[near].spout, floorY = gy + level * S;
      hit = sp && Math.abs(near - p) < .02 ? P.pour(sp, S, floorY, Math.max(0, Math.min(1, (q - .33) / .045)), Math.max(0, Math.min(1, (q - .765) / .035)), time) : (P.stream.visible = false, null);
      if (hit && !calm() && Math.random() < .4) P.spray(hit.x, hit.y + .05 * S, 0, .2 * S, 2.1 * S, 1.5 * S, .034 * S);
    } else P.stream.visible = false;
    const wet = P.fall(dt, 9.5 * Math.max(S, unit));
    renderer.clear(); renderer.render(back, bcam); renderer.render(scene, cam);
    if (on && (!calm() || dragging || Math.abs(spinV) > .01 || openT > 0 || open > .01 || burst < 1 || wet)) kick();
  }
  function kick() { if (!raf && on) raf = requestAnimationFrame(draw); }
  let dragging = false, lx = 0, lt = 0;
  resize();
  return {
    set(v, pour = 0) { p = v; q = pour; kick(); }, resize,
    glass() { // 給網頁文字對位用：杯子在畫面上的位置（px）
      const px = viewH / H, X = x => (gx + x * S) / px + W / 2, Y = y => H / 2 - (gy + y * S) / px; return { x: X(0), r: S / px, y: Y, sugar: X(2.15), floor: GLASS.floor, full: GLASS.full };
    },
    active(v) { if (v !== on) { on = v; if (v) { last = performance.now(); kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } } },
    pop() {
      openT = 1.9; if (!calm()) { burst = 0; const s = sets[Math.round(p)], m = v3.set(0, 2.15, .34).applyMatrix4(s.can.matrixWorld);
        for (let i = 0; i < 130; i++) { const late = i < 60 ? 0 : (i - 60) * .011; P.spray(m.x, m.y, m.z, .55 * unit, (i < 60 ? 6.4 : 4.6 - late * 3) * unit * (.55 + Math.random() * .6), 3 * unit, (i < 60 ? .1 : .075) * unit, late); } }
      kick();
    },
    dragStart(x) { dragging = true; lx = x; lt = performance.now(); spinV = 0; kick(); },
    dragMove(x) { const n = performance.now(), dx = (x - lx) * .011; spin += dx; spinV = spinV * .5 + dx / Math.max(.008, (n - lt) / 1000) * .5; lx = x; lt = n; kick(); },
    dragEnd() { dragging = false; if (performance.now() - lt > 90) spinV = 0; kick(); },
    async warm() { // 每個口味先畫一次，貼圖和著色器都在滑動前準備好
      const keep = p; const wetOne = () => P.spray(0, 0, 0, 0, 0, 0, .001); q = .6; for (let i = 0; i < 3; i++) { wetOne(); draw(performance.now()); await new Promise(r => setTimeout(r, 20)); } q = .95; wetOne(); draw(performance.now()); q = 0; for (let i = flavours.length - 1; i >= 0; i--) { p = i; draw(performance.now()); await new Promise(r => setTimeout(r)); }
      p = keep; kick();
    }
  };
}
