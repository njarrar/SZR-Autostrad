/* Ring road driving game engine. City data comes from window.CITY. */
(function () {
'use strict';
const C = window.CITY;
const $ = (s) => document.querySelector(s);

// ---------- language ----------
// window.LANGS holds every lang/*.xml for this city: { code: { name, dir, s: { key: text } } }.
// Pick: ?lang= in the address, then the saved choice, then the browser language.
const LANGS = window.LANGS;
const LANG_KEY = 'szr:lang';
const hasLang = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(LANGS, k);
// the first of the browser's languages the game has, matched on the base code (es-CU picks es)
function browserLang() {
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
  for (const t of list) { const b = String(t).toLowerCase().split('-')[0]; if (hasLang(b)) return b; }
  return null;
}
const LANG = (() => {
  let l = null;
  try { l = new URLSearchParams(location.search).get('lang'); } catch (e) { /* no query */ }
  if (!hasLang(l)) { try { l = localStorage.getItem(LANG_KEY); } catch (e) { l = null; } }
  if (!hasLang(l)) l = browserLang();
  if (!hasLang(l)) l = hasLang('en') ? 'en' : Object.keys(LANGS)[0];
  return l;
})();
const S = LANGS[LANG].s;
// in right-to-left text a "+150" would show as "150+": isolate it left to right
const ISO = (t) => '\u2066' + t + '\u2069';
if (LANGS[LANG].dir === 'rtl') for (const k of Object.keys(S)) if (typeof S[k] === 'string' && !S[k].includes('<')) S[k] = S[k].replace(/\+\d[\d,.]*/g, ISO);
const strings = (prefix) => Object.fromEntries(Object.entries(S).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));
const T = strings('text.');
C.currency = T.currency;
C.tour = { tryIt: S['tour.tryIt'], nice: S['tour.nice'], steps: C.tour.map((st, i) => ({ ...st, title: S[`tour.${i}.title`], keys: S[`tour.${i}.keys`], touch: S[`tour.${i}.touch`], body: S[`tour.${i}.body`] })) };
C.cars.forEach((c, i) => Object.assign(c, { name: S[`car.${i}.name`], sub: S[`car.${i}.sub`], pros: S[`car.${i}.pros`], cons: S[`car.${i}.cons`] }));
// road signs stay bilingual like the real ones; menus and the HUD use the chosen language
// C.signs names the language on the top line: Arabic when unset, 'en' for English only, or a local code like 'fa' or 'bn'.
// Latin script codes ('en', 'es') get one big line; any other script gets its line over a smaller English one.
const SIGN_CODE = LANGS[C.signs || 'ar'] ? (C.signs || 'ar') : 'en';
const SIGN_ONE = SIGN_CODE === 'en' || SIGN_CODE === 'es', SIGN_DIR = LANGS[SIGN_CODE].dir;
const SIGN_AR = LANGS[SIGN_CODE].s, SIGN_EN = (LANGS.en || LANGS[LANG]).s;
// the metre mark is Arabic only on Arabic signs in a game set to Arabic
const SIGN_UNIT = SIGN_CODE === 'ar' && LANG === 'ar' ? SIGN_AR['text.meters'] : 'm';
// a landmark's `sign` is its local name, for signs in cities whose language the game doesn't carry
C.landmarks.forEach((lm, i) => Object.assign(lm, { name: S['place.' + i], ar: lm.sign || SIGN_AR['place.' + i], en: lm.sign || SIGN_EN['place.' + i] }));
function switchLang(code) {
  if (code === LANG) return;
  try { localStorage.setItem(LANG_KEY, code); } catch (e) { /* no storage */ }
  try { const u = new URL(location.href); u.searchParams.set('lang', code); location.replace(u.href); } catch (e) { location.reload(); }
}
function applyLanguage() {
  const L = LANGS[LANG];
  document.documentElement.lang = LANG; document.documentElement.dir = L.dir;
  document.title = S['page.title'];
  $('#gl').setAttribute('aria-label', S['page.alt']);
  document.querySelectorAll('[data-t]').forEach((el) => { if (el.dataset.t in S) el.innerHTML = S[el.dataset.t]; });
  document.querySelectorAll('[data-t-aria]').forEach((el) => { if (el.dataset.tAria in S) el.setAttribute('aria-label', S[el.dataset.tAria]); });
  // the language button shows the current language and opens a list of all of them
  document.querySelectorAll('[data-lang-switch]').forEach((b) => {
    b.textContent = LANGS[LANG].name; b.lang = LANG; b.setAttribute('aria-label', S['page.T_LANG'] + ': ' + LANGS[LANG].name);
    b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.onclick = (e) => {
      e.stopPropagation();
      const open = b.parentNode.querySelector('.langpop');
      document.querySelectorAll('.langpop').forEach((p) => p.remove());
      document.querySelectorAll('[data-lang-switch]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
      if (open) return;
      const pop = document.createElement('div'); pop.className = 'langpop'; pop.setAttribute('role', 'menu');
      pop.innerHTML = Object.entries(LANGS).map(([k, l]) => `<button type="button" role="menuitem" lang="${k}" data-v="${k}" class="${k === LANG ? 'sel' : ''}">${l.name}</button>`).join('');
      pop.querySelectorAll('button').forEach((x) => x.onclick = (ev) => { ev.stopPropagation(); pop.remove(); switchLang(x.dataset.v); });
      b.after(pop); b.setAttribute('aria-expanded', 'true');
    };
  });
  if (!applyLanguage.bound) { applyLanguage.bound = true; document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.langpop, [data-lang-switch]')) document.querySelectorAll('.langpop').forEach((p) => p.remove()); }); }
  // keep the language when jumping to the other city on the same site
  document.querySelectorAll('a[data-local]').forEach((a) => { a.href = a.getAttribute('href').split('?')[0] + '?lang=' + LANG; });
}
applyLanguage();

// ---------- helpers ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry32(C.seed || 7);
const R = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const mr = (a, b) => a + (b - a) * Math.random();
const mpick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const store = {
  get(k, d) {
    try {
      const raw = localStorage.getItem(C.id + ':' + k);
      if (raw == null) return d;
      const v = JSON.parse(raw);
      if (d !== null && typeof d === 'object' && !Array.isArray(d)) return v && typeof v === 'object' && !Array.isArray(v) ? v : d;
      if (typeof d === 'number') return typeof v === 'number' && Number.isFinite(v) ? v : d;
      return v == null ? d : v;
    } catch (e) { return d; }
  },
  set(k, v) { try { localStorage.setItem(C.id + ':' + k, JSON.stringify(v)); } catch (e) { /* no storage */ } }
};
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const fmtTime = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60); const r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); };

// ---------- geography ----------
const lat0 = C.origin[0], lon0 = C.origin[1];
const COSL = Math.cos(lat0 * Math.PI / 180);
function geo(lat, lon) { return [(lon - lon0) * COSL * 111320, -(lat - lat0) * 110574]; }

// ---------- road dims ----------
const LW = 3.6, SH = 1.6, MED = 1.4, LANES = C.lanes;
const CW = SH * 2 + LANES * LW;
const HW = MED + CW;
const laneD = (i) => MED + SH + LW * (i + 0.5);
const D_MIN = MED + 1.0, D_MAX = MED + CW - 1.0;
// a paved sidewalk outside each barrier, raised a little above the road
const SW_IN = HW + 0.62, SW_OUT = HW + 4.6, SW_Y = 0.16;
const SIDE_OBS = []; // things that stand on the sidewalks: { s, lat, hl, hw, kind } in curve coords

// ---------- track ----------
const ctrl = C.route.map((p) => { const g = geo(p[0], p[1]); return new THREE.Vector3(g[0], 0, g[1]); });
const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal', 0.5);
curve.arcLengthDivisions = 8000;
const L = curve.getLength();
const N = Math.ceil(L / 4);
const ds = L / N;
const PX = new Float32Array(N + 1), PZ = new Float32Array(N + 1), PY = new Float32Array(N + 1);
const TX = new Float32Array(N + 1), TZ = new Float32Array(N + 1), K = new Float32Array(N + 1);
{
  const p = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const u = i / N;
    curve.getPointAt(u, p); curve.getTangentAt(u, t);
    const l = Math.hypot(t.x, t.z) || 1;
    PX[i] = p.x; PZ[i] = p.z; TX[i] = t.x / l; TZ[i] = t.z / l;
  }
  PX[N] = PX[0]; PZ[N] = PZ[0]; TX[N] = TX[0]; TZ[N] = TZ[0];
  for (let i = 0; i < N; i++) { const j = i + 1; K[i] = (TX[i] * TZ[j] - TZ[i] * TX[j]) / ds; }
  K[N] = K[0];
}

function terrainH(x, z) {
  if (!C.hills) return 0;
  return 34 * Math.sin(x / 900 + 1.3) * Math.cos(z / 760 - 0.4) + 20 * Math.sin((x + z) / 430) +
    11 * Math.cos((x - z * 0.7) / 260 + 2) + 7 * Math.sin(x / 170) * Math.sin(z / 190);
}
{
  for (let i = 0; i < N; i++) PY[i] = terrainH(PX[i], PZ[i]);
  const tmp = new Float32Array(N);
  for (let pass = 0; pass < (C.hills ? 3 : 0); pass++) {
    const r = 30;
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += PY[(i + k + N) % N];
      tmp[i] = sum / (2 * r + 1);
    }
    PY.set(tmp);
  }
  for (let i = 0; i < N; i++) PY[i] += C.hills ? 0.4 : 0.05;
  PY[N] = PY[0];
}

// spatial hash of road samples
const CELL = 120;
const grid = new Map();
for (let i = 0; i < N; i++) {
  const key = Math.floor(PX[i] / CELL) + ',' + Math.floor(PZ[i] / CELL);
  let a = grid.get(key); if (!a) { a = []; grid.set(key, a); } a.push(i);
}
function nearestRoad(x, z) {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  let best = 1e9, bi = -1;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const arr = grid.get((cx + a) + ',' + (cz + b)); if (!arr) continue;
    for (const i of arr) { const dx = PX[i] - x, dz = PZ[i] - z; const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  }
  return { d: Math.sqrt(best), i: bi };
}

// position on curve: s along curve, lat along curve-right normal
function curveAt(s, lat, o) {
  s = ((s % L) + L) % L;
  const f = s / ds; const i = Math.min(N - 1, Math.floor(f)); const a = f - i; const j = i + 1;
  const x = PX[i] + (PX[j] - PX[i]) * a, z = PZ[i] + (PZ[j] - PZ[i]) * a, y = PY[i] + (PY[j] - PY[i]) * a;
  let tx = TX[i] + (TX[j] - TX[i]) * a, tz = TZ[i] + (TZ[j] - TZ[i]) * a; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
  o.x = x - tz * lat; o.z = z + tx * lat; o.y = y; o.tx = tx; o.tz = tz; o.k = K[i]; o.s = s;
  return o;
}
let DIR = 1;
// cities that drive on the left set drive: 'left'; HAND mirrors the travel coords so your side of the road,
// the slow lane and the kerb all sit on the left, and steering input flips to match
const HAND = C.drive === 'left' ? -1 : 1;
// travel coords: t along travel direction, d away from the median toward your kerb
function trackAt(t, d, o) {
  curveAt(DIR > 0 ? t : -t, DIR * HAND * d, o);
  o.fx = DIR * o.tx; o.fz = DIR * o.tz; o.k *= DIR * HAND;
  return o;
}
const sOfT = (t) => (((DIR > 0 ? t : -t) % L) + L) % L;
const tOfS = (s) => DIR > 0 ? s : -s;
// distance ahead (travel) from player curve pos sp to object curve pos so
const aheadDist = (sp, so) => (((DIR * (so - sp)) % L) + L) % L;
const yawOf = (fx, fz) => Math.atan2(-fx, -fz);

function nearestS(x, z) {
  const nr = nearestRoad(x, z);
  let best = nr.i >= 0 ? nr.d * nr.d : 1e18, bi = nr.i >= 0 ? nr.i : 0;
  if (nr.i < 0) {
    for (let i = 0; i < N; i++) { const dx = PX[i] - x, dz = PZ[i] - z; const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  }
  const side = Math.sign(-TZ[bi] * (x - PX[bi]) + TX[bi] * (z - PZ[bi])) || 1;
  return { s: bi * ds, dist: Math.sqrt(best), side, i: bi };
}

// control point s and zone per sample
const ctrlS = ctrl.map((v) => nearestS(v.x, v.z).s);
const zoneAt = new Array(N);
{
  for (let i = 0; i < N; i++) {
    const s = i * ds; let zi = 0, bestBack = 1e18;
    for (let c = 0; c < ctrlS.length; c++) { const back = ((s - ctrlS[c]) % L + L) % L; if (back < bestBack) { bestBack = back; zi = c; } }
    zoneAt[i] = C.route[zi][2] || C.defaultZone;
  }
}

// landmarks
const LMS = C.landmarks.map((lm, idx) => {
  const g = geo(lm.lat, lm.lon); const ns = nearestS(g[0], g[1]);
  return Object.assign({}, lm, { idx, x: g[0], z: g[1], s: ns.s, dist: ns.dist, side: ns.side });
});

// ---------- passenger stop bays ----------
// each stop sits in a bay: the side barrier opens, the road widens toward the kerb and the sidewalk steps back around it,
// so a taxi or bus can pull out of the slow lane and stand right beside the people waiting
const BAY_W = 3.4, BAY_HALF = 22, BAY_TAPER = 18, BAY_GAP = BAY_HALF + BAY_TAPER;
const sDist = (a, b) => { const d = (((a - b) % L) + L) % L; return Math.min(d, L - d); };
// enforce at least 400 m between passenger stop bays so adjacent landmarks never create overlapping bays
const STOP_S = [];
for (const lm of LMS) {
  let cand = (lm.s + 95) % L;
  for (let tries = 0; tries < 40 && STOP_S.some((q) => sDist(cand, q) < 400); tries++) cand = (cand + 180) % L;
  STOP_S.push(cand);
}
// how far the road reaches past its usual edge here: BAY_W along the bay, easing to 0 over the tapers
function bayW(s) {
  let w = 0;
  for (const q of STOP_S) {
    const d = sDist(s, q); if (d >= BAY_GAP) continue;
    if (d <= BAY_HALF) return BAY_W;
    const x = 1 - (d - BAY_HALF) / BAY_TAPER; w = Math.max(w, BAY_W * x * x * (3 - 2 * x));
  }
  return w;
}
const inBay = (s) => STOP_S.some((q) => sDist(s, q) < BAY_GAP);
// moves a roadside thing (a camera pole, a fuel station) along the road until it is clear of every bay
function clearOfBays(s, room) { for (let k = 0; k < 40 && STOP_S.some((q) => sDist(s, q) < BAY_GAP + room); k++) s = (s + 15) % L; return s; }

// ---------- three setup ----------
const canvas = $('#gl');
// a browser with hardware acceleration off draws on the processor, often at a frame a second or worse:
// then draw as little as possible, and tell the player how to fix it
const GPU = (() => {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return { name: '', soft: false };
    const e = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    // browsers refuse this flag on a software renderer even when they hide its name
    const fast = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (fast) { const l2 = fast.getExtension('WEBGL_lose_context'); if (l2) l2.loseContext(); }
    return { name, soft: /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) || !fast };
  } catch (err) { return { name: '', soft: false }; }
})();
// phones skip MSAA: it costs a lot of memory bandwidth on mobile GPUs
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !matchMedia('(pointer: coarse)').matches && !GPU.soft, powerPreference: 'high-performance' }); }
catch (e) { $('#loading').textContent = T.noWebGL; return; }
let glLost = false;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault(); glLost = true;
  if (typeof game !== 'undefined' && game.mode === 'drive' && !game.paused) togglePause();
  if (typeof toast === 'function') toast(T.noWebGL || 'WebGL context lost', 'bad');
}, false);
canvas.addEventListener('webglcontextrestored', () => {
  glLost = false;
  if (typeof resize === 'function') resize();
  if (typeof applyTime === 'function') applyTime();
}, false);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = C.look.exposure || 1;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 40000);
scene.fog = new THREE.Fog(C.look.fog, C.look.fogNear, C.look.fogFar);
scene.background = new THREE.Color(C.look.fog);

const hemi = new THREE.HemisphereLight(C.look.skyLight, C.look.groundLight, C.look.hemi);
scene.add(hemi);
const sun = new THREE.DirectionalLight(C.look.sunColor, C.look.sun);
sun.position.set(C.look.sunDir[0], C.look.sunDir[1], C.look.sunDir[2]);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 900 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
scene.add(sun); scene.add(sun.target);
const SUN_DIR = new THREE.Vector3().fromArray(C.look.sunDir).normalize(); // changes with the time of day
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// quality: high = real shadows and sharper pixels, low = faster on phones
// auto: when frames run slow for a few seconds, draw fewer pixels, then drop the shadows, then fewer pixels again
const autoQ = { step: 0, ms: [], told: false };
const AUTO_SCALE = [1, 0.85, 0.85, 0.72, 0.6], AUTO_SHADOW = 2;
// a big or sharp desktop screen would ask for 6 million pixels or more a frame; high keeps to about a 1440p screen's worth
const PIX_BUDGET = { high: 3.7e6, low: 2.1e6 };
function pixelRatio() {
  const hi = settings.quality === 'high', area = Math.max(1, innerWidth * innerHeight);
  const r = GPU.soft ? Math.min(0.5, Math.sqrt(0.3e6 / area)) : Math.min(window.devicePixelRatio || 1, hi ? 1.5 : 1, Math.sqrt(PIX_BUDGET[hi ? 'high' : 'low'] / area));
  return Math.max(GPU.soft ? 0.25 : 0.5, r * AUTO_SCALE[Math.min(autoQ.step, AUTO_SCALE.length - 1)]);
}
function applyQuality() {
  const hi = settings.quality === 'high';
  if (!settings.autoQ) autoQ.step = 0;
  const shadowsWere = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = hi && !GPU.soft && autoQ.step < AUTO_SHADOW;
  // materials only need a rebuild when shadows turn on or off
  if (shadowsWere !== renderer.shadowMap.enabled) scene.traverse((o) => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); } });
  if (typeof resize === 'function') resize();
}

// pixel look 2.0: 240p short side, chroma-safe dithering so asphalt stays clean, distance-faded outlines, WebGL2 float-ext safety
const PIX_SHORT = 240;
const pix = { rt: null, w: 0, h: 0 };
// the palette: the city's own colours (C.look.pixelPalette, up to PIX_CITY) and PIX_TIME more from the time of day.
// Colours are kept in sRGB, the space the shader compares in; without a city palette the old 7 steps per channel stay.
const PIX_CITY = 44, PIX_TIME = 8, PIX_N = PIX_CITY + PIX_TIME;
const hexV = (h) => { const n = parseInt(String(h).replace('#', ''), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const PIX_PAL = Array.from({ length: PIX_N }, () => new THREE.Vector3());
{ const cp = (C.look.pixelPalette || []).slice(0, PIX_CITY); for (let i = 0; i < PIX_CITY; i++) PIX_PAL[i].copy(hexV(cp.length ? cp[i % cp.length] : '#000000')); }
const pixMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { tCol: { value: null }, tDep: { value: null }, res: { value: new THREE.Vector2(1, 1) }, exposure: { value: 1 }, near: { value: camera.near }, far: { value: camera.far }, pal: { value: PIX_PAL }, usePal: { value: C.look.pixelPalette ? 1 : 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tCol; uniform sampler2D tDep; uniform vec2 res; uniform float exposure; uniform float near; uniform float far; uniform vec3 pal[${PIX_N}]; uniform float usePal; varying vec2 vUv;
    vec3 fit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
    vec3 aces(vec3 c){ c *= exposure / 0.6;
      c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * c; c = fit(c);
      c = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c; return clamp(c, 0.0, 1.0); }
    vec3 srgb(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
    float dist(vec2 p){ float d = texture2D(tDep, p).x; return near * far / (far - d * (far - near)); }
    float b2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
    void main(){
      vec2 px = floor(vUv * res) + 0.5, uv = px / res, e = 1.0 / res;
      vec3 c = srgb(aces(texture2D(tCol, uv).rgb));
      float z = dist(uv), i0 = 1.0 / z;
      float ix = (1.0 / dist(uv + vec2(e.x, 0.0)) + 1.0 / dist(uv - vec2(e.x, 0.0)) - 2.0 * i0) * z;
      float iy = (1.0 / dist(uv + vec2(0.0, e.y)) + 1.0 / dist(uv - vec2(0.0, e.y)) - 2.0 * i0) * z;
      // distance-faded smooth silhouette outlines eliminate horizon & barrier static
      float edge = smoothstep(320.0, 45.0, z) * smoothstep(-0.08, -0.22, min(ix, iy));
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      float sat = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
      c = clamp(mix(vec3(l), c, mix(1.02, 1.14, smoothstep(0.04, 0.24, sat))), 0.0, 1.0);
      float b = b2(px * 0.5) * 0.25 + b2(px) + 0.03125 - 0.5;
      float dAmp = mix(0.032, 0.068, smoothstep(0.04, 0.22, sat));
      if (usePal > 0.5) {
        vec3 q = c + vec3(b * dAmp), best = c; float bd = 1e9;
        for (int i = 0; i < ${PIX_N}; i++) { vec3 d = (pal[i] - q) * vec3(0.8, 1.0, 0.65); float er = dot(d, d); if (er < bd) { bd = er; best = pal[i]; } }
        c = best;
      } else c = floor(c * 7.0 + 0.5 + b * 0.32) / 7.0;
      c = mix(c, c * 0.32 + vec3(0.02, 0.018, 0.035), edge * 0.78);
      gl_FragColor = vec4(c, 1.0);
    }`
});
const pixScene = new THREE.Scene(), pixCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pixMat); q.frustumCulled = false; pixScene.add(q); }
function pixTarget() {
  const w = innerWidth, h = innerHeight, k = PIX_SHORT / Math.max(1, Math.min(w, h));
  const pw = Math.max(16, Math.round(w * k)), ph = Math.max(16, Math.round(h * k));
  if (pix.rt && pix.w === pw && pix.h === ph) return;
  if (pix.rt) { pix.rt.depthTexture.dispose(); pix.rt.dispose(); }
  // verify WebGL2 float renderbuffer extension before requesting HalfFloatType (some Android GPUs render black without it)
  const canHalf = renderer.capabilities.isWebGL2 && !!(renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float'));
  pix.rt = new THREE.WebGLRenderTarget(pw, ph, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: canHalf ? THREE.HalfFloatType : THREE.UnsignedByteType });
  pix.rt.depthTexture = new THREE.DepthTexture(pw, ph);
  Object.assign(pix, { w: pw, h: ph }); pixMat.uniforms.tCol.value = pix.rt.texture; pixMat.uniforms.tDep.value = pix.rt.depthTexture; pixMat.uniforms.res.value.set(pw, ph);
}
function drawFrame() {
  if (settings.look !== 'pixel') { renderer.render(scene, camera); return; }
  pixTarget(); pixMat.uniforms.exposure.value = renderer.toneMappingExposure;
  renderer.setRenderTarget(pix.rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pixScene, pixCam);
}
function applyLook() {
  const on = settings.look === 'pixel';
  document.body.classList.toggle('pixel', on);
  if (!on && pix.rt) { pix.rt.depthTexture.dispose(); pix.rt.dispose(); pix.rt = null; pix.w = pix.h = 0; }
}

// sky dome
{
  const g = new THREE.SphereGeometry(30000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(C.look.skyTop) }, hor: { value: new THREE.Color(C.look.fog) }, glow: { value: new THREE.Color(C.look.sunGlow) }, sdir: { value: new THREE.Vector3().fromArray(C.look.sunDir).normalize() }, clouds: { value: C.look.clouds || 0 }, cloudCol: { value: new THREE.Color(C.look.cloudColor || '#ffffff') }, stars: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 glow; uniform vec3 sdir; uniform float clouds; uniform vec3 cloudCol; uniform float stars; varying vec3 vP;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n2(p); p *= 2.03; a *= 0.5; } return v; }
      void main(){
        float h = clamp(vP.y, 0.0, 1.0);
        vec3 c = mix(hor, top, pow(h, 0.55));
        float sd = max(dot(vP, sdir), 0.0);
        c += glow * pow(sd, 24.0) * 0.9 + glow * pow(sd, 3.0) * 0.25 * (1.0 - h);
        c += glow * smoothstep(0.9993, 0.9997, sd) * 2.5;
        if (clouds > 0.0 && vP.y > 0.0) {
          vec2 uv = vP.xz / (vP.y + 0.12) * 1.6;
          float cl = smoothstep(0.52, 0.85, fbm(uv + vec2(3.0, 1.0))) * clouds * smoothstep(0.0, 0.18, vP.y);
          vec3 cc = mix(cloudCol, glow, pow(sd, 6.0) * 0.6);
          c = mix(c, cc, cl);
        }
        if (stars > 0.0 && vP.y > 0.02) { vec2 sp = floor(vP.xz / (vP.y + 0.35) * 260.0); float st = step(0.9975, h2(sp)) * (0.5 + 0.5 * h2(sp + 3.1)); c += vec3(st) * stars * smoothstep(0.02, 0.25, vP.y) * (1.0 - clouds * 0.8); }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`
  });
  const sky = new THREE.Mesh(g, m); sky.renderOrder = -1; scene.add(sky);
  scene.userData.sky = sky;
}

// shared by every building, so the time of day can light the windows and tint the glass
const ATM_U = { top: { value: new THREE.Color(C.look.skyTop) }, hor: { value: new THREE.Color(C.look.fog) }, glow: { value: new THREE.Color(C.look.sunGlow) }, sdir: { value: SUN_DIR }, night: { value: C.look.night } };
// window shader for buildings
function windowMaterial(opts, curtain) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.defines = {}; if (curtain) m.defines.CURTAIN = 1; if (C.stone) m.defines.STONE = 1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTop = ATM_U.top;
    sh.uniforms.uHor = ATM_U.hor;
    sh.uniforms.uGlow = ATM_U.glow;
    sh.uniforms.uSdir = ATM_U.sdir;
    sh.uniforms.uNight = ATM_U.night;
    sh.uniforms.uLit = { value: new THREE.Color(C.look.winLit) };
    sh.uniforms.uGlass = { value: new THREE.Color(C.look.winGlass) };
    sh.uniforms.uWin = { value: new THREE.Vector3(opts.floor, opts.bay, opts.size) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vLP; varying vec3 vLN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vLN = normal;
        #ifdef USE_INSTANCING
          vLP = transformed;
        #else
          vLP = vec3(0.3, 0.5, 0.3); // landmark meshes are sized in metres: plain windows, no edge bands
        #endif
        vec4 wp4 = vec4(transformed,1.0); vec3 wn3 = normal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4;
          // exact inverse-transpose for rotated + non-uniformly scaled skyscraper instances
          mat3 imx = mat3(instanceMatrix);
          vec3 invS2 = vec3(1.0 / max(1e-5, dot(imx[0], imx[0])), 1.0 / max(1e-5, dot(imx[1], imx[1])), 1.0 / max(1e-5, dot(imx[2], imx[2])));
          wn3 = imx * (wn3 * invS2);
        #endif
        wp4 = modelMatrix * wp4; vWP = wp4.xyz; vWN = normalize(mat3(modelMatrix) * wn3);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN; varying vec3 vLP; varying vec3 vLN;
        uniform float uNight; uniform vec3 uLit; uniform vec3 uGlass; uniform vec3 uWin;
        uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uGlow; uniform vec3 uSdir;
        float hsh(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // facade detail: tangent-projected windows (zero distortion on angled towers), base AO, sills & stairwell columns
        vec3 nW = normalize(vWN); vec3 an = abs(nW);
        vec3 hT = normalize(vec3(-nW.z, 0.0, nW.x) + vec3(1e-5, 0.0, 0.0));
        float uu = dot(vWP, hT);
        float lu = abs(vLN.x) > 0.5 ? vLP.z : vLP.x;
        float vert = step(an.y, 0.5);
        float baseAO = mix(0.76, 1.0, smoothstep(0.0, 0.14, vLP.y));
        float fy = fract(vWP.y / uWin.x); float fx = fract(uu / uWin.y); float hw = uWin.z * 0.52;
        float edgeMask = smoothstep(0.49, 0.44, abs(lu));
        float win = step(0.5 - hw, fx) * step(fx, 0.5 + hw) * step(0.28, fy) * step(fy, 0.84) * vert * edgeMask;
        // Central vertical stairwell glass column (iconic Amman apartment architecture)
        float stairBay = step(abs(lu), 0.085) * vert * step(0.14, vLP.y) * step(vLP.y, 0.92);
        float stairWin = stairBay * step(0.12, fy) * step(fy, 0.92);
        win = max(win, stairWin);
        float frame = step(0.5 - hw - 0.04, fx) * step(fx, 0.5 + hw + 0.04) * step(0.24, fy) * step(fy, 0.88) * vert * (1.0 - win) * edgeMask;
        float sill = step(0.5 - hw - 0.07, fx) * step(fx, 0.5 + hw + 0.07) * step(0.18, fy) * step(fy, 0.24) * vert * edgeMask;
        float lintel = step(0.5 - hw - 0.05, fx) * step(fx, 0.5 + hw + 0.05) * step(0.84, fy) * step(fy, 0.90) * vert * edgeMask;
        float mullion = win * (step(abs(fx - 0.5), 0.018) + step(abs(fy - 0.58), 0.018));
        // Deep 3D recess shadow at top and left of window opening
        float recessShadow = win * (smoothstep(0.70, 0.84, fy) * 0.45 + smoothstep(0.5 - hw + 0.09, 0.5 - hw, fx) * 0.35);
        float slab = (step(fy, 0.055) + step(0.955, fy)) * vert;
        float cornice = step(0.91, vLP.y) * step(vLP.y, 0.96) * vert;
        vec3 cell = floor(vec3(uu / uWin.y, vWP.y / uWin.x, dot(floor(vWP.xz / 40.0), vec2(1.0, 7.0))));
        float rr = hsh(cell), r2 = hsh(cell + 3.1), r3 = hsh(cell + 5.7);
        float homey = step(diffuseColor.b + 0.015, diffuseColor.r);
        vec3 base = diffuseColor.rgb * (0.96 + 0.09 * hsh(vec3(cell.x, 0.0, cell.z)));
        #ifdef STONE
        // Brighten & warm Ma'an limestone (حجر معان) so Amman gleams in sunlight and sunset
        base = mix(base, vec3(0.97, 0.94, 0.87), 0.32 * homey);
        float near = 1.0 - smoothstep(35.0, 145.0, length(vViewPosition));
        float crs = vWP.y / 0.46; float row = floor(crs);
        float blk = fract((uu + 0.48 * mod(row, 2.0)) / 0.95);
        float hJoint = step(fract(crs), 0.075);
        float vJoint = step(blk, 0.04);
        float joint = max(hJoint, vJoint) * vert * (1.0 - win) * (1.0 - frame);
        float bevHi = step(0.91, fract(crs)) * vert * (1.0 - win);
        float tone = hsh(vec3(floor((uu + 0.48 * mod(row, 2.0)) / 0.95), row, 1.0));
        // Bossed stone texture (حجر طبزة) subtle relief
        base *= 1.0 - homey * near * (0.15 * joint + 0.06 * (tone - 0.5)) + homey * near * 0.06 * bevHi;
        #endif
        base *= 1.0 - 0.15 * slab;
        base = mix(base, base * 1.12 + 0.05, frame);
        base = mix(base, base * 1.18 + 0.07, sill + lintel * 0.6 + cornice * 0.7);
        // Sky reflection in residential windows
        vec3 Vres = normalize(cameraPosition - vWP);
        vec3 RfRes = reflect(-Vres, normalize(vWN));
        vec3 skyWin = mix(uHor, uTop, clamp(RfRes.y * 0.8 + 0.2, 0.0, 1.0));
        vec3 glass = mix(uGlass * (0.65 + 0.4 * rr), skyWin * 0.65, 0.42) + vec3(0.1, 0.13, 0.17) * smoothstep(0.28, 0.84, fy);
        glass *= (1.0 - recessShadow);
        glass = mix(glass, vec3(0.85, 0.83, 0.78), clamp(mullion, 0.0, 1.0) * 0.75);
        float shut = step(0.76, r2) * win * homey * (1.0 - stairWin);
        vec3 shutC = mix(vec3(0.86, 0.84, 0.78), vec3(0.52, 0.40, 0.28), step(0.5, r3)) * (0.86 + 0.14 * step(0.5, fract(fy * 16.0)));
        base = mix(base, glass, win * (1.0 - shut) * 0.94);
        base = mix(base, shutC, shut);
        // Ground-floor commercial shopfronts & awnings
        float isGround = step(vLP.y, 0.13) * step(0.02, vLP.y) * vert;
        float shopBay = isGround * step(0.14, fx) * step(fx, 0.86) * step(0.12, fy) * step(fy, 0.78);
        float shopAwning = isGround * step(0.10, fx) * step(fx, 0.90) * step(0.78, fy) * step(fy, 0.92);
        vec3 awningCol = mix(vec3(0.72, 0.16, 0.18), vec3(0.12, 0.42, 0.28), step(0.5, r3));
        base = mix(base, vec3(0.16, 0.20, 0.25), shopBay * 0.85);
        base = mix(base, awningCol, shopAwning * homey * 0.85);
        float ac = step(0.78, r3) * homey * vert * (1.0 - isGround) * step(0.5 + hw - 0.22, fx) * step(fx, 0.5 + hw + 0.02) * step(0.05, fy) * step(fy, 0.18);
        base = mix(base, vec3(0.90, 0.90, 0.88) * (0.8 + 0.2 * step(0.12, fy)), ac);
        float extraLit = 0.0;
        #ifdef CURTAIN
          // Dubai glass curtain wall: crisp aluminum mullions, spandrel bands, sky/sun fresnel mirror, and LED edge strips
          vec3 V = normalize(cameraPosition - vWP); vec3 Nw = normalize(vWN);
          vec3 Rf = reflect(-V, Nw);
          float sunRefl = pow(max(dot(Rf, uSdir), 0.0), 28.0);
          vec3 skyR = mix(uHor, uTop, 0.78 * smoothstep(-0.05, 0.9, Rf.y)) * (Rf.y < -0.05 ? 0.55 : 1.05) + uGlow * sunRefl * 0.85;
          float fres = 0.34 + 0.66 * pow(1.0 - max(dot(Nw, V), 0.0), 2.8);
          float mull = (step(0.955, fract(uu / 2.6)) + step(fract(uu / 2.6), 0.025)) * vert;
          float subMull = step(0.97, fract(uu / 1.3)) * vert * 0.5;
          float band = step(fract(vWP.y / uWin.x), 0.09) * vert;
          float mechFloor = step(0.91, fract(vWP.y / (uWin.x * 12.0))) * vert;
          float pane = hsh(vec3(floor(uu / 2.6), floor(vWP.y / uWin.x), cell.z + 9.0));
          float flr = floor(vWP.y / uWin.x);
          float panel = hsh(vec3(flr, cell.z, floor(uu / 28.0)));
          // Diagonal architectural exo-bracing on select towers
          float hasDiag = step(0.62, hsh(vec3(cell.z, 2.0, 7.0)));
          float diag = hasDiag * step(0.955, abs(fract((vWP.y + uu) / 18.0) - 0.5) * 2.0) * vert;
          float nearC = 1.0 - smoothstep(150.0, 850.0, length(vViewPosition));
          band *= nearC; mull = (mull + subMull) * nearC; diag *= nearC;
          base = diffuseColor.rgb * 0.44;
          base = mix(base, base * 0.55, band + mechFloor * 0.6);
          base = mix(base, vec3(0.80, 0.85, 0.90), clamp(mull * 0.58 + diag * 0.72, 0.0, 1.0));
          extraLit = 1.0;
          float roofT = 1.0 - vert;
          base = mix(base, diffuseColor.rgb * 0.78, roofT);
          vec3 nightGlass = vec3(0.11, 0.19, 0.32) * uNight;
          vec3 refl = (mix(skyR, diffuseColor.rgb * 1.28, 0.40) + nightGlass) * fres * (1.0 - mull * 0.32) * (1.0 - band * 0.42) * vert * (0.90 + 0.32 * pane * nearC + 0.14 * (1.0 - nearC));
          float ledEdge = (step(0.46, abs(lu)) + step(0.955, vLP.y) + step(abs(vLP.y - 0.88), 0.012)) * vert;
          vec3 ledAccent = mix(vec3(1.0, 0.80, 0.36), vec3(0.32, 0.84, 1.0), step(0.5, hsh(vec3(cell.z, 4.0, 1.0))));
        #endif
        diffuseColor.rgb = base * baseAO;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        #ifdef CURTAIN
          float officeOn = step(0.54, panel) * (1.0 - band) * (1.0 - mechFloor);
          vec3 officeCol = mix(uLit, vec3(0.78, 0.90, 1.0), step(0.58, pane));
          totalEmissiveRadiance += refl * 0.56 * baseAO + officeOn * uNight * officeCol * (0.52 + 0.35 * pane) * vert + ledEdge * uNight * ledAccent * 1.1;
        #else
          float winOn = win * (1.0 - shut) * step(0.38, rr);
          float stairOn = stairWin * 0.85;
          float shopOn = shopBay * step(0.3, r2) * 0.9;
          vec3 warmRoom = mix(uLit, vec3(1.0, 0.93, 0.82), step(0.65, r3));
          totalEmissiveRadiance += max(winOn, max(stairOn, shopOn)) * uNight * warmRoom * (0.68 + 0.62 * hsh(cell + 1.7));
        #endif`);
  };
  return m;
}

// ---------- canvas textures ----------
// lots of tiny dots blended straight into the pixels; one fillRect per dot is slow on phones.
// o.cols: the two dot colors, o.p: share of the first, o.a / o.sx / o.sy: [base, random extra]
function grain(g, w, h, n, o) {
  const cols = o.cols || [[0, 0, 0], [255, 255, 255]], p = o.p || 0.5, sx = o.sx || [1.5, 0], sy = o.sy || [1.5, 0];
  const img = g.getImageData(0, 0, w, h), d = img.data;
  // a fractional size rounds up or down at random, so dots average the size asked for
  const size = (s) => Math.max(1, Math.floor(s[0] + Math.random() * s[1] + Math.random()));
  for (let i = 0; i < n; i++) {
    const c = Math.random() < p ? cols[0] : cols[1], a = o.a[0] + Math.random() * o.a[1];
    const x0 = Math.floor(Math.random() * w), y0 = Math.floor(Math.random() * h);
    const x1 = Math.min(w, x0 + size(sx)), y1 = Math.min(h, y0 + size(sy));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const k = (y * w + x) * 4; d[k] += (c[0] - d[k]) * a; d[k + 1] += (c[1] - d[k + 1]) * a; d[k + 2] += (c[2] - d[k + 2]) * a;
    }
  }
  g.putImageData(img, 0, 0);
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const FONT_AR = "'Lalezar', 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
// the font for the local line of a road sign: Lalezar for Arabic script, the Bengali and Devanagari faces for the rest
const FONT_SIGN = SIGN_DIR === 'rtl' ? FONT_AR : "'Noto Sans Bengali', 'Noto Sans Devanagari', 'Hind Siliguri', 'Mukta', " + FONT_BODY;
const SIGN_WT = SIGN_DIR === 'rtl' ? '' : '700';

// ---------- road ----------
let roadMat = null;
function buildRoad() {
  // one tile covers both carriageways across and 32 m along the road
  const roadTex = canvasTex(1024, 1024, (g, w, h) => {
    const px = (d) => w / 2 + (d / HW) * (w / 2), PM = h / 32;
    g.fillStyle = C.look.asphalt; g.fillRect(0, 0, w, h);
    // big soft patches so it never looks like a flat color
    for (let i = 0; i < 180; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 90, dark = Math.random() < 0.55;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, dark ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.055)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; for (const dy of [-h, 0, h]) g.fillRect(x - r, y - r + dy, r * 2, r * 2);
    }
    // fine aggregate mineral grain
    grain(g, w, h, 85000, { p: 0.52, a: [0.045, 0.075], sx: [1, 1.5], sy: [1, 1.5] });
    // worn tyre tracks in every lane, plus an oily streak down the middle
    for (const sgn of [-1, 1]) for (let i = 0; i < LANES; i++) {
      const c = sgn * (MED + SH + LW * (i + 0.5));
      for (const off of [-0.85, 0.85]) { const x = px(c + off * sgn); const gr = g.createLinearGradient(x - 16, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.04)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 16, 0, 32, h); }
      const x = px(c); const gr = g.createLinearGradient(x - 12, 0, x + 12, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(12,10,8,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 12, 0, 24, h);
    }
    // tar repair seams and subtle cracks
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.06 + Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 80, 18 + Math.random() * 65); }
    g.strokeStyle = 'rgba(0,0,0,0.26)'; g.lineWidth = 1.3;
    for (let i = 0; i < 20; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 30; y += 6 + Math.random() * 18; g.lineTo(x, y); } g.stroke(); }
    // median strip + painted black/yellow highway curb blocks
    g.fillStyle = C.look.median; g.fillRect(px(-MED), 0, px(MED) - px(-MED), h);
    const curbW = 0.22 / HW * (w / 2);
    for (const sgn of [-1, 1]) {
      const cx = px(sgn * (MED + 0.12)) - curbW / 2;
      for (let y = 0; y < h; y += 2 * PM) {
        g.fillStyle = (Math.floor(y / (2 * PM)) % 2 === 0) ? '#e5b822' : '#222428';
        g.fillRect(cx, y, curbW, 2 * PM);
      }
    }
    // paint: solid edge lines, long lane dashes, plus glowing cat's-eye reflectors
    const paint = (col, x, y, wd, ht) => { g.fillStyle = col; g.fillRect(x, y, wd, ht); g.fillStyle = 'rgba(0,0,0,0.1)'; for (let k = 0; k < ht / 6; k++) g.fillRect(x + Math.random() * wd, y + Math.random() * ht, 2, 2); };
    for (const sgn of [-1, 1]) {
      paint(C.look.lineMedian || '#f5b82e', Math.min(px(sgn * (MED + 0.35)), px(sgn * (MED + 0.55))), 0, 0.20 / HW * (w / 2), h);
      paint(C.look.lineEdge, Math.min(px(sgn * (MED + CW - 0.35)), px(sgn * (MED + CW - 0.55))), 0, 0.20 / HW * (w / 2), h);
    }
    for (const sgn of [-1, 1]) for (let i = 1; i < LANES; i++) {
      const x = px(sgn * (MED + SH + LW * i));
      for (let y = 0; y < h; y += 16 * PM) {
        paint(C.look.lineLane, x - 3.5, y, 7, 5.5 * PM);
        // Cat's eye road stud between dashes
        const cy = (y + 10.5 * PM) % h;
        g.fillStyle = 'rgba(255, 235, 160, 0.95)';
        g.fillRect(x - 3, cy - 3, 6, 6);
      }
    }
  }, true);
  const pos = [], uv = [], idx = [];
  const o = {};
  for (let i = 0; i <= N; i++) {
    curveAt(i * ds, 0, o);
    for (const side of [-1, 1]) {
      const lat = side * (HW + 0.5);
      pos.push(o.x - o.tz * lat, o.y, o.z + o.tx * lat);
      uv.push(side < 0 ? 0 : 1, (i * ds) / 32);
    }
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  roadTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.58, metalness: 0.14, envMapIntensity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const roadMesh = new THREE.Mesh(g, roadMat); roadMesh.receiveShadow = true; scene.add(roadMesh);

  // concrete jersey barriers: [lat center, base width, height]; 4 m blocks with a joint and reflector tabs
  const barTex = canvasTex(256, 256, (g, w, h) => {
    const c = new THREE.Color(C.look.barrier); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h);
    grain(g, w, h, 9000, { a: [0.03, 0.05] });
    for (const [a, b] of [[0, 0.22], [1, 0.78]]) { const gr = g.createLinearGradient(a * w, 0, b * w, 0); gr.addColorStop(0, 'rgba(40,30,20,0.38)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(Math.min(a, b) * w, 0, Math.abs(b - a) * w, h); }
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(w * 0.44, 0, w * 0.12, h);
    g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(0, 0, w, 4); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(0, 4, w, 2);
    // amber/red barrier reflector tab
    g.fillStyle = '#ffae19'; g.fillRect(w * 0.34, h * 0.45, 8, 18); g.fillRect(w * 0.62, h * 0.45, 8, 18);
  }, true);
  const barMat = new THREE.MeshLambertMaterial({ map: barTex });
  for (const [lc, bw, hgt] of [[0, 0.62, 0.95], [-(HW + 0.3), 0.58, 0.9], [HW + 0.3, 0.58, 0.9]]) {
    const prof = [[-0.5, -0.3], [-0.5, 0.08], [-0.27, 0.33], [-0.14, hgt], [0.14, hgt], [0.27, 0.33], [0.5, 0.08], [0.5, -0.3]].map(([x, y]) => [x * bw, y]);
    const lens = [0]; for (let k = 1; k < prof.length; k++) lens.push(lens[k - 1] + Math.hypot(prof[k][0] - prof[k - 1][0], prof[k][1] - prof[k - 1][1]));
    const tot = lens[lens.length - 1], np = prof.length;
    // cut into pieces about 500 m long, so the camera and the shadow pass skip the parts they can't see
    const piece = Math.max(1, Math.round(500 / ds));
    for (let i0 = 0; i0 < N; i0 += piece) {
      const i1 = Math.min(N, i0 + piece), P = [], U = [], I = [];
      for (let i = i0; i <= i1; i++) {
        curveAt(i * ds, 0, o);
        for (let k = 0; k < np; k++) { const l = lc + prof[k][0]; P.push(o.x - o.tz * l, o.y + prof[k][1], o.z + o.tx * l); U.push(lens[k] / tot, (i * ds) / 4); }
        if (i < i1 && !(lc && (inBay(i * ds) || inBay((i + 1) * ds)))) for (let k = 0; k < np - 1; k++) { const a = (i - i0) * np + k, b = a + np; I.push(a, b, a + 1, a + 1, b, b + 1); }
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); bg.setIndex(I); bg.computeVertexNormals();
      const wm = new THREE.Mesh(bg, barMat); wm.receiveShadow = true; wm.castShadow = true; scene.add(wm);
    }
  }
  barMat.side = THREE.DoubleSide;
}

// ---------- terrain ----------
let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
for (let i = 0; i < N; i++) { minX = Math.min(minX, PX[i]); maxX = Math.max(maxX, PX[i]); minZ = Math.min(minZ, PZ[i]); maxZ = Math.max(maxZ, PZ[i]); }
const coast = C.coast ? C.coast.map((p) => geo(p[0], p[1])) : null;
function seaDist(x, z) { // positive inland, negative at sea (sea on the left of the coast line)
  if (!coast) return 1e9;
  let best = 1e18, sgn = 1;
  for (let i = 0; i < coast.length - 1; i++) {
    const [ax, az] = coast[i], [bx, bz] = coast[i + 1];
    const vx = bx - ax, vz = bz - az; const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1);
    const px = ax + vx * t, pz = az + vz * t; const d = (x - px) ** 2 + (z - pz) ** 2;
    if (d < best) { best = d; sgn = Math.sign(vx * (z - az) - vz * (x - ax)) || 1; }
  }
  return Math.sqrt(best) * sgn;
}
function groundH(x, z, nr0, sd0) {
  const nr = nr0 || nearestRoad(x, z);
  let h = terrainH(x, z);
  const sd = sd0 != null ? sd0 : (coast ? seaDist(x, z) : 1e9);
  if (coast && sd < 0) h = Math.max(-6, sd * 0.08);
  if (nr.i >= 0) {
    const ry = PY[nr.i] - (C.hills ? 4 : 0.3);
    const b = smooth(HW + 20, HW + 160, nr.d);
    h = ry + (h - ry) * b;
    h = Math.min(h, ry + Math.max(0, nr.d - HW - 8) * 0.15);
  }
  // Amman's roads run along the valleys with the hills climbing away on both sides
  if (C.valley) h += C.valley * (nr.i >= 0 ? smooth(HW + 25, HW + 115, nr.d) : 1);
  return h;
}
function buildTerrain() {
  const pad = 2600;
  const w = maxX - minX + pad * 2, d = maxZ - minZ + pad * 2;
  const seg = Math.min(320, Math.ceil(Math.max(w, d) / 40));
  const g = new THREE.PlaneGeometry(w, d, seg, seg); g.rotateX(-Math.PI / 2);
  g.translate((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
  const p = g.attributes.position; const cols = new Float32Array(p.count * 3); const c = new THREE.Color();
  const cA = new THREE.Color(C.look.ground[0]), cB = new THREE.Color(C.look.ground[1]), cU = new THREE.Color(C.look.ground[2]), cS = new THREE.Color(C.look.sand || C.look.ground[1]);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const nr = nearestRoad(x, z);
    const sd = coast ? seaDist(x, z) : 1e9;
    const h = groundH(x, z, nr, sd); p.setY(i, h);
    const n = 0.5 + 0.5 * Math.sin(x / 210 + Math.cos(z / 170) * 2) * Math.cos(z / 260);
    c.copy(cA).lerp(cB, n);
    if (nr.d < 400) c.lerp(cU, 0.55 * (1 - nr.d / 400));
    if (coast && sd < 160) c.lerp(cS, smooth(160, 20, sd));
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  // subtle tiled mineral micro-grain so hills and desert shoulders read as tactile earth instead of flat plastic
  const groundTex = canvasTex(256, 256, (ct, gw, gh) => {
    ct.fillStyle = '#ffffff'; ct.fillRect(0, 0, gw, gh);
    grain(ct, gw, gh, 26000, { p: 0.5, cols: [[195, 188, 175], [255, 252, 245]], a: [0.16, 0.18], sx: [1.5, 2], sy: [1.5, 2] });
  }, true);
  groundTex.repeat.set(Math.max(16, Math.round(w / 90)), Math.max(16, Math.round(d / 90)));
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: groundTex })); ground.receiveShadow = true; scene.add(ground);
  if (coast) {
    // many small tiles and a push away from the camera: one huge flat sheet loses depth precision far from the middle and shows through the road
    const wg = new THREE.PlaneGeometry(w + 30000, d + 30000, 48, 48); wg.rotateX(-Math.PI / 2);
    const wm = new THREE.MeshPhongMaterial({ color: C.look.sea, shininess: 90, specular: 0x667788, transparent: true, opacity: 0.94, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 });
    const water = new THREE.Mesh(wg, wm); water.position.set((minX + maxX) / 2, -0.8, (minZ + maxZ) / 2); scene.add(water);
  }
}

// ---------- merged colored geometry ----------
function mergeParts(parts, grouped) {
  const pos = [], nor = [], col = [], groups = [];
  if (grouped) parts = parts.slice().sort((a, b) => (a.m || 0) - (b.m || 0));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (const p of parts) {
    let g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
    e.set(p.rx || 0, p.ry || 0, p.rz || 0); q.setFromEuler(e);
    m.compose(new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0), q, new THREE.Vector3(p.sx || 1, p.sy || 1, p.sz || 1));
    g.applyMatrix4(m);
    c.set(p.c);
    const pa = g.attributes.position, na = g.attributes.normal;
    if (grouped) { const last = groups[groups.length - 1], m = p.m || 0; if (last && last.m === m) last.n += pa.count; else groups.push({ m, s: pos.length / 3, n: pa.count }); }
    for (let i = 0; i < pa.count; i++) { pos.push(pa.getX(i), pa.getY(i), pa.getZ(i)); nor.push(na.getX(i), na.getY(i), na.getZ(i)); col.push(c.r, c.g, c.b); }
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  for (const gr of groups) g.addGroup(gr.s, gr.n, gr.m);
  g.computeBoundingSphere();
  return g;
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
// roundRect is missing on Safari before 16 and Firefox before 112
const rrect = (g, x, y, w, h, r) => { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const CYL = (rt, rb, h, s) => new THREE.CylinderGeometry(rt, rb, h, s || 8);
const BALL_G = new THREE.SphereGeometry(1, 12, 9);
const box = (c, x, y, z, sx, sy, sz, extra) => Object.assign({ g: BOX, c, x, y, z, sx, sy, sz }, extra || {});

// ---------- vehicles ----------
const GLASS = 0x141e28, TIRE = 0x141517, SIDEWALL = 0x1c1e22, RIM = 0xd2d6dc, ROTOR = 0x868c94, CALIPER = 0xd92626, TAIL = 0xff2216, HEAD = 0xfff8e7, TRIM = 0x181a1d, CHROME = 0xe4e8ec;
const TIRE_G = CYL(1, 1, 0.26, 24), TREAD_G = CYL(1.01, 1.01, 0.21, 24), RIM_G = CYL(1, 1, 0.27, 20), ROTOR_G = CYL(1, 1, 0.06, 16), HUB_G = CYL(1, 1, 0.14, 14), CAP_G = CYL(1, 1, 0.06, 14);
function wheelPartsAt(x, y, z, r, xx, zx, out) {
  // Beveled tire shoulder + tread band
  out.push({ g: TIRE_G, c: SIDEWALL, x, y, z, rz: Math.PI / 2, sx: r * 0.96, sy: 1, sz: r * 0.96 });
  out.push({ g: TREAD_G, c: TIRE, x, y, z, rz: Math.PI / 2, sx: r, sy: 1, sz: r });
  // Deep-dish alloy barrel + recessed inner brake well (kept inward so spokes, rotors & red calipers stay fully exposed)
  out.push({ g: RIM_G, c: RIM, x: x + xx * 0.012, y, z, rz: Math.PI / 2, sx: r * 0.70, sy: 1, sz: r * 0.70 });
  out.push({ g: HUB_G, c: 0x15171b, x: x - xx * 0.025, y, z, rz: Math.PI / 2, sx: r * 0.62, sy: 1, sz: r * 0.62 });
  // Ventilated steel brake rotor + red performance brake caliper
  out.push({ g: ROTOR_G, c: ROTOR, x: x + xx * 0.048, y, z, rz: Math.PI / 2, sx: r * 0.48, sy: 1, sz: r * 0.48 });
  out.push(box(CALIPER, x + xx * 0.075, y + r * 0.14, z - zx * r * 0.26, 0.065, r * 0.34, r * 0.22, { rx: zx * 0.25 }));
  // 5 twin-spoke (10-spoke) machined alloy pattern seated cleanly in front of the rotor
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * Math.PI * 2;
    for (const da of [-0.09, 0.09]) {
      const ak = a + da;
      out.push({ g: BOX, c: RIM, x: x + xx * 0.118, y: y + Math.sin(ak) * r * 0.32, z: z + Math.cos(ak) * r * 0.32, rx: -ak, sx: 0.028, sy: r * 0.068, sz: r * 0.56 });
    }
  }
  // Chrome center cap + dark lug center
  out.push({ g: CAP_G, c: CHROME, x: x + xx * 0.122, y, z, rz: Math.PI / 2, sx: r * 0.17, sy: 1, sz: r * 0.17 });
  out.push({ g: CAP_G, c: 0x111315, x: x + xx * 0.132, y, z, rz: Math.PI / 2, sx: r * 0.075, sy: 1, sz: r * 0.075 });
}
function wheels(len, wid, r, out, axle, skip) {
  const pos = [];
  for (const zx of [-1, 1]) for (const xx of [-1, 1]) {
    const z = zx * len * (axle || 0.31), x = xx * wid / 2;
    pos.push({ x, y: r, z, r, xx, zx });
    if (!skip) wheelPartsAt(x, r, z, r, xx, zx, out);
  }
  return pos;
}
const wheelGeoCache = new Map();
function singleWheelGeo(r, xx, zx) {
  const key = r.toFixed(3) + ':' + xx + ':' + zx;
  if (!wheelGeoCache.has(key)) {
    const pts = [];
    wheelPartsAt(0, 0, 0, r, xx, zx, pts);
    for (const p of pts) p.m = finishOf(p.c, []);
    wheelGeoCache.set(key, mergeParts(pts, true));
  }
  return wheelGeoCache.get(key);
}
// Crease-aware vertex normal welding for smooth Phong shading across curved 3D car panels
function smoothNormals(g, cosThresh = 0.42) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  const buckets = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 250)},${Math.round(p.getY(i) * 250)},${Math.round(p.getZ(i) * 250)}`;
    let b = buckets.get(k); if (!b) { b = []; buckets.set(k, b); }
    b.push(i);
  }
  const out = new Float32Array(n.array.length);
  for (const b of buckets.values()) {
    for (let i = 0; i < b.length; i++) {
      const ia = b[i], nx = n.getX(ia), ny = n.getY(ia), nz = n.getZ(ia);
      let sx = nx, sy = ny, sz = nz;
      for (let j = 0; j < b.length; j++) {
        if (i === j) continue;
        const ib = b[j], bx = n.getX(ib), by = n.getY(ib), bz = n.getZ(ib);
        if (nx * bx + ny * by + nz * bz > cosThresh) { sx += bx; sy += by; sz += bz; }
      }
      const l = Math.hypot(sx, sy, sz) || 1;
      out[ia * 3] = sx / l; out[ia * 3 + 1] = sy / l; out[ia * 3 + 2] = sz / l;
    }
  }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(out, 3));
  return g;
}
// side profile (u along length, front at -len/2; v up) extruded across the width with 3D span subdivisions.
// a point is [u, v]; ['q', cu, cv, u, v] is a curve; ['arc', cu, cv, r, a0, a1] cuts a wheel arch
const profCache = new Map();
// carLite builds the far-away version of a car: fewer curve points and rings
let carLite = false;
function extrudeProfile(pts, width, bevel, seg) {
  const key = JSON.stringify(pts) + width + bevel + seg + carLite;
  if (profCache.has(key)) return profCache.get(key);
  const sh = new THREE.Shape();
  pts.forEach((p, i) => {
    if (p[0] === 'q') sh.quadraticCurveTo(p[1], p[2], p[3], p[4]);
    else if (p[0] === 'arc') sh.absarc(p[1], p[2], p[3], p[4], p[5], true);
    else if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]);
  });
  const bv = bevel || 0;
  const g = new THREE.ExtrudeGeometry(sh, { depth: width - bv * 2, steps: carLite ? 2 : 4, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: Math.min(carLite ? 1 : 2, seg || 3), curveSegments: carLite ? 4 : 7 });
  // (x, y, z) -> (-(z - w/2), y, x): length along z, width along x
  const m = new THREE.Matrix4().set(0, 0, -1, (width - bv * 2) / 2, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1);
  g.applyMatrix4(m); smoothNormals(g, 0.42);
  profCache.set(key, g); return g;
}
// pull the sides in as they rise, and crown the roof/windshield across the width
function taper(g, y0, y1, k, wid) {
  const t = g.clone(), p = t.attributes.position;
  const hw = (wid || 1.6) * 0.5;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const f = clamp((y - y0) / (y1 - y0), 0, 1);
    const nx = clamp(x / hw, -1, 1);
    p.setX(i, x * (1 - k * f * f));
    // Crown roof and windshield slightly higher along the centerline
    p.setY(i, y + 0.032 * f * (1 - nx * nx));
    // Sweep outer edges of windshield/rear glass slightly inward in plan view
    p.setZ(i, z + Math.sign(z) * 0.038 * nx * nx * (1 - f * 0.45));
  }
  return smoothNormals(t, 0.42);
}
// Position a side-profile extruded part (like an A/B/C pillar or wheel arch flare) flush along the tapered side of the car
function placeSidePart(g, s, halfW, y0, y1, k) {
  const t = g.clone(), p = t.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const f = y1 > y0 ? clamp((y - y0) / (y1 - y0), 0, 1) : 0;
    p.setX(i, x + s * halfW * (1 - k * f * f));
  }
  return smoothNormals(t, 0.42);
}
// 3D compound-curve automotive body sculpting: plan-view nose/tail rounding, crowned hood/deck, coke-bottle doors & flared wheel-arch blisters
function sculptBody(g, len, wid, y0, top, r, fw, rw, ra) {
  const t = g.clone(), p = t.attributes.position;
  const hw = wid * 0.5, hl = len * 0.5;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = clamp(x / hw, -1, 1), ax = Math.abs(nx);
    const fy = clamp((y - y0) / (top - y0 + 0.08), 0, 1);
    // 1. Vertical tumblehome + crisp shoulder character crease just below beltline
    const belly = Math.sin(fy * Math.PI) * 0.042;
    const tumble = fy > 0.65 ? Math.pow((fy - 0.65) / 0.35, 1.6) * 0.092 : 0;
    const crease = Math.exp(-Math.pow((fy - 0.78) / 0.08, 2)) * 0.018;
    x *= (1 + belly - tumble + crease);
    // 2. Plan-view tapering & corner sweep (center stays at z=f and z=b so front grille/lights sit cleanly in front)
    const fFront = clamp((-z - hl * 0.35) / (hl * 0.65), 0, 1);
    const fRear = clamp((z - hl * 0.38) / (hl * 0.62), 0, 1);
    x *= (1 - 0.105 * fFront * fFront - 0.072 * fRear * fRear);
    if (z < -hl * 0.42) z += 0.068 * fFront * ax * ax;
    if (z > hl * 0.42) z -= 0.048 * fRear * ax * ax;
    // 3. Crowned hood & trunk deck across X
    if (fy > 0.72) y += 0.034 * ((fy - 0.72) / 0.28) * (1 - ax * ax);
    // 4. Muscular 3D fender blisters around front & rear wheel arches
    for (const wz of [fw, rw]) {
      const dz = z - wz, dy = y - r;
      const dist = Math.hypot(dz, dy);
      if (dist < ra + 0.30 && dist > ra - 0.04 && ax > 0.62) {
        const ring = Math.sin(clamp((dist - (ra - 0.02)) / 0.30, 0, 1) * Math.PI);
        x += Math.sign(x) * 0.042 * ring * ((ax - 0.62) / 0.38);
      }
    }
    p.setXYZ(i, x, y, z);
  }
  return smoothNormals(t, 0.38);
}
const SHAPES = {
  sedan: { len: 4.64, wid: 1.84, y0: 0.28, bh: 0.72, hood: 1.26, trunk: 0.94, ws: 0.80, rs: 0.66, roof: 0.60, r: 0.34, nose: 0.22 },
  sports: { len: 4.54, wid: 1.98, y0: 0.19, bh: 0.56, hood: 1.38, trunk: 0.52, ws: 1.06, rs: 1.28, roof: 0.46, r: 0.35, nose: 0.32 },
  bmw: { len: 4.71, wid: 1.83, y0: 0.24, bh: 0.66, hood: 1.42, trunk: 0.86, ws: 0.92, rs: 0.80, roof: 0.56, r: 0.34, nose: 0.20 },
  hatch: { len: 4.58, wid: 1.82, y0: 0.28, bh: 0.69, hood: 1.16, trunk: 0.52, ws: 0.88, rs: 0.96, roof: 0.58, r: 0.33, nose: 0.24 },
  suv: { len: 5.05, wid: 2.02, y0: 0.42, bh: 0.94, hood: 1.24, trunk: 0.22, ws: 0.64, rs: 0.28, roof: 0.80, r: 0.43, nose: 0.10 },
  pickup: { len: 5.35, wid: 1.92, y0: 0.42, bh: 0.84, hood: 1.32, trunk: 2.02, ws: 0.58, rs: 0.14, roof: 0.74, r: 0.41, nose: 0.12 }
};
function shapedCar(kind, body, roofCol, P, noWheels) {
  const S = SHAPES[kind];
  const { len, wid, y0, bh, hood, trunk, ws, rs, roof, r, nose } = S;
  const f = -len / 2, b = len / 2, top = y0 + bh, axle = kind === 'pickup' ? 0.32 : 0.305;
  const lo = y0 + 0.05, ra = r + 0.065;
  const arch = (wz) => { const s = clamp((lo - r) / ra, -0.99, 0.99), a = Math.asin(s); return ['arc', wz, r, ra, Math.PI - a, a]; };
  const archX = (wz) => Math.sqrt(ra * ra - (lo - r) ** 2);
  const fw = -len * axle, rw = len * axle;
  const ge = b - trunk, gb = f + hood;
  const deck = Math.min(ge + 0.12, b - 0.28);
  const lower = [
    [f + 0.24, lo], [fw - archX(fw), lo], arch(fw), [rw - archX(rw), lo], arch(rw), [b - 0.22, lo],
    ['q', b + 0.03, lo, b, lo + 0.26], [b, top - 0.18],
    ['q', b + 0.02, top + 0.02, b - 0.26, top + 0.04], [deck, top + 0.065],
    [gb, top + 0.08],
    ['q', f + nose + 0.48, top + 0.065, f + 0.14, top - 0.09 - nose * 0.28],
    ['q', f - 0.04, top - 0.24 - nose * 0.28, f, lo + 0.26], ['q', f, lo, f + 0.24, lo]
  ];
  P.push({ g: sculptBody(extrudeProfile(lower, wid, 0.075, 4), len, wid, y0, top, r, fw, rw, ra), c: body });
  // Dark chassis pan & wheel-well liners so you never see through the arches
  P.push(box(0x0c0d0f, 0, y0 + 0.12, 0, wid - 0.36, 0.36, len - 0.52));
  // Sculpted side skirts / rocker panels between front and rear wheels
  const skirtL = (rw - fw) - ra * 2.05;
  for (const s of [-1, 1]) {
    P.push(box(kind === 'suv' || kind === 'pickup' ? TRIM : body, s * (wid * 0.48), lo + 0.055, (fw + rw) / 2, 0.06, 0.10, skirtL));
    P.push(box(TRIM, s * (wid * 0.485), lo + 0.02, (fw + rw) / 2, 0.05, 0.035, skirtL));
    if (kind === 'suv' || kind === 'pickup') {
      // Side step running boards with brushed aluminum step pad
      P.push(box(0x282c32, s * (wid * 0.505), lo - 0.01, (fw + rw) / 2, 0.11, 0.04, skirtL * 0.94));
      P.push(box(CHROME, s * (wid * 0.515), lo + 0.012, (fw + rw) / 2, 0.06, 0.012, skirtL * 0.88));
    }
  }
  // Seamless continuous 3D Wheel-Arch Fender Lips around all 4 wheels
  const archOut = ra + 0.055, archIn = ra - 0.005;
  const a0 = Math.asin(clamp((lo - r) / archOut, -0.95, 0.95));
  for (const wz of [fw, rw]) {
    const smoothLip = [[wz - Math.cos(a0) * archIn, lo], ['arc', wz, r, archIn, Math.PI - a0, a0]];
    for (let k = 0; k <= 12; k++) {
      const ang = a0 + (k / 12) * (Math.PI - 2 * a0);
      smoothLip.push([wz + Math.cos(ang) * archOut, r + Math.sin(ang) * archOut]);
    }
    const lipGeo = extrudeProfile(smoothLip, 0.055, 0.012, 2);
    const archCol = (kind === 'suv' || kind === 'pickup') ? TRIM : body;
    for (const s of [-1, 1]) {
      P.push({ g: placeSidePart(lipGeo, s, wid * 0.482, lo, r + archOut, 0.02), c: archCol });
    }
  }
  // Greenhouse glass + 3D interior cabin (dashboard, steering wheel, seats & headrests)
  const gy = top + 0.055, ry = top + roof;
  const green = [[gb, gy], [ge + 0.02, gy], ['q', ge - rs * 0.25, ry - 0.02, ge - rs, ry], ['q', (gb + ws + ge - rs) / 2, ry + 0.055, gb + ws, ry], ['q', gb + ws * 0.35, ry - 0.075, gb, gy]];
  const gw = wid * 0.89;
  P.push({ g: taper(extrudeProfile(green, gw, 0.04, 3), gy, ry, 0.23, gw), c: GLASS });
  // Interior dashboard cowl + seats silhouette inside cabin
  const bz = (gb + ws + ge - rs) / 2;
  P.push(box(0x1f2328, 0, top + 0.14, gb + 0.38, wid * 0.72, 0.18, 0.42));
  for (const s of [-1, 1]) {
    P.push(box(0x22262c, s * wid * 0.21, top + 0.22, bz - 0.08, 0.38, 0.36, 0.22, { rx: 0.18 }));
    P.push(box(0x282d34, s * wid * 0.21, top + 0.46, bz - 0.04, 0.22, 0.15, 0.11));
  }
  // Windshield wipers at base of windshield
  for (const s of [-0.22, 0.18]) P.push(box(0x121417, s * wid, top + 0.085, gb + 0.06, wid * 0.34, 0.018, 0.025, { ry: 0.12 }));

  // Painted roof skin over the glass + flush 3D A-pillars, B-pillars, C-pillars & roof cant-rails
  const roofPts = [[gb + ws * 0.90, ry - 0.025], [ge - rs * 0.88, ry - 0.025], ['q', ge - rs * 0.94, ry + 0.025, ge - rs - 0.02, ry + 0.03], ['q', (gb + ws + ge - rs) / 2, ry + 0.08, gb + ws + 0.02, ry + 0.03], ['q', gb + ws * 0.86, ry + 0.025, gb + ws * 0.90, ry - 0.025]];
  const roofTopW = gw * (1 - 0.23) * 0.98;
  P.push({ g: extrudeProfile(roofPts, roofTopW, 0.03, 3), c: roofCol });
  // Shark-fin roof antenna
  if (kind !== 'pickup') P.push(box(roofCol, 0, ry + 0.065, ge - rs - 0.14, 0.04, 0.075, 0.16, { rx: -0.35 }));
  // Flush 3D A-pillars, B-pillars & C-pillars extruded in exact side profile coordinates and tapered with the cabin
  const aPilG = extrudeProfile([[gb - 0.02, gy], [gb + 0.09, gy], ['q', gb + ws * 0.42, ry - 0.08, gb + ws + 0.08, ry], [gb + ws - 0.01, ry], ['q', gb + ws * 0.35, ry - 0.075, gb - 0.02, gy]], 0.055, 0.012, 2);
  const bPilG = extrudeProfile([[bz + 0.02, gy], [bz + 0.13, gy], [bz + 0.11, ry - 0.01], [bz + 0.01, ry - 0.01]], 0.04, 0.008, 2);
  const cPilG = extrudeProfile([[ge - 0.11, gy], [ge + 0.03, gy], ['q', ge - rs * 0.24, ry - 0.01, ge - rs + 0.02, ry], [ge - rs - 0.10, ry], ['q', ge - rs * 0.32, ry - 0.04, ge - 0.11, gy]], 0.055, 0.012, 2);
  for (const s of [-1, 1]) {
    P.push({ g: placeSidePart(aPilG, s, gw * 0.478, gy, ry, 0.23), c: body });
    P.push({ g: placeSidePart(bPilG, s, gw * 0.482, gy, ry, 0.23), c: TRIM });
    P.push({ g: placeSidePart(cPilG, s, gw * 0.478, gy, ry, 0.23), c: roofCol });
  }

  // Front Fascia: prominent 3D slatted radiator grille, chrome surround, emblem badge, lower splitter & fog intakes
  const fZ = f - 0.012;
  const grY = top - bh * 0.36, grH = bh * 0.32, grW = wid * (kind === 'suv' ? 0.50 : 0.44);
  P.push(box(TRIM, 0, lo + 0.07, fZ + 0.04, wid * 0.88, 0.12, 0.14)); // front lower bumper splitter lip
  P.push(box(0x0b0d10, 0, lo + 0.13, fZ - 0.005, wid * 0.50, 0.11, 0.04)); // lower center air intake
  for (const s of [-1, 1]) {
    // Corner fog-light air intakes + chrome fog bezel
    P.push(box(0x0b0d10, s * wid * 0.34, lo + 0.14, fZ + 0.025, wid * 0.15, 0.11, 0.04, { ry: s * 0.16 }));
    P.push(box(CHROME, s * wid * 0.34, lo + 0.14, fZ + 0.015, wid * 0.13, 0.022, 0.03, { ry: s * 0.16 }));
  }
  if (kind === 'bmw') {
    // Twin kidney grilles with chrome rims and slats, and the round blue and white badge on the hood
    const kW = wid * 0.15, kH = grH * 1.15, kY = grY + grH * 0.05;
    for (const s of [-1, 1]) {
      const kx = s * (kW / 2 + 0.03);
      P.push(box(0x07090b, kx, kY, fZ - 0.014, kW, kH, 0.04));
      P.push(box(CHROME, kx, kY + kH / 2, fZ - 0.024, kW + 0.03, 0.024, 0.035));
      P.push(box(CHROME, kx, kY - kH / 2, fZ - 0.024, kW + 0.03, 0.024, 0.035));
      for (const e of [-1, 1]) P.push(box(CHROME, kx + e * kW / 2, kY, fZ - 0.024, 0.024, kH, 0.035));
      for (let k = -2; k <= 2; k++) P.push(box(0x2a2e33, kx + k * kW * 0.18, kY, fZ - 0.022, 0.012, kH * 0.9, 0.03));
    }
    const bz0 = f + 0.2, by = top + 0.02;
    P.push({ g: HUB_G, c: CHROME, x: 0, y: by, z: bz0, sx: 0.07, sy: 0.02, sz: 0.07 });
    P.push({ g: HUB_G, c: 0x111317, x: 0, y: by + 0.006, z: bz0, sx: 0.058, sy: 0.02, sz: 0.058 });
    for (const [dx, dz, c] of [[-1, -1, 0x1c69d4], [1, 1, 0x1c69d4], [1, -1, 0xf4f6f8], [-1, 1, 0xf4f6f8]]) {
      P.push(box(c, dx * 0.017, by + 0.012, bz0 + dz * 0.017, 0.032, 0.012, 0.032));
    }
  } else {
  // Main radiator grille cavity + chrome frame + horizontal slats + center chrome emblem
  P.push(box(0x090b0d, 0, grY, fZ - 0.012, grW, grH, 0.04));
  P.push(box(CHROME, 0, grY + grH * 0.5, fZ - 0.022, grW + 0.03, 0.028, 0.035));
  P.push(box(CHROME, 0, grY - grH * 0.5, fZ - 0.022, grW + 0.02, 0.024, 0.035));
  for (const s of [-1, 1]) P.push(box(CHROME, s * grW * 0.5, grY, fZ - 0.022, 0.03, grH + 0.02, 0.035));
  for (let k = -1; k <= 1; k++) P.push(box(kind === 'sports' ? TRIM : CHROME, 0, grY + k * grH * 0.27, fZ - 0.024, grW * 0.94, 0.02, 0.03));
  P.push({ g: HUB_G, c: CHROME, x: 0, y: grY + 0.01, z: fZ - 0.032, rx: Math.PI / 2, sx: 0.068, sy: 0.08, sz: 0.068 });
  }
  if (kind === 'suv') {
    // Front silver skid plate & V-motion thick chrome bars
    P.push(box(CHROME, 0, lo + 0.04, fZ + 0.02, wid * 0.46, 0.07, 0.10));
  }
  if (kind === 'pickup') {
    // Heavy-duty chrome front bull-bar
    for (const s of [-1, 1]) P.push(box(CHROME, s * wid * 0.24, grY - 0.04, fZ - 0.06, 0.045, bh * 0.52, 0.045));
    P.push(box(CHROME, 0, grY + 0.08, fZ - 0.065, wid * 0.52, 0.045, 0.045));
    P.push(box(CHROME, 0, grY - 0.12, fZ - 0.065, wid * 0.52, 0.045, 0.045));
  }

  // Rear Fascia: valence diffuser, aero fins, dual/quad chrome exhaust tailpipes, plate recess & badge
  P.push(box(TRIM, 0, lo + 0.09, b - 0.04, wid * 0.86, 0.16, 0.14));
  for (let k = -2; k <= 2; k++) P.push(box(0x0c0e10, k * wid * 0.11, lo + 0.07, b + 0.015, 0.022, 0.11, 0.04));
  const exhX = kind === 'sports' ? [0.20, 0.29, -0.20, -0.29] : [-0.32, 0.32];
  for (const ex of exhX) {
    P.push({ g: HUB_G, c: CHROME, x: ex * wid, y: lo + 0.06, z: b + 0.025, rx: Math.PI / 2, sx: 0.048, sy: 0.35, sz: 0.048 });
    P.push({ g: HUB_G, c: 0x0a0b0d, x: ex * wid, y: lo + 0.06, z: b + 0.035, rx: Math.PI / 2, sx: 0.035, sy: 0.35, sz: 0.035 });
  }
  P.push(box(0x101214, 0, top - 0.13, b + 0.012, wid * 0.66, 0.02, 0.015));
  P.push(box(CHROME, 0, top - 0.10, b + 0.016, wid * 0.50, 0.024, 0.018));
  P.push({ g: HUB_G, c: CHROME, x: 0, y: top - 0.05, z: b + 0.02, rx: Math.PI / 2, sx: 0.05, sy: 0.06, sz: 0.05 });
  P.push(box(0x202328, 0, y0 + 0.42, b + 0.01, wid * 0.34, 0.18, 0.016));
  for (const s of [-1, 1]) P.push(box(0xa81414, s * wid * 0.36, lo + 0.13, b + 0.01, 0.18, 0.038, 0.016));

  // Side details: chrome window beltline trim, door shut lines, pull handles & sculpted wing mirrors (pushed proud of sculptBody belly)
  const sx = (wid / 2) * 0.99;
  for (const s of [-1, 1]) {
    P.push(box(CHROME, s * sx, top + 0.035, (gb + ge) / 2, 0.02, 0.026, ge - gb - 0.08));
    P.push(box(0x101214, s * (wid * 0.514), (lo + top) / 2 + 0.03, bz + 0.12, 0.018, bh * 0.68, 0.018));
    P.push(box(0x101214, s * (wid * 0.514), (lo + top) / 2 + 0.03, gb + 0.12, 0.018, bh * 0.64, 0.018));
    P.push(box(CHROME, s * (wid * 0.528), top - 0.12, bz + 0.42, 0.032, 0.04, 0.17));
    P.push(box(CHROME, s * (wid * 0.528), top - 0.12, bz - 0.38, 0.032, 0.04, 0.17));
    // Aerodynamic wing mirror on angled stalk + turn-signal repeater strip
    P.push(box(TRIM, s * (wid / 2 + 0.02), top + 0.09, gb + 0.20, 0.11, 0.038, 0.07, { rz: s * 0.25 }));
    P.push(box(body, s * (wid / 2 + 0.09), top + 0.135, gb + 0.22, 0.15, 0.105, 0.19, { ry: -s * 0.18 }));
    P.push(box(GLASS, s * (wid / 2 + 0.09), top + 0.135, gb + 0.31, 0.13, 0.085, 0.015, { ry: -s * 0.18 }));
  }
  const wheelPos = wheels(len, wid - 0.05, r, P, axle, noWheels);
  if (kind === 'pickup') {
    // Open pickup bed with ribbed bed-liner, side rails & tubular chrome sports roll-bar
    P.push(box(0x1a1c1f, 0, top - 0.12, b - trunk / 2 - 0.04, wid * 0.84, 0.05, trunk - 0.16));
    for (let k = -3; k <= 3; k++) P.push(box(0x25282c, k * wid * 0.11, top - 0.09, b - trunk / 2 - 0.04, 0.035, 0.02, trunk - 0.22));
    for (const s of [-1, 1]) {
      P.push(box(body, s * wid * 0.44, top + 0.02, b - trunk / 2 - 0.04, 0.08, 0.12, trunk - 0.12));
      // Chrome sports roll-bar behind cab
      P.push(box(CHROME, s * wid * 0.38, top + 0.36, ge + 0.12, 0.055, 0.68, 0.055));
      P.push(box(CHROME, s * wid * 0.38, top + 0.34, ge + 0.52, 0.05, 0.72, 0.05, { rx: 0.62 }));
    }
    P.push(box(CHROME, 0, top + 0.68, ge + 0.12, wid * 0.80, 0.055, 0.055));
    P.push(box(TRIM, 0, top + 0.42, ge - 0.04, wid * 0.78, 0.56, 0.05));
  }
  if (kind === 'hatch' || kind === 'sedan' || kind === 'bmw') {
    // Subtle trunk deck lip spoiler
    P.push(box(kind === 'hatch' ? TRIM : body, 0, top + 0.045, b - 0.08, wid * 0.82, 0.035, 0.11, { rx: -0.15 }));
  }
  return Object.assign({}, S, { wheelPos });
}
function carParts(kind, body, extra, noWheels) {
  const P = [], Lp = [];
  const lights = (len, wid, y, w, fullBar) => {
    const lw = w || wid * 0.24;
    for (const s of [-1, 1]) {
      // Multi-element 3D LED Taillights: dark housing, outer red LED matrix, inner light blade, amber turn & reverse lens
      P.push(box(0x160808, s * wid * 0.34, y, len / 2 - 0.005, lw + 0.02, 0.155, 0.04, { ry: -s * 0.14 }));
      Lp.push(box(TAIL, s * wid * 0.34, y, len / 2 + 0.006, lw, 0.135, 0.038, { ry: -s * 0.14 }));
      Lp.push(box(0xff785a, s * wid * 0.33, y + 0.048, len / 2 + 0.015, lw * 0.92, 0.026, 0.03, { ry: -s * 0.14 }));
      Lp.push(box(0xffb830, s * wid * 0.40, y - 0.042, len / 2 + 0.015, lw * 0.35, 0.038, 0.03, { ry: -s * 0.14 }));
      Lp.push(box(0xf0f6ff, s * wid * 0.26, y - 0.038, len / 2 + 0.014, lw * 0.28, 0.032, 0.03, { ry: -s * 0.14 }));
      // Wrap-around Projector Headlights + LED DRL signature blades + lower fog DRLs
      P.push(box(0x10141a, s * wid * 0.33, y + 0.01, -len / 2 + 0.01, lw * 0.92, 0.115, 0.045, { ry: s * 0.18 }));
      Lp.push(box(HEAD, s * wid * 0.32, y + 0.015, -len / 2 - 0.002, lw * 0.80, 0.082, 0.038, { ry: s * 0.18 }));
      Lp.push(box(0xd8f0ff, s * wid * 0.33, y - 0.042, -len / 2 - 0.008, lw * 0.88, 0.022, 0.032, { ry: s * 0.18 }));
      Lp.push(box(0xd8f0ff, s * wid * 0.41, y + 0.005, -len / 2 - 0.002, 0.024, 0.095, 0.032, { ry: s * 0.18 }));
      Lp.push(box(0xffa822, s * wid * 0.43, y + 0.015, -len / 2 + 0.04, 0.022, 0.065, 0.08));
      Lp.push(box(0xe8f6ff, s * wid * 0.34, y - 0.22, -len / 2 - 0.002, lw * 0.46, 0.028, 0.025, { ry: s * 0.16 }));
    }
    if (fullBar) {
      Lp.push(box(TAIL, 0, y + 0.025, len / 2 + 0.016, wid * 0.52, 0.032, 0.028));
    }
  };
  const shaped = { sedan: 'sedan', taxi: 'sedan', dtaxi: 'sedan', sports: 'sports', bmw: 'bmw', hatch: 'hatch', suv: 'suv', pickup: 'pickup' }[kind];
  if (shaped) {
    const S = shapedCar(shaped, body, kind === 'dtaxi' ? extra.roof : body, P, noWheels);
    const top = S.y0 + S.bh, gb = -S.len / 2 + S.hood, ge = S.len / 2 - S.trunk;
    const roofZ = (gb + S.ws + ge - S.rs) / 2, ry = top + S.roof + 0.05;
    if (kind === 'taxi') {
      // Amman Yellow Taxi: sculpted roof sign with mounting bar + green/white side taxi badge panel
      P.push(box(TRIM, 0, ry + 0.025, roofZ, 0.82, 0.03, 0.14));
      P.push(box(0x181a1d, 0, ry + 0.06, roofZ, 0.68, 0.04, 0.26));
      P.push(box(0xffffff, 0, ry + 0.14, roofZ, 0.64, 0.15, 0.22));
      Lp.push(box(0xffe46b, 0, ry + 0.14, roofZ - 0.115, 0.54, 0.10, 0.02));
      Lp.push(box(0xffe46b, 0, ry + 0.14, roofZ + 0.115, 0.54, 0.10, 0.02));
      for (const s of [-1, 1]) P.push(box(extra.badge || 0x1f6e43, s * (S.wid * 0.515), top - 0.22, roofZ + 0.1, 0.02, 0.11, 0.58));
    }
    if (kind === 'dtaxi') {
      // Dubai RTA Taxi: aerodynamic roof sign dome + colored roof + red/green side stripe
      P.push(box(TRIM, 0, ry + 0.03, roofZ, 0.66, 0.035, 0.24));
      P.push(box(0xfff6c8, 0, ry + 0.11, roofZ, 0.62, 0.14, 0.22));
      Lp.push(box(0xfff099, 0, ry + 0.11, roofZ - 0.115, 0.50, 0.09, 0.02));
      Lp.push(box(0xfff099, 0, ry + 0.11, roofZ + 0.115, 0.50, 0.09, 0.02));
    }
    if (kind === 'sports') {
      // Supercar: Swan-neck GT wing with endplates, side air-intake scoops, and rear engine louvers
      P.push(box(0x141619, 0, top + 0.22, S.len / 2 - 0.16, S.wid * 0.92, 0.038, 0.28, { rx: 0.14 }));
      for (const s of [-1, 1]) {
        P.push(box(0x141619, s * 0.52, top + 0.12, S.len / 2 - 0.18, 0.04, 0.18, 0.16, { rx: -0.2 }));
        P.push(box(body, s * S.wid * 0.46, top + 0.21, S.len / 2 - 0.16, 0.028, 0.14, 0.34));
        // Side mid-engine intake scoop behind door
        P.push(box(0x0c0e10, s * (S.wid * 0.48), top - 0.12, 0.38, 0.06, 0.24, 0.46));
      }
      for (let k = 0; k < 4; k++) P.push(box(0x121417, 0, top + 0.16 - k * 0.03, 0.65 + k * 0.18, S.wid * 0.48, 0.022, 0.11, { rx: -0.25 }));
    }
    if (kind === 'suv') {
      // Nissan Patrol VIP: Roof rack rails + crossbars + rear roof spoiler + spare tailgate garnish
      for (const s of [-1, 1]) {
        P.push(box(CHROME, s * S.wid * 0.34, ry + 0.045, roofZ + 0.1, 0.045, 0.055, 2.05));
        for (const dz of [-0.75, 0.1, 0.95]) P.push(box(TRIM, s * S.wid * 0.34, ry + 0.015, roofZ + dz, 0.05, 0.04, 0.12));
      }
      P.push(box(body, 0, ry - 0.01, ge - S.rs + 0.14, S.wid * 0.78, 0.055, 0.26, { rx: 0.12 }));
      Lp.push(box(TAIL, 0, ry - 0.01, ge - S.rs + 0.27, S.wid * 0.36, 0.024, 0.02));
    }
    lights(S.len, S.wid, top - 0.15, S.wid * 0.24, kind === 'sports' || kind === 'suv');
    return { parts: P, lightParts: Lp, len: S.len, wid: S.wid, tailY: top - 0.15, wheelPos: S.wheelPos, roofY: ry, chmslZ: ge - S.rs * 0.55 };
  }
  if (kind === 'coaster' || kind === 'bus') {
    const big = kind === 'bus', deck = big && extra.deck;
    // extra.deck makes a double decker, like the red buses of Mumbai
    const len = big ? 11.5 : 7.1, wid = big ? 2.52 : 2.08, bh = deck ? 4.2 : big ? 2.62 : 2.04, y0 = 0.44;
    const bodyProf = [
      [-len / 2 + 0.18, y0], [len / 2 - 0.18, y0],
      ['q', len / 2 + 0.02, y0, len / 2, y0 + 0.35],
      [len / 2 - 0.04, y0 + bh - 0.22],
      ['q', len / 2 - 0.06, y0 + bh + 0.04, len / 2 - 0.35, y0 + bh + 0.04],
      [-len / 2 + 0.55, y0 + bh + 0.04],
      ['q', -len / 2 + 0.08, y0 + bh + 0.02, -len / 2 + 0.02, y0 + bh - 0.55],
      [-len / 2, y0 + 0.32], ['q', -len / 2, y0, -len / 2 + 0.18, y0]
    ];
    P.push({ g: taper(extrudeProfile(bodyProf, wid, 0.09, 4), y0 + bh * 0.45, y0 + bh, 0.06, wid), c: body });
    // Rooftop AC condenser pod
    P.push(box(0xe6e8ec, 0, y0 + bh + 0.11, -0.3, wid * 0.62, 0.18, len * 0.34));
    for (let k = -2; k <= 2; k++) P.push(box(0x22262b, k * wid * 0.10, y0 + bh + 0.205, -0.3, 0.08, 0.015, len * 0.28));
    // Panoramic front windshield + rear window + individual framed side windows with black mullions
    P.push(box(GLASS, 0, y0 + bh * 0.62, -len / 2 + 0.05, wid * 0.90, bh * 0.40, 0.08, { rx: 0.10 }));
    P.push(box(GLASS, 0, y0 + bh * 0.66, len / 2 + (deck ? 0.1 : -0.03), wid * 0.84, bh * 0.32, 0.06));
    if (deck) P.push(box(GLASS, 0, y0 + bh * 0.34, len / 2 + 0.1, wid * 0.8, bh * 0.18, 0.06));
    P.push(box(GLASS, 0, y0 + bh * 0.67, 0.18, wid - 0.01, bh * 0.33, len * 0.86));
    const nBay = big ? 7 : 5, bayL = (len * 0.82) / nBay;
    for (let k = 0; k <= nBay; k++) {
      const bz = -len * 0.40 + k * bayL;
      P.push(box(TRIM, 0, y0 + bh * 0.67, bz, wid + 0.025, bh * 0.34, 0.08));
    }
    // Illuminated LED route destination board above windshield
    P.push(box(0x101215, 0, y0 + bh * 0.86, -len / 2 + 0.06, wid * 0.68, 0.20, 0.07));
    Lp.push(box(0xffb830, 0, y0 + bh * 0.86, -len / 2 + 0.02, wid * 0.58, 0.12, 0.02));
    // Livery stripe + lower body trim + folding passenger door + front grille & twin-arm mirrors
    if (deck) {
      // the lower deck's windows, and the cream band between the decks
      P.push(box(GLASS, 0, y0 + bh * 0.34, 0.18, wid - 0.01, bh * 0.2, len * 0.86));
      for (let k = 0; k <= nBay; k++) P.push(box(TRIM, 0, y0 + bh * 0.34, -len * 0.40 + k * bayL, wid + 0.025, bh * 0.21, 0.08));
      P.push(box(GLASS, 0, y0 + bh * 0.34, -len / 2 + 0.03, wid * 0.88, bh * 0.2, 0.06));
      P.push(box(extra.stripe, 0, y0 + bh * 0.49, 0, wid + 0.025, 0.24, len * 0.98));
    } else {
      P.push(box(extra.stripe, 0, y0 + bh * 0.33, 0, wid + 0.025, 0.24, len * 0.98));
      P.push(box(extra.stripe, 0, y0 + bh * 0.23, 0, wid + 0.022, 0.06, len * 0.98));
    }
    if (extra.art) {
      // a painted bus: blocks of colour under the windows and a bright panel on the back
      const A = extra.art;
      for (let k = 0; k < 8; k++) P.push(box(A[k % A.length], 0, y0 + bh * 0.2, -len * 0.42 + k * len * 0.12, wid + 0.03, bh * 0.16, len * 0.1));
      P.push(box(A[1 % A.length], 0, y0 + bh * 0.4, len / 2 + 0.01, wid * 0.8, bh * 0.2, 0.03));
    }
    P.push(box(TRIM, 0, y0 + 0.12, 0, wid + 0.02, 0.22, len + 0.04));
    P.push(box(0x0d1014, 0, y0 + 0.38, -len / 2 - 0.01, wid * 0.54, 0.28, 0.04));
    P.push(box(CHROME, 0, y0 + 0.38, -len / 2 - 0.018, wid * 0.54, 0.03, 0.03));
    // Passenger folding door on the kerb side
    P.push(box(GLASS, HAND * wid * 0.505, deck ? y0 + 1.0 : y0 + bh * 0.45, -len * 0.26, 0.03, deck ? 1.8 : bh * 0.68, 0.78));
    for (const s of [-1, 1]) {
      P.push(box(TRIM, s * (wid * 0.53), y0 + bh * 0.68, -len / 2 + 0.12, 0.16, 0.04, 0.22));
      P.push(box(TRIM, s * (wid * 0.58), y0 + bh * 0.58, -len / 2 - 0.02, 0.12, 0.28, 0.08));
    }
    const wp = wheels(len * 1.12, wid - 0.08, 0.46, P, null, noWheels); lights(len, wid, y0 + 0.48, 0.32, false);
    return { parts: P, lightParts: Lp, len, wid, tailY: y0 + 0.48, wheelPos: wp };
  }
  if (kind === 'van') {
    // a long wheelbase Toyota HiAce: the minibus behind every matatu in Nairobi and every taxi in Johannesburg
    const len = 5.4, wid = 1.9, bh = 1.86, y0 = 0.36, f = -len / 2;
    const prof = [
      [f + 0.16, y0], [len / 2 - 0.14, y0], ['q', len / 2 + 0.02, y0, len / 2, y0 + 0.3],
      [len / 2 - 0.02, y0 + bh - 0.14], ['q', len / 2 - 0.03, y0 + bh + 0.02, len / 2 - 0.26, y0 + bh + 0.02],
      [f + 1.12, y0 + bh + 0.02], ['q', f + 0.86, y0 + bh, f + 0.56, y0 + bh * 0.6],
      ['q', f + 0.2, y0 + bh * 0.52, f + 0.04, y0 + bh * 0.46], ['q', f - 0.02, y0 + bh * 0.4, f, y0 + 0.3], ['q', f, y0, f + 0.16, y0]
    ];
    P.push({ g: taper(extrudeProfile(prof, wid, 0.08, 4), y0 + bh * 0.5, y0 + bh, 0.07, wid), c: body });
    // sloped windshield, a band of side windows with black pillars, and the rear glass
    P.push(box(GLASS, 0, y0 + bh * 0.76, f + 0.78, wid * 0.86, 0.04, 0.78, { rx: 0.92 }));
    P.push(box(GLASS, 0, y0 + bh * 0.76, 0.42, wid - 0.02, bh * 0.3, len * 0.66));
    for (let k = 0; k <= 4; k++) P.push(box(TRIM, 0, y0 + bh * 0.76, -0.78 + k * 0.82, wid + 0.012, bh * 0.31, 0.07));
    P.push(box(GLASS, 0, y0 + bh * 0.72, len / 2 + 0.09, wid * 0.82, bh * 0.32, 0.04));
    // the back door: a dark seam, a handle and tall tail lights at the corners
    P.push(box(TRIM, 0, y0 + bh * 0.36, len / 2 + 0.092, wid * 0.9, 0.025, 0.02));
    P.push(box(CHROME, 0, y0 + bh * 0.44, len / 2 + 0.1, 0.3, 0.05, 0.03));
    for (const s of [-1, 1]) P.push(box(0xb01818, s * wid * 0.47, y0 + bh * 0.5, len / 2 + 0.09, 0.12, bh * 0.3, 0.03));
    // grille, bumpers and the sliding door's runner on the kerb side
    P.push(box(0x16191d, 0, y0 + bh * 0.36, f - 0.005, wid * 0.56, 0.2, 0.05));
    P.push(box(CHROME, 0, y0 + bh * 0.36, f - 0.015, wid * 0.5, 0.025, 0.03));
    P.push(box(TRIM, 0, y0 + 0.14, f - 0.02, wid + 0.03, 0.24, 0.12));
    P.push(box(TRIM, 0, y0 + 0.14, len / 2 + 0.03, wid + 0.03, 0.22, 0.1));
    P.push(box(TRIM, HAND * wid * 0.505, y0 + bh * 0.58, 0.9, 0.02, 0.03, 1.6));
    for (const s of [-1, 1]) P.push(box(TRIM, s * (wid * 0.55), y0 + bh * 0.66, f + 0.95, 0.16, 0.2, 0.06));
    if (extra.stripe) P.push(box(extra.stripe, 0, y0 + bh * 0.48, 0.1, wid + 0.02, 0.12, len * 0.94));
    if (extra.art) {
      // matatu art: loud blocks of colour down both sides, a name board over the windshield and a roof rack
      const A = extra.art;
      for (let k = 0; k < 6; k++) P.push(box(A[k % A.length], 0, y0 + bh * (0.18 + (k % 2) * 0.17), -1.9 + k * 0.78, wid + 0.016, bh * 0.15, 0.74, { rx: k % 2 ? 0.2 : -0.2 }));
      P.push(box(A[0], 0, y0 + bh + 0.08, f + 1.0, wid * 0.86, 0.16, 0.08));
      Lp.push(box(A[1 % A.length], 0, y0 + bh + 0.08, f + 0.95, wid * 0.7, 0.07, 0.02));
      // the back gets its share too: a band of colour and a bright panel under the rear window
      P.push(box(A[2 % A.length], 0, y0 + bh * 0.5, len / 2 + 0.09, wid * 0.92, bh * 0.1, 0.02));
      P.push(box(A[3 % A.length], 0, y0 + bh * 0.36, len / 2 + 0.09, wid * 0.5, bh * 0.12, 0.02));
      for (const s of [-1, 1]) P.push(box(TRIM, s * wid * 0.4, y0 + bh + 0.1, 0.4, 0.05, 0.05, len * 0.62));
      for (let k = 0; k < 4; k++) P.push(box(TRIM, 0, y0 + bh + 0.12, -0.6 + k * 0.62, wid * 0.82, 0.04, 0.05));
    }
    const wp = wheels(len * 0.98, wid - 0.06, 0.36, P, 0.33, noWheels); lights(len, wid, y0 + 0.46, 0.26, false);
    return { parts: P, lightParts: Lp, len, wid, tailY: y0 + 0.46, wheelPos: wp, roofY: y0 + bh, chmslZ: len / 2 + 0.08 };
  }
  if (kind === 'rickshaw') {
    // the three wheeled auto rickshaw of Karachi, Dhaka and Mumbai: a small tub on three wheels, a canopy over the top,
    // one headlight on the nose and the driver up front; extra.roof is the canopy, extra.cage the green bars of a Dhaka CNG
    const len = 2.7, wid = 1.36, y0 = 0.24, r = 0.21, f = -len / 2, b = len / 2, roofCol = extra.roof || 0x141517;
    const tub = [[f + 0.42, y0], [b - 0.08, y0], ['q', b + 0.02, y0, b, y0 + 0.14], [b, y0 + 0.66], [b - 0.08, y0 + 0.7], [f + 0.78, y0 + 0.7], [f + 0.62, y0 + 0.32], ['q', f + 0.55, y0, f + 0.42, y0]];
    P.push({ g: extrudeProfile(tub, wid, 0.05, 3), c: body });
    // the nose: a narrow cowl that rises to the windscreen, with the headlight and the mudguard over the front wheel
    const nose = [[f + 0.02, y0 + 0.28], [f + 0.8, y0 + 0.28], [f + 0.8, y0 + 1.02], [f + 0.36, y0 + 1.02], ['q', f + 0.06, y0 + 0.9, f + 0.02, y0 + 0.28]];
    P.push({ g: extrudeProfile(nose, wid * 0.62, 0.05, 3), c: body });
    P.push({ g: extrudeProfile([[f - 0.02, r + 0.12], [f + 0.5, r + 0.12], ['q', f + 0.46, r + 0.32, f + 0.24, r + 0.34], ['q', f + 0.0, r + 0.32, f - 0.02, r + 0.12]], 0.2, 0.02, 2), c: body });
    if (extra.stripe) for (const s of [-1, 1]) P.push(box(extra.stripe, s * (wid / 2 + 0.005), y0 + 0.5, 0.55, 0.02, 0.1, len * 0.5));
    P.push(box(GLASS, 0, y0 + 1.32, f + 0.44, wid * 0.84, 0.62, 0.04, { rx: -0.12 }));
    P.push(box(TRIM, 0, y0 + 1.02, f + 0.56, wid * 0.86, 0.06, 0.34));
    // the canopy: a curved top on four thin posts, its sides rolled down at the back
    const canopy = [[f + 0.36, y0 + 1.62], [b - 0.02, y0 + 1.62], [b + 0.02, y0 + 1.72], ['q', b - 0.2, y0 + 1.92, (f + b) / 2, y0 + 1.94], ['q', f + 0.5, y0 + 1.9, f + 0.36, y0 + 1.62]];
    P.push({ g: extrudeProfile(canopy, wid + 0.04, 0.04, 3), c: roofCol });
    P.push(box(roofCol, 0, y0 + 1.22, b - 0.02, wid + 0.02, 0.86, 0.05));
    for (const s of [-1, 1]) {
      P.push(box(roofCol, s * (wid / 2 + 0.01), y0 + 1.3, b - 0.32, 0.03, 0.66, 0.6));
      P.push(box(TRIM, s * (wid / 2 - 0.03), y0 + 1.15, f + 0.82, 0.04, 0.95, 0.04));
      P.push(box(TRIM, s * (wid / 2 - 0.03), y0 + 1.15, 0.38, 0.04, 0.95, 0.04));
      if (extra.cage) for (let k = 0; k < 7; k++) P.push(box(extra.cage, s * (wid / 2 + 0.005), y0 + 1.16, f + 0.9 + k * 0.17, 0.03, 0.9, 0.03));
      if (extra.cage) P.push(box(extra.cage, s * (wid / 2 + 0.005), y0 + 0.98, -0.05, 0.03, 0.03, 1.2));
      // a mirror on a stalk off the nose
      P.push(box(TRIM, s * 0.42, y0 + 1.1, f + 0.4, 0.3, 0.03, 0.03, { rz: s * 0.3 }));
      P.push(box(CHROME, s * 0.58, y0 + 1.2, f + 0.4, 0.1, 0.12, 0.03));
    }
    // the back seat, the driver on his bench with his hands on the bars
    P.push(box(0x2a1e18, 0, y0 + 0.86, b - 0.42, wid * 0.9, 0.2, 0.5));
    P.push(box(0x2a1e18, 0, y0 + 1.2, b - 0.16, wid * 0.9, 0.5, 0.12, { rx: -0.12 }));
    P.push(box(0x2a1e18, 0, y0 + 0.82, f + 1.06, 0.5, 0.14, 0.4));
    P.push(box(0xe8e2d0, 0, y0 + 1.16, f + 1.06, 0.4, 0.5, 0.26));
    P.push({ g: BALL_G, c: 0x7a5236, x: 0, y: y0 + 1.52, z: f + 1.04, sx: 0.12, sy: 0.14, sz: 0.13 });
    P.push({ g: BALL_G, c: 0x141414, x: 0, y: y0 + 1.6, z: f + 1.08, sx: 0.125, sy: 0.08, sz: 0.13 });
    P.push(box(TRIM, 0, y0 + 1.06, f + 0.82, 0.62, 0.03, 0.03));
    // the back panel, its plate and two small tail lights
    P.push(box(TRIM, 0, y0 + 0.1, b + 0.02, wid * 0.96, 0.12, 0.08));
    for (const s of [-1, 1]) Lp.push(box(TAIL, s * wid * 0.36, y0 + 0.46, b + 0.02, 0.16, 0.09, 0.03));
    Lp.push({ g: HUB_G, c: HEAD, x: 0, y: y0 + 0.72, z: f + 0.04, rx: Math.PI / 2, sx: 0.09, sy: 0.3, sz: 0.09 });
    P.push({ g: HUB_G, c: CHROME, x: 0, y: y0 + 0.72, z: f + 0.06, rx: Math.PI / 2, sx: 0.11, sy: 0.25, sz: 0.11 });
    for (const s of [-1, 1]) Lp.push(box(0xffa822, s * 0.2, y0 + 0.9, f + 0.06, 0.05, 0.04, 0.03));
    // one wheel in front, two at the back
    const wp = [{ x: 0, y: r, z: f + 0.26, r, xx: 1, zx: -1 }];
    for (const xx of [-1, 1]) wp.push({ x: xx * (wid / 2 - 0.1), y: r, z: b - 0.5, r, xx, zx: 1 });
    if (!noWheels) for (const w of wp) wheelPartsAt(w.x, w.y, w.z, w.r, w.xx, w.zx, P);
    return { parts: P, lightParts: Lp, len, wid, tailY: y0 + 0.46, wheelPos: wp, roofY: y0 + 1.9 };
  }
  if (kind === 'classic') {
    // a 1950s American car, still running in Havana: long and low, tail fins, chrome on every edge and two tone paint
    const len = 5.2, wid = 1.96, y0 = 0.3, f = -len / 2, b = len / 2, roofCol = extra.roof != null ? extra.roof : body;
    const prof = [[f + 0.14, y0], [b - 0.12, y0], ['q', b + 0.02, y0, b, y0 + 0.2], [b, y0 + 0.62], [b - 0.04, y0 + 0.9], [b - 0.95, y0 + 0.76],
      [f + 0.4, y0 + 0.74], ['q', f + 0.03, y0 + 0.72, f, y0 + 0.5], [f, y0 + 0.2], ['q', f, y0, f + 0.14, y0]];
    P.push({ g: taper(extrudeProfile(prof, wid, 0.08, 3), y0 + 0.35, y0 + 0.9, 0.06, wid), c: body });
    // the round fenders over each wheel, the side spear in the second colour and its chrome edge
    for (const s of [-1, 1]) {
      P.push(box(roofCol, s * (wid / 2 + 0.006), y0 + 0.42, 0.2, 0.02, 0.12, len * 0.62));
      P.push(box(CHROME, s * (wid / 2 + 0.012), y0 + 0.49, 0.2, 0.02, 0.025, len * 0.64));
      P.push(box(CHROME, s * (wid / 2 + 0.012), y0 + 0.35, 0.2, 0.02, 0.025, len * 0.62));
      P.push(box(CHROME, s * (wid / 2 - 0.02), y0 + 0.74, 0, 0.03, 0.025, len * 0.94));
      P.push(box(CHROME, s * (wid * 0.53), y0 + 0.62, f + 1.9, 0.03, 0.04, 0.14));
    }
    // a wraparound windshield, a thin chrome frame and the roof in the second colour
    const gb = f + 1.7, ge = b - 1.35, gy = y0 + 0.74, ry = y0 + 1.3;
    P.push({ g: taper(extrudeProfile([[gb, gy], [ge, gy], [ge - 0.32, ry], [gb + 0.42, ry]], wid * 0.88, 0.03, 2), gy, ry, 0.16, wid * 0.88), c: GLASS });
    P.push({ g: extrudeProfile([[gb + 0.4, ry - 0.02], [ge - 0.3, ry - 0.02], [ge - 0.36, ry + 0.06], [gb + 0.46, ry + 0.06]], wid * 0.76, 0.03, 2), c: roofCol });
    for (const s of [-1, 1]) {
      P.push(box(roofCol, s * wid * 0.4, (gy + ry) / 2, ge - 0.2, 0.06, ry - gy, 0.36, { rx: 0.5, rz: -s * 0.1 }));
      P.push(box(CHROME, s * wid * 0.42, (gy + ry) / 2, gb + 0.22, 0.03, ry - gy, 0.04, { rx: -0.6, rz: -s * 0.1 }));
      P.push(box(CHROME, s * wid * 0.4, (gy + ry) / 2, (gb + ge) / 2 + 0.1, 0.03, ry - gy, 0.04, { rz: -s * 0.1 }));
    }
    P.push(box(0x2a1e18, 0, y0 + 0.86, (gb + ge) / 2 + 0.25, wid * 0.8, 0.28, 0.5));
    P.push(box(0x2a1e18, 0, y0 + 0.86, (gb + ge) / 2 - 0.55, wid * 0.8, 0.28, 0.4));
    // the big chrome mouth: a grille across the nose, a heavy bumper with two bullets, round headlights in hoods
    P.push(box(0x0d0f12, 0, y0 + 0.42, f - 0.01, wid * 0.78, 0.22, 0.04));
    for (let k = -1; k <= 1; k++) P.push(box(CHROME, 0, y0 + 0.42 + k * 0.07, f - 0.025, wid * 0.8, 0.02, 0.03));
    P.push(box(CHROME, 0, y0 + 0.2, f - 0.06, wid + 0.06, 0.13, 0.12));
    P.push(box(CHROME, 0, y0 + 0.2, b + 0.06, wid + 0.06, 0.13, 0.12));
    for (const s of [-1, 1]) {
      P.push({ g: BALL_G, c: CHROME, x: s * 0.32, y: y0 + 0.24, z: f - 0.14, sx: 0.07, sy: 0.07, sz: 0.09 });
      P.push({ g: HUB_G, c: CHROME, x: s * wid * 0.38, y: y0 + 0.58, z: f + 0.02, rx: Math.PI / 2, sx: 0.13, sy: 0.3, sz: 0.13 });
      Lp.push({ g: HUB_G, c: HEAD, x: s * wid * 0.38, y: y0 + 0.58, z: f - 0.01, rx: Math.PI / 2, sx: 0.1, sy: 0.12, sz: 0.1 });
      // round red tail lights set in the ends of the fins
      Lp.push({ g: HUB_G, c: TAIL, x: s * wid * 0.42, y: y0 + 0.7, z: b - 0.01, rx: Math.PI / 2, sx: 0.08, sy: 0.12, sz: 0.08 });
      P.push({ g: HUB_G, c: CHROME, x: s * wid * 0.42, y: y0 + 0.7, z: b - 0.03, rx: Math.PI / 2, sx: 0.1, sy: 0.1, sz: 0.1 });
      Lp.push(box(TAIL, s * wid * 0.36, y0 + 0.44, b + 0.01, 0.22, 0.06, 0.03));
    }
    P.push(box(CHROME, 0, y0 + 0.78, f + 0.6, 0.06, 0.08, 0.3));
    const wp = wheels(len * 0.98, wid - 0.1, 0.36, P, 0.3, noWheels);
    return { parts: P, lightParts: Lp, len, wid, tailY: y0 + 0.44, wheelPos: wp, roofY: ry + 0.06, chmslZ: ge - 0.3 };
  }
  if (kind === 'truck') {
    const len = 8.6, wid = 2.46, y0 = 0.54;
    // Sculpted cab + aerodynamic rooftop wind fairing
    P.push({ g: taper(extrudeProfile([[-len / 2, y0], [-len / 2 + 2.35, y0], [-len / 2 + 2.35, y0 + 2.32], [-len / 2 + 0.58, y0 + 2.32], ['q', -len / 2 + 0.08, y0 + 2.22, -len / 2, y0 + 1.48]], wid * 0.94, 0.07, 3), y0 + 1.0, y0 + 2.32, 0.08, wid * 0.94), c: body });
    // Rooftop aero wind deflector fairing
    P.push({ g: extrudeProfile([[-len / 2 + 0.75, y0 + 2.30], [-len / 2 + 2.32, y0 + 2.30], [-len / 2 + 2.32, y0 + 3.08], ['q', -len / 2 + 1.3, y0 + 3.02, -len / 2 + 0.75, y0 + 2.30]], wid * 0.88, 0.04, 2), c: body });
    // Cab windshield, side windows, sun visor & 5 amber roof marker lights
    P.push(box(GLASS, 0, y0 + 1.72, -len / 2 + 0.26, wid * 0.84, 0.72, 0.48, { rx: -0.46 }));
    P.push(box(GLASS, 0, y0 + 1.72, -len / 2 + 1.35, wid * 0.95, 0.66, 1.15));
    P.push(box(TRIM, 0, y0 + 2.18, -len / 2 + 0.14, wid * 0.86, 0.12, 0.22, { rx: 0.25 }));
    for (let k = -2; k <= 2; k++) Lp.push(box(0xffaa00, k * 0.34, y0 + 2.34, -len / 2 + 0.48, 0.09, 0.05, 0.05));
    // Heavy chrome grille & bumper + vertical chrome exhaust stack
    P.push(box(CHROME, 0, y0 + 0.65, -len / 2 - 0.02, wid * 0.58, 0.82, 0.06));
    for (let k = -2; k <= 2; k++) P.push(box(0x121417, 0, y0 + 0.65 + k * 0.13, -len / 2 - 0.03, wid * 0.52, 0.05, 0.04));
    P.push(box(CHROME, 0, y0 + 0.12, -len / 2 - 0.03, wid * 0.94, 0.28, 0.16));
    P.push({ g: CYL(0.07, 0.07, 2.5, 8), c: CHROME, x: -wid * 0.46, y: y0 + 1.65, z: -len / 2 + 2.38 });
    // Corrugated box cargo container with vertical ribs, corner posts & rear barn-door lock bars
    const cL = len - 2.5, cZ = 1.18;
    P.push(box(extra.cargo, 0, y0 + 1.62, cZ, wid, 3.12, cL));
    P.push(box(CHROME, 0, y0 + 3.18, cZ, wid + 0.03, 0.06, cL + 0.03));
    P.push(box(CHROME, 0, y0 + 0.08, cZ, wid + 0.03, 0.06, cL + 0.03));
    for (let z = cZ - cL * 0.44; z <= cZ + cL * 0.44; z += 0.62) {
      P.push(box(extra.cargo, 0, y0 + 1.62, z, wid + 0.035, 3.05, 0.05));
    }
    for (const s of [-0.22, 0.22]) P.push(box(CHROME, s * wid, y0 + 1.62, len / 2 + 0.02, 0.04, 2.95, 0.04));
    for (const s of [-1, 1]) Lp.push(box(0xff2216, s * wid * 0.46, y0 + 3.12, len / 2 + 0.02, 0.12, 0.06, 0.03));
    P.push(box(TRIM, 0, y0 - 0.04, 0, wid * 0.72, 0.32, len - 0.35));
    if (extra.art) {
      // a painted Pakistani truck: a tall carved crown over the cab, bright panels down the body and chains under the bumper
      const A = extra.art, cz = -len / 2 + 1.1;
      P.push(box(A[0], 0, y0 + 3.3, cz, wid * 0.96, 0.9, 0.16, { rx: -0.25 }));
      for (let k = -2; k <= 2; k++) P.push(box(A[(k + 7) % A.length], k * wid * 0.19, y0 + 3.55, cz - 0.12, wid * 0.16, 0.36, 0.06, { rx: -0.25 }));
      for (let k = 0; k < 7; k++) for (const row of [0, 1, 2]) P.push(box(A[(k + row) % A.length], 0, y0 + 0.75 + row * 0.95, cZ - cL * 0.42 + k * cL * 0.14, wid + 0.05, 0.8, cL * 0.12));
      P.push(box(A[1 % A.length], 0, y0 + 1.62, len / 2 + 0.03, wid * 0.9, 2.6, 0.03));
      P.push(box(A[2 % A.length], 0, y0 + 2.4, len / 2 + 0.04, wid * 0.6, 0.6, 0.03));
      for (let k = -4; k <= 4; k++) P.push(box(CHROME, k * wid * 0.1, y0 - 0.1, -len / 2 - 0.05, 0.03, 0.3, 0.03));
    }
    const wp = wheels(len, wid - 0.08, 0.50, P, null, noWheels); lights(len, wid, y0 + 0.48, 0.32, false);
    return { parts: P, lightParts: Lp, len, wid, tailY: y0 + 0.48, wheelPos: wp };
  }
  if (kind === 'f1') {
    // Formula 1 car: low narrow tub, open wheels, wings front and back, a driver in a helmet under the halo
    const len = 4.9, wid = 1.9;
    P.push({ g: extrudeProfile([[-2.42, 0.17], [1.95, 0.17], [1.95, 0.52], ['q', 1.1, 0.6, 0.12, 1.0], [0.0, 1.0], ['q', -0.16, 0.99, -0.24, 0.78], [-0.95, 0.68], ['q', -1.45, 0.64, -1.95, 0.4], [-2.38, 0.27], ['q', -2.47, 0.23, -2.42, 0.17]], 0.62, 0.06, 3), c: body });
    for (const s of [-1, 1]) {
      // sidepods with dark intakes, mirrors, and the arms out to each wheel
      P.push({ g: extrudeProfile([[-0.72, 0.16], [1.45, 0.16], [1.45, 0.36], ['q', 0.45, 0.64, -0.5, 0.64], [-0.72, 0.58]], 0.4, 0.05, 2), c: body, x: s * 0.5 });
      P.push(box(0x101215, s * 0.5, 0.48, -0.74, 0.34, 0.16, 0.04));
      P.push(box(TRIM, s * 0.42, 0.8, -0.95, 0.14, 0.07, 0.05)); P.push(box(TRIM, s * 0.34, 0.74, -0.95, 0.03, 0.12, 0.03));
      for (const z of [-1.47, 1.47]) { P.push(box(TRIM, s * 0.6, 0.36, z - 0.08, 0.62, 0.025, 0.05)); P.push(box(TRIM, s * 0.6, 0.3, z + 0.08, 0.62, 0.025, 0.05)); }
      // wing end plates
      P.push(box(body, s * 0.97, 0.21, -2.3, 0.03, 0.18, 0.5));
      P.push(box(TRIM, s * 0.54, 0.86, 2.2, 0.03, 0.5, 0.56));
    }
    // floor, front wing in two layers, rear wing with its flap, diffuser and airbox
    P.push(box(TRIM, 0, 0.12, 0.1, 1.4, 0.04, 3.6));
    P.push(box(body, 0, 0.14, -2.32, 1.94, 0.04, 0.4));
    P.push(box(TRIM, 0, 0.21, -2.24, 1.88, 0.03, 0.22, { rx: -0.3 }));
    P.push(box(body, 0, 1.0, 2.2, 1.06, 0.05, 0.42));
    P.push(box(body, 0, 1.1, 2.33, 1.06, 0.04, 0.2, { rx: 0.4 }));
    P.push(box(TRIM, 0, 0.74, 2.05, 0.05, 0.46, 0.12));
    P.push(box(TRIM, 0, 0.22, 2.02, 1.0, 0.12, 0.3, { rx: -0.25 }));
    P.push(box(0x101215, 0, 0.94, -0.03, 0.2, 0.14, 0.05));
    P.push(box(0xf6f6f2, 0, 0.53, -2.0, 0.2, 0.02, 0.6, { rx: 0.3 }));
    // driver: helmet, dark visor and the halo hoop over the cockpit
    P.push({ g: BALL_G, c: 0xf2c12e, x: 0, y: 0.84, z: -0.55, sx: 0.16, sy: 0.15, sz: 0.18 });
    P.push(box(0x101215, 0, 0.86, -0.7, 0.2, 0.06, 0.04));
    P.push(box(TRIM, 0, 0.86, -1.1, 0.05, 0.22, 0.05, { rx: 0.35 }));
    P.push(box(TRIM, 0, 0.98, -0.98, 0.42, 0.04, 0.05));
    for (const s of [-1, 1]) P.push(box(TRIM, s * 0.22, 0.98, -0.62, 0.04, 0.04, 0.74));
    const wp = wheels(len, wid - 0.36, 0.34, P, 0.3, noWheels);
    // the red rain light under the rear wing
    Lp.push(box(TAIL, 0, 0.42, 2.0, 0.14, 0.08, 0.03));
    return { parts: P, lightParts: Lp, len, wid, tailY: 0.42, wheelPos: wp };
  }
  return carParts('sedan', body, extra, noWheels);
}
// which finish each part gets: 0 paint, 1 glass, 2 rubber and plastic, 3 chrome
function finishOf(c, paints) {
  if (paints.includes(c)) return 0;
  if (c === GLASS) return 1;
  if (c === RIM || c === CHROME || c === ROTOR) return 3;
  if (c === CALIPER) return 0;
  const k = new THREE.Color(c); return k.r + k.g + k.b < 0.5 ? 2 : 0;
}
const geoCache = new Map();
// the detailed bodies are slow to build, so each shape is built once in a marker color,
// and every paint color after that is a recolored copy
const PAINT_MARK = 0xff00ff, shapeCache = new Map();
function carGeo(kind, body, extra, noWheels) {
  const ek = JSON.stringify(extra || {}) + (noWheels ? ':nw' : ''), key = kind + body + ek;
  if (!geoCache.has(key)) {
    let base = shapeCache.get(kind + ek);
    if (!base) {
      const paints = [PAINT_MARK, (extra || {}).roof, (extra || {}).stripe, (extra || {}).cargo, ...((extra || {}).art || [])];
      const r = carParts(kind, PAINT_MARK, extra || {}, !!noWheels);
      for (const p of r.parts) p.m = finishOf(p.c, paints);
      carLite = true; const rl = carParts(kind, PAINT_MARK, extra || {}, !!noWheels); carLite = false;
      // far away, parts smaller than 12 cm are not visible
      rl.parts = rl.parts.filter((p) => { const g = p.g; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox; return Math.max((bb.max.x - bb.min.x) * (p.sx || 1), (bb.max.y - bb.min.y) * (p.sy || 1), (bb.max.z - bb.min.z) * (p.sz || 1)) > 0.12; });
      for (const p of rl.parts) p.m = finishOf(p.c, paints);
      base = { g: mergeParts(r.parts, true), gl: mergeParts(rl.parts, true), lg: mergeParts(r.lightParts), len: r.len, wid: r.wid, tailY: r.tailY, wheelPos: r.wheelPos || [], roofY: r.roofY, chmslZ: r.chmslZ };
      shapeCache.set(kind + ek, base);
    }
    geoCache.set(key, Object.assign({}, base, { g: recolor(base.g, body), gl: recolor(base.gl, body) }));
  }
  return geoCache.get(key);
}
const markCol = new THREE.Color(PAINT_MARK), paintCol = new THREE.Color();
function recolor(g, body) {
  const out = g.clone(), ca = out.attributes.color.array; paintCol.set(body);
  for (let i = 0; i < ca.length; i += 3) {
    if (Math.abs(ca[i] - markCol.r) + Math.abs(ca[i + 1] - markCol.g) + Math.abs(ca[i + 2] - markCol.b) < 1e-3) { ca[i] = paintCol.r; ca[i + 1] = paintCol.g; ca[i + 2] = paintCol.b; }
  }
  return out;
}
// Dynamic time-of-day PMREM reflection map (cached per sky state so cars and asphalt reflect the actual time of day)
const envCache = new Map();
function makeEnv(skyTop, fogCol, sunGlow, nightAmt) {
  const sTop = skyTop || C.look.skyTop, sFog = fogCol || C.look.fog, sGlow = sunGlow || C.look.sunGlow, nA = nightAmt != null ? nightAmt : (C.look.night || 0);
  const key = `${sTop}|${sFog}|${sGlow}|${nA.toFixed(1)}`;
  if (envCache.has(key)) return envCache.get(key);
  const tex = canvasTex(512, 256, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, sTop);
    sky.addColorStop(0.62, sFog);
    sky.addColorStop(0.94, nA > 0.7 ? sFog : '#fff8ee');
    sky.addColorStop(1, sGlow);
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.5);
    // Overhead softbox highlight strips toned by night intensity so midnight reflections stay dark & dramatic
    const sb = (1 - nA * 0.65) * 0.28;
    g.fillStyle = `rgba(255,255,255,${sb.toFixed(2)})`;
    g.fillRect(0, h * 0.14, w, h * 0.035);
    g.fillRect(0, h * 0.28, w, h * 0.025);
    const sd = SUN_DIR, u = (Math.atan2(sd.z, sd.x) / (Math.PI * 2) + 0.5) * w, v = (0.5 - Math.asin(clamp(sd.y, -1, 1)) / Math.PI) * h;
    for (const du of [-w, 0, w]) {
      const gr = g.createRadialGradient(u + du, v, 0, u + du, v, 64);
      gr.addColorStop(0, nA > 0.75 ? sGlow : '#ffffff'); gr.addColorStop(0.25, sGlow); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(u + du - 64, v - 64, 128, 128);
    }
    let x = 0;
    while (x < w) {
      const bw = 4 + Math.random() * 14, bh = 4 + Math.random() * (C.hills ? 14 : 30);
      g.fillStyle = nA > 0.65 ? `rgba(255,212,140,${0.18 + Math.random() * 0.2})` : `rgba(${C.hills ? '220,208,185' : '90,115,145'},${0.45 + Math.random() * 0.3})`;
      g.fillRect(x, h / 2 - bh, bw, bh);
      x += bw + Math.random() * 5;
    }
    const gd = g.createLinearGradient(0, h / 2, 0, h);
    gd.addColorStop(0, nA > 0.65 ? '#262b38' : '#7c766e'); gd.addColorStop(0.2, nA > 0.65 ? '#151822' : '#3a3d45'); gd.addColorStop(1, '#121318');
    g.fillStyle = gd; g.fillRect(0, h / 2, w, h / 2);
  });
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(tex).texture; pm.dispose(); tex.dispose();
  envCache.set(key, env);
  return env;
}
let ENV = makeEnv();
const carMat = [
  new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.46, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.035, reflectivity: 0.95, envMap: ENV, envMapIntensity: 1.7 }),
  // translucent automotive glass so the 3D cabin interior and swinging mirror charm are visible through the windshield
  new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.02, transparent: true, opacity: 0.56, envMap: ENV, envMapIntensity: 2.0 }),
  new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.08, roughness: 0.72, envMap: ENV, envMapIntensity: 0.55 }),
  new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.96, roughness: 0.14, envMap: ENV, envMapIntensity: 1.85 })
];
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

// blob shadows
const shadowTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
shadowTex.colorSpace = THREE.NoColorSpace;
const MAXS = 180;
const shadowGeo = new THREE.PlaneGeometry(1, 1); shadowGeo.rotateX(-Math.PI / 2);
const shadows = new THREE.InstancedMesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), MAXS);
shadows.frustumCulled = false; scene.add(shadows);

// ---------- scenery ----------
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// scenery is cut into square cells, one instanced mesh each, so the camera and the
// shadow pass skip what they can't see and render() hides cells lost in the fog
// lod: { near, geo } draws the cell in full detail only while the camera is within `near` metres of its edge,
// and past that in `geo` (a plain shape) or not at all; a few pixels of posts and ledges far off cost the GPU the same as near
const CHUNK = 1000, CHUNKS = [];
function makeInstanced(geo, mat, list, colored, castShadow = true, lod = null) {
  // small batches stay whole: splitting them costs more draw calls than it saves
  const tris = (geo.index ? geo.index.count : geo.attributes.position.count) / 3, whole = tris * list.length < 100000;
  const cells = new Map();
  for (const it of list) {
    const k = whole ? 0 : Math.floor(it.x / CHUNK) + ',' + Math.floor(it.z / CHUNK);
    let a = cells.get(k); if (!a) { a = []; cells.set(k, a); } a.push(it);
  }
  const c = new THREE.Color();
  for (const part of cells.values()) {
    const im = new THREE.InstancedMesh(geo, mat, part.length);
    part.forEach((it, i) => {
      tmpQ.setFromAxisAngle(UP, it.yaw || 0);
      tmpM.compose(tmpV.set(it.x, it.y, it.z), tmpQ, tmpS.set(it.sx, it.sy, it.sz));
      im.setMatrixAt(i, tmpM);
      if (colored) im.setColorAt(i, c.set(it.c));
    });
    im.computeBoundingSphere(); im.frustumCulled = true; im.castShadow = castShadow; im.receiveShadow = true;
    scene.add(im); CHUNKS.push(im);
    if (whole || !lod) continue;
    im.userData.near = GPU.soft ? Math.min(lod.near, 150) : lod.near;
    if (!lod.geo) continue;
    // the plain copy shares the same matrices and colours
    const lo = new THREE.InstancedMesh(lod.geo, mat, part.length);
    lo.instanceMatrix = im.instanceMatrix; lo.instanceColor = im.instanceColor;
    lo.boundingSphere = im.boundingSphere; lo.castShadow = false; lo.receiveShadow = true;
    lo.userData.far = im.userData.near; scene.add(lo); CHUNKS.push(lo);
  }
}

// no buildings inside a landmark's clear ring; `view` widens it so a tall landmark shows over the street
const lmZones = LMS.map((l) => ({ x: l.x, z: l.z, r: l.view || l.clear || 90 }));
function blocked(x, z, r) {
  for (const zz of lmZones) { const dx = x - zz.x, dz = z - zz.z; if (dx * dx + dz * dz < (zz.r + r) ** 2) return true; }
  if (coast && seaDist(x, z) < 40 + r) return true;
  return false;
}

// lowest ground under a footprint, so a building on a slope steps down instead of floating
function baseH(x, z, w, d) {
  let m = groundH(x, z); const r = Math.max(w, d) * 0.6;
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m = Math.min(m, groundH(x + a * r, z + b * r));
  return m - 1.5;
}
function buildScenery() {
  const bList = [], fillList = [], tanks = [], trees = [], palmT = [], palmC = [], crowns = [];
  const glassT = [], roundT = [], taperT = [], balc = [], solar = [], dishes = [], rebar = [], stairs = [], roofs = [], mans = [];
  const o = {};
  // a point on a building in its own frame (x across the road, z along it)
  const local = (x, z, yaw, lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  // stacked balconies on the face that looks at the road
  function addBalconies(x, z, yaw, side, w, dp, g0, h, col) {
    const fl = C.look.windows.floor, floors = Math.floor(h / fl), yb = yaw + (side > 0 ? Math.PI : 0);
    const spots = dp > 14 ? [-dp * 0.27, dp * 0.27] : [R(-dp * 0.2, dp * 0.2)];
    const shape = rand() < 0.5;
    for (const lz of spots) for (let f = 1; f < Math.min(floors, 5); f++) {
      const [px, pz] = local(x, z, yaw, -side * w / 2, lz);
      balc.push({ x: px, y: g0 + f * fl - 0.12, z: pz, sx: 1, sy: 1, sz: shape ? 1 : 0.8, yaw: yb, c: col });
    }
  }
  // what sits on a flat Amman roof: black and white water tanks, solar heaters, dishes,
  // a stair room, and steel bars left for the next floor
  function roofStuff(x, z, yaw, w, dp, y, col, p) {
    const nT = rand() < p ? 1 + Math.floor(rand() * 3) : 0;
    for (let k = 0; k < nT; k++) { const [px, pz] = local(x, z, yaw, R(-w * 0.35, w * 0.35), R(-dp * 0.35, dp * 0.35)); tanks.push({ x: px, y, z: pz, sx: 1, sy: 1, sz: 1, yaw: 0, c: pick(C.look.tanks) }); }
    if (rand() < 0.55 * p) { const [px, pz] = local(x, z, yaw, R(-w * 0.3, w * 0.3), R(-dp * 0.3, dp * 0.3)); solar.push({ x: px, y, z: pz, sx: 1, sy: 1, sz: 1, yaw: R(-0.3, 0.3) }); }
    if (rand() < 0.35 * p) { const [px, pz] = local(x, z, yaw, R(-w * 0.4, w * 0.4), R(-dp * 0.4, dp * 0.4)); dishes.push({ x: px, y, z: pz, sx: 1, sy: 1, sz: 1, yaw: R(2.2, 3.4) }); }
    if (rand() < 0.4 * p) { const [px, pz] = local(x, z, yaw, R(-w * 0.2, w * 0.2), R(-dp * 0.2, dp * 0.2)); stairs.push({ x: px, y: y - 0.2, z: pz, sx: 3.2, sy: 3, sz: 3.6, yaw, c: col }); }
    if (rand() < 0.22 * p) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const [px, pz] = local(x, z, yaw, a * (w / 2 - 0.4), b * (dp / 2 - 0.4)); rebar.push({ x: px, y, z: pz, sx: 0.35, sy: R(1.2, 2.2), sz: 0.35, yaw }); }
  }
  const occ = new Map(); // occupancy grid to stop overlaps
  const free = (x, z, r) => { const n = Math.ceil(r / 10); const cx = Math.floor(x / 10), cz = Math.floor(z / 10); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (occ.has((cx + a) + ',' + (cz + b))) return false; return true; };
  const mark = (x, z, r) => { const n = Math.ceil(r / 10); const cx = Math.floor(x / 10), cz = Math.floor(z / 10); for (let a = -n + 1; a <= n - 1; a++) for (let b = -n + 1; b <= n - 1; b++) occ.set((cx + a) + ',' + (cz + b), 1); };
  for (const side of [-1, 1]) {
    let s = R(0, 20);
    while (s < L) {
      const zn = C.zones[zoneAt[Math.min(N - 1, Math.floor(s / ds))]];
      const rows = zn.rows;
      for (let r = 0; r < rows; r++) {
        const tall = zn.tallP && rand() < zn.tallP && r < 2;
        const w = tall ? R(zn.tw[0], zn.tw[1]) : R(zn.w[0], zn.w[1]);
        const dp = tall ? R(zn.tw[0], zn.tw[1]) : R(zn.d[0], zn.d[1]);
        const h = tall ? R(zn.th[0], zn.th[1]) : R(zn.h[0], zn.h[1]);
        const lat = side * (HW + zn.setback + r * zn.rowGap + dp / 2 + R(0, zn.jitter));
        curveAt(s + R(-4, 4), lat, o);
        const rad = Math.max(w, dp) * 0.72;
        const nr = nearestRoad(o.x, o.z);
        if (nr.d < HW + 6 + rad + bayW(nr.i * ds)) continue;
        // exclude buildings from the Dubai Metro viaduct corridor so skyscrapers never clip the rail deck
        if (C.metro && side === C.metro.side && s > C.metro.from * L - 60 && s < C.metro.to * L + 60 && Math.abs(Math.abs(lat) - (HW + C.metro.off)) < 14 + rad * 0.55) continue;
        if (blocked(o.x, o.z, rad)) continue;
        if (!free(o.x, o.z, rad * 0.8)) continue;
        mark(o.x, o.z, rad * 0.8);
        const g0 = groundH(o.x, o.z, nr), gy = C.hills ? baseH(o.x, o.z, w, dp) : g0 - 0.5;
        const yaw = yawOf(o.tx, o.tz) + (zn.skew ? R(-zn.skew, zn.skew) : 0);
        const col = tall ? pick(zn.tallColors) : pick(zn.colors);
        const extraH = g0 - gy, roofY = g0 + h;
        let shape = 'box';
        if (tall && zn.shapes) {
          shape = pick(zn.shapes);
          (shape === 'box' ? (zn.curtain ? glassT : bList) : shape === 'round' ? roundT : taperT).push({ x: o.x, y: gy, z: o.z, sx: w, sy: h + extraH, sz: shape === 'box' ? dp : w, yaw, c: col });
        } else ((tall || h > 14) && zn.curtain ? glassT : bList).push({ x: o.x, y: gy, z: o.z, sx: w, sy: h + extraH, sz: dp, yaw, c: col });
        if (!tall && zn.balcony && r < 2) addBalconies(o.x, o.z, yaw, side, w, dp, g0, h, col);
        // a pitched tin roof on low houses, in the rust, blue and green of painted iron sheets
        if (!tall && zn.roof && h < 14) roofs.push({ x: o.x, y: roofY - 0.1, z: o.z, sx: w * 1.08, sy: R(1.1, 2.2), sz: dp * 1.08, yaw: yaw + (rand() < 0.5 ? Math.PI / 2 : 0), c: pick(C.look.roofs) });
        if (!tall && zn.tanks) roofStuff(o.x, o.z, yaw, w, dp, roofY, col, r < 3 ? 1 : 0.6);
        // Paris: a grey zinc mansard roof with sloping sides on top of the stone block
        if (!tall && zn.mansard) mans.push({ x: o.x, y: roofY - 0.1, z: o.z, sx: w, sy: R(3.2, 4.6), sz: dp, yaw, c: pick(C.look.mansard) });
        if (tall && zn.crown && rand() < 0.7) {
          const ch = R(8, 28), ck = R(0.45, 0.7);
          // shape-matched crown setbacks so round/tapered towers never wear mismatched rectangular hats
          const targetArr = shape === 'round' ? roundT : shape === 'taper' ? taperT : (zn.curtain ? glassT : bList);
          targetArr.push({ x: o.x, y: roofY, z: o.z, sx: w * ck, sy: ch, sz: (shape === 'box' ? dp : w) * ck, yaw, c: col });
          if (rand() < 0.5) crowns.push({ x: o.x, y: roofY + ch, z: o.z, sx: 0.6, sy: R(10, 35), sz: 0.6, yaw: 0 });
        }
      }
      // roadside trees
      if (zn.tree && rand() < zn.treeP) {
        const underRail = C.metro && side === C.metro.side && s > C.metro.from * L && s < C.metro.to * L;
        let lat = side * (HW + (underRail ? R(2.5, 4) : R(3, zn.setback - 2)));
        if (Math.abs(lat) < SW_OUT + 1.2) lat = side * (SW_OUT + 1.2 + (Math.abs(lat) - HW - 2.5) * 0.4); // keep the sidewalk clear
        lat += side * bayW(s);
        curveAt(s + R(0, 10), lat, o);
        const nr = nearestRoad(o.x, o.z);
        if (nr.d > HW + 2.5 && !blocked(o.x, o.z, 3)) {
          const gy = groundH(o.x, o.z, nr);
          if (zn.tree === 'palm') {
            const h = R(7, 12);
            palmT.push({ x: o.x, y: gy, z: o.z, sx: 1, sy: h, sz: 1, yaw: 0 });
            palmC.push({ x: o.x, y: gy + h, z: o.z, sx: R(0.9, 1.2), sy: 1, sz: R(0.9, 1.2), yaw: R(0, 6) });
          } else {
            // a list of kinds picks one per tree: flat topped acacias, purple jacarandas, olives, cypresses
            const kind = zn.tree === 'mix' ? (rand() < 0.5 ? 'cypress' : 'olive') : Array.isArray(zn.tree) ? pick(zn.tree) : zn.tree;
            const cy = kind === 'cypress', ac = kind === 'acacia', wide = ac ? R(5, 8) : R(1.6, 2.4);
            trees.push({ x: o.x, y: gy, z: o.z, sx: cy ? 1 : wide, sy: cy ? R(7, 12) : ac ? R(5.5, 8) : R(2.5, 3.5), sz: cy ? 1 : wide * R(0.85, 1.1), yaw: R(0, 6), c: cy ? C.look.treeDark : kind === 'jacaranda' ? pick(C.look.jacaranda) : C.look.treeLight, kind });
          }
        }
      }
      s += R(zn.spacing[0], zn.spacing[1]);
    }
  }
  // fill the rest of the city so it reads as a city from a distance
  if (C.fill) {
    const pad = C.fill.pad;
    for (let k = 0; k < C.fill.count; k++) {
      const x = R(minX - pad, maxX + pad), z = R(minZ - pad, maxZ + pad);
      const nr = nearestRoad(x, z);
      const zn = C.zones[nr.i >= 0 ? zoneAt[nr.i] : C.fill.zone] || C.zones[C.fill.zone];
      const w = R(zn.w[0], zn.w[1]), dp = R(zn.d[0], zn.d[1]), h = R(zn.h[0], zn.h[1]) * R(0.7, 1.1);
      const rad = Math.max(w, dp) * 0.72;
      if (nr.i >= 0 && nr.d < HW + 12 + rad) continue;
      if (blocked(x, z, rad) || !free(x, z, rad * 0.8)) continue;
      mark(x, z, rad * 0.8);
      const g0 = groundH(x, z, nr), gy = C.hills ? baseH(x, z, w, dp) : g0 - 0.5, yaw = R(-0.4, 0.4) + (C.fill.yaw || 0), col = pick(zn.colors);
      fillList.push({ x, y: gy, z, sx: w, sy: h + g0 - gy, sz: dp, yaw, c: col });
      if (zn.tanks && rand() < 0.35) roofStuff(x, z, yaw, w, dp, g0 + h, col, 0.6);
      if (zn.roof && h < 14) roofs.push({ x, y: g0 + h - 0.1, z, sx: w * 1.08, sy: R(1.1, 2.2), sz: dp * 1.08, yaw, c: pick(C.look.roofs) });
      if (zn.mansard) mans.push({ x, y: g0 + h - 0.1, z, sx: w, sy: R(3.2, 4.6), sz: dp, yaw, c: pick(C.look.mansard) });
    }
  }
  // 3D compound architectural building geometry: plinth, shaft, corner pilasters, belt ledge, overhanging roof cornice & parapet wall
  const bGeo = mergeParts([
    box(0xffffff, 0, 0.06, 0, 1.02, 0.12, 1.02),
    box(0xffffff, 0, 0.50, 0, 0.98, 0.84, 0.98),
    box(0xffffff, 0, 0.20, 0, 1.015, 0.025, 1.015),
    box(0xffffff, -0.48, 0.50, -0.48, 0.075, 0.88, 0.075),
    box(0xffffff, 0.48, 0.50, -0.48, 0.075, 0.88, 0.075),
    box(0xffffff, -0.48, 0.50, 0.48, 0.075, 0.88, 0.075),
    box(0xffffff, 0.48, 0.50, 0.48, 0.075, 0.88, 0.075),
    box(0xffffff, 0, 0.935, 0, 1.05, 0.035, 1.05),
    box(0xffffff, 0, 0.975, 0.485, 1.02, 0.05, 0.045),
    box(0xffffff, 0, 0.975, -0.485, 1.02, 0.05, 0.045),
    box(0xffffff, 0.485, 0.975, 0, 0.045, 0.05, 0.94),
    box(0xffffff, -0.485, 0.975, 0, 0.045, 0.05, 0.94)
  ]);
  const winMat = windowMaterial(C.look.windows);
  // past a few hundred metres a building is a plain box; the window shader still draws its face
  const plain = BOX.clone(); plain.translate(0, 0.5, 0);
  const bLod = { near: 450, geo: plain }, clutter = { near: 450 }, treesLod = { near: 800 };
  makeInstanced(bGeo, winMat, bList, true, true, bLod);
  if (fillList.length) makeInstanced(bGeo, winMat, fillList, true, false, bLod);
  if (glassT.length + roundT.length + taperT.length) {
    const gm = windowMaterial(C.look.windows, true);
    if (glassT.length) {
      // Multi-tiered curtain-wall skyscraper: podium, main shaft, vertical architectural fins, upper setback tier & crown
      const glassGeo = mergeParts([
        box(0xffffff, 0, 0.045, 0, 1.06, 0.09, 1.06),
        box(0xffffff, 0, 0.45, 0, 0.98, 0.78, 0.98),
        box(0xffffff, 0, 0.89, 0, 0.84, 0.14, 0.84),
        box(0xffffff, 0, 0.98, 0, 0.66, 0.045, 0.66),
        box(0xffffff, -0.32, 0.46, 0, 0.03, 0.84, 1.02),
        box(0xffffff, 0, 0.46, 0, 0.03, 0.84, 1.02),
        box(0xffffff, 0.32, 0.46, 0, 0.03, 0.84, 1.02),
        box(0xffffff, 0, 0.46, -0.32, 1.02, 0.84, 0.03),
        box(0xffffff, 0, 0.46, 0, 1.02, 0.84, 0.03),
        box(0xffffff, 0, 0.46, 0.32, 1.02, 0.84, 0.03),
        box(0xffffff, -0.49, 0.47, -0.49, 0.055, 0.90, 0.055),
        box(0xffffff, 0.49, 0.47, -0.49, 0.055, 0.90, 0.055),
        box(0xffffff, -0.49, 0.47, 0.49, 0.055, 0.90, 0.055),
        box(0xffffff, 0.49, 0.47, 0.49, 0.055, 0.90, 0.055)
      ]);
      makeInstanced(glassGeo, gm, glassT, true, true);
    }
    if (roundT.length) {
      const rg = mergeParts([
        { g: CYL(0.54, 0.56, 0.08, 20), c: 0xffffff, y: 0.04 },
        { g: CYL(0.49, 0.50, 0.78, 24), c: 0xffffff, y: 0.45 },
        { g: CYL(0.41, 0.44, 0.14, 20), c: 0xffffff, y: 0.90 },
        { g: CYL(0.28, 0.34, 0.06, 16), c: 0xffffff, y: 0.99 }
      ]);
      makeInstanced(rg, gm, roundT, true, true);
    }
    if (taperT.length) {
      const c1 = new THREE.CylinderGeometry(0.36, 0.62, 0.88, 4, 1).toNonIndexed(); c1.rotateY(Math.PI / 4); c1.translate(0, 0.46, 0);
      const c2 = new THREE.CylinderGeometry(0.18, 0.35, 0.14, 4, 1).toNonIndexed(); c2.rotateY(Math.PI / 4); c2.translate(0, 0.95, 0);
      const tg = mergeParts([box(0xffffff, 0, 0.03, 0, 0.92, 0.06, 0.92), { g: c1, c: 0xffffff }, { g: c2, c: 0xffffff }]);
      makeInstanced(tg, gm, taperT, true, true);
    }
  }
  if (balc.length) {
    // Sculpted 3D balcony: cantilevered floor slab with drip edge, stone half-wall, tinted glass balustrade & dark metal handrail
    const bg = mergeParts([
      box(0xffffff, 0.68, 0, 0, 1.38, 0.22, 3.3),
      box(0xffffff, 1.30, 0.34, 0, 0.12, 0.48, 3.3),
      box(0xffffff, 0.68, 0.34, 1.60, 1.36, 0.48, 0.11),
      box(0xffffff, 0.68, 0.34, -1.60, 1.36, 0.48, 0.11),
      box(0x2d3c4a, 1.30, 0.76, 0, 0.05, 0.36, 3.18),
      box(0x2d3c4a, 0.68, 0.76, 1.60, 1.28, 0.36, 0.05),
      box(0x2d3c4a, 0.68, 0.76, -1.60, 1.28, 0.36, 0.05),
      box(0x3a3d42, 1.30, 0.98, 0, 0.08, 0.06, 3.32)
    ]);
    makeInstanced(bg, new THREE.MeshLambertMaterial({ vertexColors: true }), balc, true, false, clutter);
  }
  if (solar.length) {
    const sg = mergeParts([box(0x1d2a3a, 0, 1.0, 0.2, 2.0, 0.06, 1.3, { rx: -0.7 }), box(0x9a9a9a, 0, 0.5, 0.45, 2.0, 1.0, 0.06), { g: CYL(0.28, 0.28, 2.0, 8), c: 0xe8e8e4, x: 0, y: 1.45, z: -0.35, rz: Math.PI / 2 }]);
    makeInstanced(sg, new THREE.MeshLambertMaterial({ vertexColors: true }), solar, false, false, clutter);
  }
  if (dishes.length) {
    const dg = mergeParts([{ g: CYL(0.45, 0.12, 0.18, 9), c: 0xe9e9e6, y: 1.0, rx: 1.1 }, box(0x777777, 0, 0.5, 0, 0.06, 1.0, 0.06)]);
    makeInstanced(dg, new THREE.MeshLambertMaterial({ vertexColors: true }), dishes, false, false, clutter);
  }
  if (rebar.length) { const rg = BOX.clone(); rg.translate(0, 0.5, 0); makeInstanced(rg, new THREE.MeshLambertMaterial({ color: 0x9a948a }), rebar, false, false, clutter); }
  if (stairs.length) { const sg = BOX.clone(); sg.translate(0, 0.5, 0); makeInstanced(sg, new THREE.MeshLambertMaterial(), stairs, true, false, clutter); }
  if (tanks.length) { const tg = CYL(0.65, 0.65, 1.3, 10, 1, false); tg.translate(0, 0.85, 0); makeInstanced(tg, new THREE.MeshLambertMaterial(), tanks, true, false, clutter); }
  if (crowns.length) {
    const cg = mergeParts([{ g: CYL(0.35, 0.68, 0.45, 8), c: 0xe2e6ea, y: 0.22 }, { g: CYL(0.06, 0.18, 0.65, 6), c: 0xf0f4f8, y: 0.72 }]);
    makeInstanced(cg, new THREE.MeshLambertMaterial({ vertexColors: true }), crowns, false, false);
  }
  if (roofs.length) {
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 1); sh.lineTo(-0.5, 0);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); rg.translate(0, 0, -0.5);
    makeInstanced(rg, new THREE.MeshLambertMaterial(), roofs, true, false);
  }
  if (mans.length) {
    // a square frustum: steep sides up to a smaller flat top, with a row of dormer windows and two chimney stacks
    const fr = new THREE.CylinderGeometry(0.36, 0.72, 1, 4, 1).toNonIndexed(); fr.rotateY(Math.PI / 4); fr.translate(0, 0.5, 0);
    const mg = mergeParts([{ g: fr, c: 0xffffff },
      box(0xe8e2d6, -0.25, 0.42, 0.44, 0.1, 0.34, 0.1), box(0xe8e2d6, 0, 0.42, 0.44, 0.1, 0.34, 0.1), box(0xe8e2d6, 0.25, 0.42, 0.44, 0.1, 0.34, 0.1),
      box(0xe8e2d6, -0.25, 0.42, -0.44, 0.1, 0.34, 0.1), box(0xe8e2d6, 0, 0.42, -0.44, 0.1, 0.34, 0.1), box(0xe8e2d6, 0.25, 0.42, -0.44, 0.1, 0.34, 0.1),
      box(0xb5654a, -0.3, 1.05, 0.1, 0.08, 0.3, 0.22), box(0xb5654a, 0.3, 1.05, -0.1, 0.08, 0.3, 0.22)]);
    makeInstanced(mg, new THREE.MeshLambertMaterial({ vertexColors: true }), mans, true, false);
  }
  const cyp = trees.filter((t) => t.kind === 'cypress'), aca = trees.filter((t) => t.kind === 'acacia'), oli = trees.filter((t) => t.kind !== 'cypress' && t.kind !== 'acacia');
  if (aca.length) {
    // split acacia trunks (slender unstretched bark) from wide umbrella canopies so trunks never stretch 6x wide
    const acaT = aca.map((t) => ({ x: t.x, y: t.y, z: t.z, sx: 1, sy: t.sy, sz: 1, yaw: t.yaw }));
    const tg = mergeParts([
      { g: CYL(0.16, 0.28, 0.74, 6), c: 0x5a4632, y: 0.37 },
      { g: CYL(0.10, 0.15, 0.42, 5), c: 0x5a4632, x: 0.55, y: 0.80, rz: -0.62 },
      { g: CYL(0.10, 0.15, 0.42, 5), c: 0x5a4632, x: -0.55, y: 0.80, rz: 0.62 },
      { g: CYL(0.09, 0.14, 0.38, 5), c: 0x5a4632, z: 0.48, y: 0.80, rx: 0.58 }
    ]);
    makeInstanced(tg, new THREE.MeshLambertMaterial({ vertexColors: true }), acaT, false, true, treesLod);
    const cg = mergeParts([
      { g: CYL(0.52, 0.42, 0.11, 10), c: 0xffffff, y: 0.98 },
      { g: CYL(0.36, 0.38, 0.09, 9), c: 0xeaf2e3, x: 0.16, y: 1.06, z: 0.1 },
      { g: CYL(0.28, 0.32, 0.08, 8), c: 0xd9e6d0, x: -0.18, y: 1.04, z: -0.12 }
    ]);
    makeInstanced(cg, new THREE.MeshLambertMaterial({ vertexColors: true }), aca, true, true, treesLod);
  }
  if (cyp.length) {
    // tiered multi-cluster cypress silhouette instead of a single sharp traffic cone
    const g = mergeParts([
      { g: CYL(0.18, 0.24, 0.22, 6), c: 0x5c432c, y: 0.11 },
      { g: new THREE.ConeGeometry(1.15, 0.48, 8), c: 0xdce6d5, y: 0.36 },
      { g: new THREE.ConeGeometry(0.95, 0.48, 8), c: 0xeef5e8, y: 0.56 },
      { g: new THREE.ConeGeometry(0.68, 0.42, 8), c: 0xffffff, y: 0.78 }
    ]);
    makeInstanced(g, new THREE.MeshLambertMaterial({ vertexColors: true }), cyp, true, true, treesLod);
  }
  if (oli.length) {
    const g = mergeParts([
      { g: CYL(0.14, 0.22, 0.62, 6), c: 0x634b34, y: 0.31 },
      { g: new THREE.IcosahedronGeometry(0.95, 1), c: 0xffffff, x: 0, y: 1.18, z: 0 },
      { g: new THREE.IcosahedronGeometry(0.68, 1), c: 0xe8f0e2, x: 0.48, y: 1.06, z: 0.32 },
      { g: new THREE.IcosahedronGeometry(0.65, 1), c: 0xdce6d5, x: -0.44, y: 1.02, z: -0.30 },
      { g: new THREE.IcosahedronGeometry(0.55, 1), c: 0xf4f8f0, x: -0.22, y: 1.38, z: 0.28 }
    ]);
    makeInstanced(g, new THREE.MeshLambertMaterial({ vertexColors: true }), oli, true, true, treesLod);
  }
  if (palmT.length) {
    const tg = CYL(0.16, 0.29, 1, 8); tg.translate(0, 0.5, 0);
    makeInstanced(tg, new THREE.MeshLambertMaterial({ color: 0x7a5c3e }), palmT, false, true, treesLod);
    // arched 3-segment palm fronds for natural Arabian palm silhouette
    const leaves = [{ g: new THREE.SphereGeometry(0.42, 7, 5), c: 0x4f3b26, x: 0, y: -0.1, z: 0 }];
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2, alt = (k % 2) * 0.14;
      leaves.push({ g: BOX, c: 0x438a38, x: Math.sin(a) * 0.85, y: 0.22 + alt, z: Math.cos(a) * 0.85, sx: 0.44, sy: 0.06, sz: 1.5, ry: a, rx: -0.22 });
      leaves.push({ g: BOX, c: 0x36752e, x: Math.sin(a) * 2.05, y: 0.08 + alt, z: Math.cos(a) * 2.05, sx: 0.38, sy: 0.055, sz: 1.4, ry: a, rx: 0.28 });
      leaves.push({ g: BOX, c: 0x2b6024, x: Math.sin(a) * 3.05, y: -0.58 + alt, z: Math.cos(a) * 3.05, sx: 0.26, sy: 0.05, sz: 1.25, ry: a, rx: 0.72 });
    }
    const lg = mergeParts(leaves);
    makeInstanced(lg, new THREE.MeshLambertMaterial({ vertexColors: true }), palmC, false, true, treesLod);
  }
  // street lights: cobra-head luminaire hoods aligned flush with arm tips + warm additive road light pools at dusk/night
  const poles = [], lamps = [], pools = [];
  for (let s = 0; s < L; s += 42) {
    curveAt(s, 0, o);
    poles.push({ x: o.x, y: o.y + 0.9, z: o.z, sx: 1, sy: 1, sz: 1, yaw: yawOf(o.tx, o.tz) });
    for (const side of [-1, 1]) {
      // arm reaches +-4.65 m from pole center, height 0.9 + 11.42 = 12.32 m
      curveAt(s, side * 4.65, o);
      lamps.push({ x: o.x, y: o.y + 12.32, z: o.z, sx: 1, sy: 1, sz: 1, yaw: yawOf(o.tx, o.tz) });
      pools.push({ x: o.x, y: o.y + 0.05, z: o.z, sx: 11, sy: 1, sz: 16, yaw: yawOf(o.tx, o.tz) });
    }
  }
  const arm = (sg) => [
    box(C.look.pole, sg * 1.6, 11.0, 0, 3.2, 0.13, 0.13, { rz: sg * 0.18 }),
    box(C.look.pole, sg * 3.85, 11.55, 0, 1.65, 0.11, 0.11),
    box(0x2a2e34, sg * 4.65, 11.55, 0, 1.35, 0.16, 0.56) // cobra-head luminaire hood
  ];
  const pg = mergeParts([{ g: CYL(0.11, 0.2, 11.2, 8), c: C.look.pole, y: 5.6 }, box(C.look.pole, 0, 0.15, 0, 0.6, 0.3, 0.6), ...arm(1), ...arm(-1)]);
  makeInstanced(pg, new THREE.MeshLambertMaterial({ vertexColors: true }), poles, false, true);
  LAMP_MAT.color.set(C.look.night > 0.3 ? 0xffdfa8 : 0xd8d8d0);
  makeInstanced(new THREE.BoxGeometry(1.18, 0.14, 0.44), LAMP_MAT, lamps, false, false);
  const poolGeo = new THREE.PlaneGeometry(1, 1); poolGeo.rotateX(-Math.PI / 2);
  makeInstanced(poolGeo, LAMP_POOL_MAT, pools, false, false);
}

const LAMP_MAT = new THREE.MeshBasicMaterial({ color: 0xd8d8d0, toneMapped: false });
const LAMP_POOL_TEX = canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,214,142,0.52)'); gr.addColorStop(0.55, 'rgba(255,192,112,0.18)'); gr.addColorStop(1, 'rgba(255,180,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const LAMP_POOL_MAT = new THREE.MeshBasicMaterial({ map: LAMP_POOL_TEX, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const nightMats = [];
function nightMat(color, nightEmissive, dayEmissive, extra) {
  const m = lam(color, Object.assign({ emissive: C.look.night > 0.3 ? nightEmissive : (dayEmissive || 0x000000) }, extra || {}));
  nightMats.push({ m, n: new THREE.Color(nightEmissive), d: new THREE.Color(dayEmissive || 0x000000) });
  return m;
}

// ---------- time of day and weather ----------
// "auto" keeps the city's own light; the others swap the sky, sun, fog and how many windows are lit
const TIMES = {
  morning: { skyTop: '#5f97d6', fog: '#d6dfe6', sunGlow: '#fff1cf', sunDir: [0.75, 0.42, 0.35], sunColor: 0xfff0d8, sun: 2.0, skyLight: 0xd8e8f6, groundLight: 0xa3957c, hemi: 1.15, night: 0, exposure: 1.0, clouds: 0.35, cloudColor: '#ffffff' },
  noon: { skyTop: '#6f9fcf', fog: '#dccaa6', sunGlow: '#ffd59a', sunDir: [-0.7, 0.45, 0.25], sunColor: 0xffe1b0, sun: 1.9, skyLight: 0xcfe1f2, groundLight: 0xb59c73, hemi: 1.15, night: 0, exposure: 1.0, clouds: 0.5, cloudColor: '#fbf7f0' },
  sunset: { skyTop: '#26295a', fog: '#e3a98a', sunGlow: '#ffb070', sunDir: [-0.8, 0.12, -0.45], sunColor: 0xffa26b, sun: 1.7, skyLight: 0x9aa3d6, groundLight: 0x6b5040, hemi: 1.55, night: 0.8, exposure: 1.2, clouds: 0.3, cloudColor: '#f1b49a' },
  night: { skyTop: '#03061a', fog: '#1a2238', sunGlow: '#7d8dbf', sunDir: [0.35, 0.55, -0.6], sunColor: 0x9fb4e6, sun: 0.45, skyLight: 0x5a6a99, groundLight: 0x221c18, hemi: 0.8, night: 1, exposure: 1.2, clouds: 0.12, cloudColor: '#2c3452', stars: 1, fogK: 0.75 }
};
// weather: Amman gets winter rain and mist, Dubai a sandstorm (CITY.weather picks which)
const WEATHER = {
  rain: { fogTo: '#8e979f', fogMix: 0.65, fogK: 0.32, sunK: 0.3, hemiK: 0.85, clouds: 1, cloudColor: '#9aa1a8', skyMix: 0.55 },
  dust: { fogTo: '#c9a26a', fogMix: 0.8, fogK: 0.14, sunK: 0.45, hemiK: 0.95, clouds: 0, cloudColor: '#c9a26a', skyMix: 0.75 }
};
// Three.js r160 uses physically-based decay=2 by default, which kills a 90m spotlight; decay=0 gives crisp long-throw road beams
const headlight = new THREE.SpotLight(0xfff1d6, 0, 115, 0.52, 0.65, 0);
// the light and its target must never sit on the same spot, or the light's direction comes out as NaN and the ground turns dark
headlight.position.set(0, 1, 0); headlight.target.position.set(0, 0, -10); headlight.visible = false;
scene.add(headlight); scene.add(headlight.target);
const atm = { night: C.look.night, wx: null, lightning: 0 };
const mixHex = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
function applyTime() {
  // kids always drive on a clear, sunny morning
  const L = Object.assign({}, C.look, TIMES[game.kids ? 'morning' : settings.time] || {});
  const W = settings.weather && !game.kids ? WEATHER[C.weather] : null;
  const fogK = (L.fogK || 1) * (W ? W.fogK : 1);
  const fog = W ? mixHex(L.fog, W.fogTo, W.fogMix) : new THREE.Color(L.fog);
  scene.fog.color.copy(fog); scene.background.copy(fog);
  // without a graphics card, thick fog lets the far city go undrawn
  const softK = GPU.soft ? Math.min(1, 1000 / C.look.fogFar) : 1;
  scene.fog.near = C.look.fogNear * fogK * softK; scene.fog.far = C.look.fogFar * fogK * softK;
  hemi.color.set(L.skyLight); hemi.groundColor.set(L.groundLight); hemi.intensity = L.hemi * (W ? W.hemiK : 1);
  sun.color.set(L.sunColor); sun.intensity = L.sun * (W ? W.sunK : 1);
  SUN_DIR.fromArray(L.sunDir).normalize();
  renderer.toneMappingExposure = L.exposure || 1;
  const u = scene.userData.sky.material.uniforms;
  u.top.value.copy(W ? mixHex(L.skyTop, fog, W.skyMix) : new THREE.Color(L.skyTop)); u.hor.value.copy(fog);
  u.glow.value.copy(W ? mixHex(L.sunGlow, fog, 0.7) : new THREE.Color(L.sunGlow)); u.sdir.value.copy(SUN_DIR);
  u.clouds.value = W ? W.clouds : L.clouds || 0; u.cloudCol.value.set(W ? W.cloudColor : L.cloudColor || '#ffffff');
  u.stars.value = W ? 0 : L.stars || 0;
  ATM_U.top.value.copy(u.top.value); ATM_U.hor.value.copy(fog);
  ATM_U.glow.value.copy(u.glow.value); ATM_U.sdir.value.copy(SUN_DIR);
  // dark skies switch on more windows, the street lamps, road pools, landmark glows and your headlights
  const night = Math.min(1, L.night + (W ? 0.25 : 0));
  ATM_U.night.value = night; atm.night = night; atm.wx = W ? C.weather : null;
  LAMP_MAT.color.set(night > 0.3 ? 0xffdfa8 : 0xd8d8d0);
  LAMP_POOL_MAT.opacity = night > 0.3 ? clamp((night - 0.25) * 0.9, 0, 0.72) : 0;
  for (const nm of nightMats) nm.m.emissive.copy(nm.d).lerp(nm.n, smooth(0.25, 0.75, night));
  // dynamic time-of-day PMREM envMap on both cars and road (eliminates pitch-black asphalt and daytime reflections at night)
  const env = makeEnv('#' + u.top.value.getHexString(), '#' + fog.getHexString(), '#' + u.glow.value.getHexString(), night);
  ENV = env;
  for (const cm of carMat) { cm.envMap = env; cm.needsUpdate = true; }
  if (roadMat) {
    const wet = atm.wx === 'rain';
    roadMat.envMap = env;
    roadMat.roughness = wet ? 0.22 : 0.56;
    roadMat.metalness = wet ? 0.28 : 0.14;
    roadMat.envMapIntensity = wet ? 1.65 : (0.85 + night * 0.25);
    roadMat.needsUpdate = true;
  }
  headlight.intensity = night > 0.45 ? 3.8 * night : 0;
  headlight.visible = headlight.intensity > 0;
  if (player.beams) player.beams.visible = headlight.visible;
  $('#wx').hidden = !W; $('#wx').dataset.kind = W ? C.weather : '';
  SND.weather(W ? C.weather : null);
  // the time of day lends the pixel palette its sky, haze and glow, and a darker step of each
  const srgb = (col) => hexV(col.getHexString()), dark = (col, k) => srgb(col.clone().multiplyScalar(k));
  const tc = [srgb(u.top.value), srgb(fog), srgb(u.glow.value), srgb(fog.clone().lerp(u.top.value, 0.5)), dark(u.top.value, 0.45), dark(fog, 0.35), dark(fog, 0.6), hexV(L.winLit || '#ffd58a')];
  for (let i = 0; i < PIX_TIME; i++) PIX_PAL[PIX_CITY + i].copy(tc[i]);
}
// rain streaks or blowing sand, drawn flat over the picture
const wxEl = $('#wx'), wxG = wxEl.getContext('2d'); const wxP = []; let wxW = innerWidth, wxH = innerHeight;
function drawWeather(dt) {
  if (!atm.wx || wxEl.hidden) return;
  const w = wxW, h = wxH;
  if (wxEl.width !== w || wxEl.height !== h) { wxEl.width = w; wxEl.height = h; wxP.length = 0; }
  const rain = atm.wx === 'rain', n = rain ? 170 : 90, spd = game.mode === 'drive' ? player.v : 0;
  while (wxP.length < n) wxP.push({ x: Math.random() * w, y: Math.random() * h, z: 0.4 + Math.random() * 0.6, s: Math.random() });
  wxG.clearRect(0, 0, w, h);
  if (rain) {
    // subtle occasional sky lightning flash + wet tire spray sparks behind fast player car
    if (atm.lightning > 0) {
      atm.lightning = Math.max(0, atm.lightning - dt * 4.5);
      wxG.fillStyle = `rgba(220,235,255,${(atm.lightning * 0.22).toFixed(3)})`;
      wxG.fillRect(0, 0, w, h * 0.55);
    } else if (!game.paused && !calmMotion && settings.fx && Math.random() < dt * 0.06) atm.lightning = 1;
    if (game.mode === 'drive' && !game.walk && spd > 14 && Math.random() < dt * 22) {
      spawnSparks(P.x - P.fx * (player.len * 0.45), P.y + 0.18, P.z - P.fz * (player.len * 0.45), 1, 'rgba(205,222,238,0.65)');
    }
    wxG.strokeStyle = 'rgba(210,222,235,0.42)'; wxG.lineWidth = 1.2; wxG.beginPath();
    const slant = 0.12 + spd * 0.012;
    for (const p of wxP) {
      // drops fall and, at speed, fly out from the middle of the screen
      const len = (14 + spd * 0.5) * p.z;
      const dx = (p.x - w / 2) / w * spd * 0.02 * p.z;
      p.y += (900 + spd * 14) * p.z * dt; p.x += (dx * 60 + slant * 300 * p.z) * dt;
      if (p.y > h || p.x < 0 || p.x > w) { p.y = -20; p.x = Math.random() * w; }
      wxG.moveTo(p.x, p.y); wxG.lineTo(p.x - slant * len, p.y - len);
    }
    wxG.stroke();
  } else {
    for (const p of wxP) {
      p.x -= (120 + spd * 6) * p.z * dt * (p.s > 0.5 ? 1 : 0.7); p.y += Math.sin(p.x * 0.01 + p.s * 6) * 20 * dt;
      if (p.x < -20) { p.x = w + 20; p.y = Math.random() * h; }
    }
    // one path per shade instead of one per grain
    for (let b = 0; b < 3; b++) {
      wxG.fillStyle = `rgba(214,178,118,${0.23 + 0.1 * b})`; wxG.beginPath();
      for (const p of wxP) { if (Math.min(2, Math.floor((p.z - 0.4) / 0.2)) !== b) continue; const r = 1 + 2.4 * p.z; wxG.moveTo(p.x + r, p.y); wxG.arc(p.x, p.y, r, 0, 6.283); }
      wxG.fill();
    }
  }
}

// ---------- Dubai Metro: an elevated line beside the road, with gold stations and a moving train ----------
const metro = { cars: [], pos: 0 };
function buildMetro() {
  const M = C.metro; if (!M) return;
  const lat = M.side * (HW + M.off), H = 11, step = 32, t0 = M.from * L, t1 = M.to * L;
  const a = {}, b = {}, beams = [], piers = [], caps = [];
  for (let s = t0; s < t1; s += step) {
    curveAt(s, lat, a); curveAt(s + step, lat, b);
    if (blocked(a.x, a.z, 5) || blocked(b.x, b.z, 5)) continue;
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    beams.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + H, z: (a.z + b.z) / 2, sx: 1, sy: 1, sz: len + 0.2, yaw: yawOf(dx / len, dz / len) });
    const gy = groundH(a.x, a.z);
    piers.push({ x: a.x, y: gy, z: a.z, sx: 1.7, sy: a.y + H - gy - 0.8, sz: 1.7, yaw: yawOf(dx / len, dz / len) });
    caps.push({ x: a.x, y: a.y + H - 1.6, z: a.z, sx: 1, sy: 1, sz: 1, yaw: yawOf(dx / len, dz / len) });
  }
  // the deck: a wide box girder with low walls and two rails on top
  const deck = mergeParts([box(0xd9d6cf, 0, -0.5, 0, 7.6, 1.0, 1), box(0xc9c5bc, 0, -1.15, 0, 4.2, 0.5, 1), box(0xe4e1da, 3.7, 0.35, 0, 0.2, 0.7, 1), box(0xe4e1da, -3.7, 0.35, 0, 0.2, 0.7, 1), box(0x6a6d70, 1.8, 0.08, 0, 1.6, 0.16, 1), box(0x6a6d70, -1.8, 0.08, 0, 1.6, 0.16, 1)]);
  makeInstanced(deck, new THREE.MeshLambertMaterial({ vertexColors: true }), beams, false);
  const pg = BOX.clone(); pg.translate(0, 0.5, 0);
  makeInstanced(pg, new THREE.MeshLambertMaterial({ color: 0xd2cec6 }), piers, false);
  const cg = new THREE.CylinderGeometry(3.6, 0.9, 1.6, 4, 1); cg.rotateY(Math.PI / 4); cg.scale(1.5, 1, 0.5); cg.translate(0, 0.8, 0); cg.computeVertexNormals();
  makeInstanced(cg, new THREE.MeshLambertMaterial({ color: 0xd2cec6 }), caps, false);
  // stations: a long shell over the tracks, gold unless the city picks another color
  const gold = new THREE.MeshStandardMaterial({ color: M.station || 0xc9a453, metalness: M.metal ?? 0.7, roughness: 0.32, envMap: ENV });
  const shell = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const f of M.stations) {
    curveAt(f * L, lat, a); if (blocked(a.x, a.z, 30)) continue;
    const g = new THREE.Group(); g.position.set(a.x, a.y + H, a.z); g.rotation.y = yawOf(a.tx, a.tz);
    const sh = new THREE.Mesh(shell, gold); sh.scale.set(9, 7, 48); sh.position.y = 0.2; g.add(sh);
    g.add(mesh(new THREE.BoxGeometry(14, 1.2, 80), lam(0xd9d6cf), 0, -0.6, 0));
    for (const k of [-1, 1]) for (const z of [-28, 0, 28]) g.add(mesh(new THREE.BoxGeometry(1.6, H - 1, 1.6), lam(0xd2cec6), k * 4.5, -H / 2 - 0.6, z));
    scene.add(g);
  }
  // the train: five white cars with a dark glass band and a stripe in the line's color
  const tg = mergeParts([box(0xf2f2ee, 0, 1.65, 0, 2.9, 3.0, 16.4), box(0x1c252e, 0, 2.1, 0, 2.96, 0.95, 15.6), box(M.stripe || 0xc8102e, 0, 0.75, 0, 2.95, 0.22, 16.2), box(0x2a2d31, 0, 0.1, 0, 2.4, 0.4, 14)]);
  const tm = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x666666 });
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(tg, tm); m.castShadow = true; scene.add(m); metro.cars.push(m); }
  Object.assign(metro, { lat: lat + M.side * 1.8, H, t0, t1, pos: t0 + (t1 - t0) * 0.3 });
}
function updateMetro(dt) {
  if (!metro.cars.length) return;
  metro.pos += dt * 22; if (metro.pos > metro.t1) metro.pos = metro.t0 + 90;
  metro.cars.forEach((m, k) => { curveAt(metro.pos - k * 16.8, metro.lat, Q); m.position.set(Q.x, Q.y + metro.H + 0.2, Q.z); m.rotation.y = yawOf(Q.tx, Q.tz); });
}
// green lawn strips beside the road, the way Dubai keeps its highways
function buildVerge() {
  if (!C.verge) return;
  const tex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5f8a3a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; g.fillRect(i * w / 8, 0, w / 8, h); }
    grain(g, w, h, 9000, { cols: [[40, 70, 20], [150, 190, 90]], a: [0.15, 0.2], sy: [2.5, 0] });
  }, true);
  const pos = [], uv = [], a = {}, b = {}, c = {}, d = {};
  const step = 8, x0 = HW + 0.6, x1 = HW + C.verge.width;
  for (const side of [-1, 1]) for (let s = 0; s < L; s += step) {
    const zn = zoneAt[Math.min(N - 1, Math.floor(s / ds))]; if (!C.verge.zones.includes(zn)) continue;
    curveAt(s, side * x0, a); curveAt(s, side * x1, b); curveAt(s + step, side * x0, c); curveAt(s + step, side * x1, d);
    const y = (p) => groundH(p.x, p.z) + 0.08;
    const P = [a, b, d, a, d, c]; const U = [[0, s / 6], [1.6, s / 6], [1.6, (s + step) / 6], [0, s / 6], [1.6, (s + step) / 6], [0, (s + step) / 6]];
    if (side < 0) { P.reverse(); U.reverse(); }
    P.forEach((p, i) => { pos.push(p.x, Math.max(y(p), p.y - 0.25), p.z); uv.push(U[i][0], U[i][1]); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.receiveShadow = true; scene.add(m);
}

// ---------- sidewalks ----------
// a painted kerb along the road side, paving slabs out from it, and a face down to the ground where the road sits up high
function buildSidewalk() {
  const pave = C.look.paving || '#b8b1a4', kerb = C.look.kerb || ['#f2f2ee', '#1c1c1c'];
  const tex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = pave; g.fillRect(0, 0, w, h);
    const n = 4, sz = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = Math.random() * 0.12 - 0.06; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(i * sz + 2, j * sz + 2, sz - 4, sz - 4); }
    grain(g, w, h, 6000, { a: [0.04, 0.06] });
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i <= n; i++) { g.fillRect(i * sz - 1.5, 0, 3, h); g.fillRect(0, i * sz - 1.5, w, 3); }
  }, true);
  const kerbTex = canvasTex(64, 128, (g, w, h) => { g.fillStyle = kerb[0]; g.fillRect(0, 0, w, h / 2); g.fillStyle = kerb[1]; g.fillRect(0, h / 2, w, h / 2); }, true);
  const K0 = SW_IN + 0.3; // the kerb stone next to the road
  const P = [], U = [], I = [], KP = [], KU = [], KI = [], FP = [], FI = [];
  const a = {}, b = {}, c = {};
  for (const side of [-1, 1]) {
    const base = P.length / 3, kb = KP.length / 3, fb = FP.length / 3;
    for (let i = 0; i <= N; i++) {
      const s = i * ds;
      const ex = bayW(s); curveAt(s, side * (SW_IN + ex), a); curveAt(s, side * (K0 + ex), b); curveAt(s, side * (SW_OUT + ex), c);
      const y = a.y + SW_Y;
      P.push(b.x, y, b.z, c.x, y, c.z); U.push(0, s / 4, (SW_OUT - K0) / 4, s / 4);
      KP.push(b.x, y + 0.04, b.z, a.x, y + 0.04, a.z, a.x, a.y - 0.05, a.z); KU.push(0, s / 2, 0.5, s / 2, 1, s / 2);
      FP.push(c.x, y, c.z, c.x, Math.max(groundH(c.x, c.z) - 0.4, y - 9), c.z);
      if (i < N) {
        const q = base + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
        const k = kb + i * 3; KI.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4);
        const f = fb + i * 2; FI.push(f, f + 1, f + 2, f + 1, f + 3, f + 2);
      }
    }
  }
  const make = (pos, uv, idx, mat) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  };
  make(P, U, I, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  make(KP, KU, KI, new THREE.MeshLambertMaterial({ map: kerbTex, side: THREE.DoubleSide }));
  make(FP, null, FI, new THREE.MeshLambertMaterial({ color: C.look.barrier, side: THREE.DoubleSide }));
  // pedestrian safety guardrail along elevated sidewalk drops (>1.2m above terrain)
  const rails = [];
  for (const side of [-1, 1]) {
    for (let s = 0; s < L; s += 8) {
      const ex = bayW(s); curveAt(s, side * (SW_OUT + ex - 0.14), c);
      const drop = (c.y + SW_Y) - groundH(c.x, c.z);
      if (drop > 1.2) rails.push({ x: c.x, y: c.y + SW_Y, z: c.z, sx: 1, sy: 1, sz: 8.1, yaw: yawOf(c.tx, c.tz) });
    }
  }
  if (rails.length) {
    const rg = mergeParts([box(0x8a929b, 0, 0.96, 0, 0.08, 0.08, 1), box(0x6d747d, 0, 0.54, 0, 0.06, 0.06, 1), box(0x6d747d, 0, 0.5, -0.45, 0.07, 1.0, 0.07), box(0x6d747d, 0, 0.5, 0.45, 0.07, 1.0, 0.07)]);
    makeInstanced(rg, new THREE.MeshLambertMaterial({ vertexColors: true }), rails, false, false, { near: 360 });
  }
  buildBays();
}
// the bay floor, and a yellow box painted on it: dashed on the road side (you drive across it), solid at the ends and the kerb
function buildBays() {
  const asph = new THREE.MeshStandardMaterial({ color: C.look.bayFloor || 0x2c2b36, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const boxTex = (dashLeft) => canvasTex(256, 2048, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#ffd21f';
    g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    const dx = dashLeft ? 0 : w - 14; g.fillRect(dashLeft ? w - 14 : 0, 0, 14, h);
    for (let y = 0; y < h; y += 60) g.fillRect(dx, y, 14, 34);
    g.textAlign = 'center'; g.font = `800 70px ${FONT_BODY}`;
    // tall letters, so they read right from a low driving view
    for (const [txt, y] of [['BUS', 300], ['TAXI', 520]]) { g.save(); g.translate(w / 2, y); g.scale(1, 2.6); g.fillText(txt, 0, 0); g.restore(); }
    for (let x = 30; x < w - 30; x += 40) g.fillRect(x, h - 60, 22, 22);
  }, true);
  // the canvas is drawn as the driver sees it: u from left to right, v from near to far.
  // On the right the road side is the left edge; where they drive on the left it is the right edge
  const boxMat = new THREE.MeshBasicMaterial({ map: boxTex(HAND > 0), transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const P = [], I = [], a = {}, b = {}, len = BAY_HALF * 2 + 6, m = 24;
  const BP = [], BU = [], BI = [];
  for (const q of STOP_S) for (const side of [-1, 1]) {
    // asphalt over the gap in the barrier and the bay
    const base = P.length / 3, n = Math.ceil(BAY_GAP);
    for (let k = 0; k <= n; k++) {
      const s = q - BAY_GAP + k * 2;
      curveAt(s, side * (HW - 0.2), a); curveAt(s, side * (SW_IN + bayW(s) + 0.02), b);
      P.push(a.x, a.y + 0.012, a.z, b.x, a.y + 0.012, b.z);
      if (k < n) { const i = base + k * 2; I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
    }
    // the box, from the shoulder line out to the kerb; this side's traffic drives toward -s when side * HAND < 0
    const dir = side * HAND, bb = BP.length / 3;
    for (let k = 0; k <= m; k++) {
      const s = q - len / 2 + len * k / m, v = dir > 0 ? k / m : 1 - k / m;
      curveAt(s, side * (HW + 0.1), a); curveAt(s, side * (SW_IN + BAY_W - 0.1), b);
      const uRoad = HAND > 0 ? 0 : 1;
      BP.push(a.x, a.y + 0.03, a.z, b.x, b.y + 0.03, b.z); BU.push(uRoad, v, 1 - uRoad, v);
      if (k < m) { const i = bb + k * 2; BI.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const floor = new THREE.Mesh(g, asph); floor.receiveShadow = true; scene.add(floor);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(BU, 2)); bg.setIndex(BI);
  scene.add(new THREE.Mesh(bg, boxMat));
}

// ---------- signs ----------
function signTexture(ar, en, sub, color) {
  return canvasTex(1024, 360, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#ffffff'; g.textAlign = 'center';
    // signs: 'en' cities write the English name big, with no Arabic line
    const fit = (t, z, wt, font, max) => { g.font = `${wt} ${z}px ${font}`; while (z > 24 && g.measureText(t).width > max) { z -= 4; g.font = `${wt} ${z}px ${font}`; } };
    if (SIGN_ONE) { fit(ar, 92, 700, FONT_BODY, w - 80); g.fillText(ar, w / 2, 190); }
    else { g.direction = SIGN_DIR; fit(ar, SIGN_DIR === 'rtl' ? 110 : 92, SIGN_WT, FONT_SIGN, w - 80); g.fillText(ar, w / 2, 150); g.direction = 'ltr'; fit(en, 58, 600, FONT_BODY, w - 80); g.fillText(en, w / 2, 235); }
    g.direction = 'ltr'; g.font = `500 48px ${FONT_BODY}`; g.fillText(sub, w / 2, 310);
  });
}
function addGantry(sCurve, dir, tex, spanBoth) {
  const o = {}; const center = spanBoth ? 0 : dir * HAND * (MED + CW / 2); const span = spanBoth ? HW * 2 + 1 : CW + 1;
  curveAt(sCurve, center, o);
  const g = new THREE.Group();
  const frame = new THREE.MeshLambertMaterial({ color: 0x8a8f96 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span, 0.6, 0.6), frame); beam.position.y = 7.2; g.add(beam);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(CYL(0.25, 0.3, 7.5), frame); p.position.set(s * span / 2, 3.75, 0); g.add(p); }
  if (tex) {
    const pw = Math.min(14, CW * 0.95);
    // text on the front only; from behind you see the plain metal back, like a real sign, not mirrored writing
    const pg = new THREE.PlaneGeometry(pw, pw * 360 / 1024), py = 7.2 + pw * 0.176 - 0.2;
    const panel = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex })); panel.position.set(0, py, 0.35); g.add(panel);
    const back = new THREE.Mesh(pg, frame); back.position.set(0, py, 0.33); back.rotation.y = Math.PI; g.add(back);
  }
  g.position.set(o.x, o.y, o.z);
  // panel normal (+z local) must face incoming traffic: -dir * tangent
  const nx = -dir * o.tx, nz = -dir * o.tz; g.rotation.y = Math.atan2(nx, nz);
  scene.add(g); return g;
}
function buildSigns() {
  const unit = SIGN_UNIT;
  for (const lm of LMS) {
    for (const dir of [1, -1]) {
      const sSign = clearOfBays(lm.s - dir * 450, 6); // its posts would stand in a bay
      addGantry(sSign, dir, signTexture(lm.ar, lm.en, '450 ' + unit, C.look.signColor), false);
      addBrownSign(lm, dir);
    }
  }
}
// a blue sign on a post 200 m before each passenger stop
let stopSignTex = null;
function addStopSign(sStop, dir) {
  const s = sStop - dir * 200, lat = dir * HAND * (HW + 1.6), o = curveAt(s, lat, {});
  SIDE_OBS.push({ s, lat, hl: 0.15, hw: 0.15, kind: 'pole' });
  if (!stopSignTex) stopSignTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#1d4f9c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20);
    // a white bus front: body, windscreen, wheels
    g.fillStyle = '#ffffff'; g.fillRect(40, 64, 112, 120); g.fillStyle = '#1d4f9c'; g.fillRect(52, 78, 88, 50);
    g.fillStyle = '#ffffff'; g.fillRect(48, 184, 24, 22); g.fillRect(120, 184, 24, 22);
    g.fillStyle = '#1d4f9c'; g.fillRect(54, 150, 18, 14); g.fillRect(120, 150, 18, 14);
    const ar = SIGN_AR['text.paxAhead'], en = SIGN_EN['text.paxAhead'], far = '200 ' + (SIGN_UNIT);
    const fit = (txt, size, wt, font, max) => { let z = size; g.font = `${wt} ${z}px ${font}`; while (z > 18 && g.measureText(txt).width > max) { z -= 2; g.font = `${wt} ${z}px ${font}`; } };
    g.fillStyle = '#ffffff'; g.textAlign = 'center';
    if (SIGN_ONE) { fit(ar, 56, 700, FONT_BODY, 300); g.fillText(ar, 334, 120); }
    else { g.direction = SIGN_DIR; fit(ar, SIGN_DIR === 'rtl' ? 66 : 54, SIGN_WT, FONT_SIGN, 300); g.fillText(ar, 334, 100); g.direction = 'ltr'; fit(en, 36, 600, FONT_BODY, 300); g.fillText(en, 334, 150); }
    g.direction = 'ltr'; fit(far, 40, 600, FONT_BODY, 300); g.fillText(far, 334, 205);
  });
  const g = new THREE.Group();
  const post = new THREE.Mesh(CYL(0.09, 0.09, 4.2), BROWN_POST); post.position.set(0, 2.1, 0); g.add(post);
  const pg = new THREE.PlaneGeometry(2.8, 1.4);
  const face = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: stopSignTex })); face.position.set(0, 3.5, 0.1); g.add(face);
  const back = new THREE.Mesh(pg, BROWN_POST); back.position.set(0, 3.5, 0.08); back.rotation.y = Math.PI; g.add(back);
  g.position.set(o.x, o.y, o.z); g.rotation.y = Math.atan2(-dir * o.tx, -dir * o.tz);
  scene.add(g);
}
// brown landmark signs on a post at the roadside, 200 m before each landmark, with an arrow to the side it stands on
const BROWN_POST = new THREE.MeshLambertMaterial({ color: 0x8a8f96 });
function brownTexture(ar, en, arrow) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#6b3b1f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#ffffff'; g.save(); g.translate(78, 128);
    if (arrow === 'ahead') g.rotate(-Math.PI / 2); else if (arrow === 'left') g.rotate(Math.PI);
    g.beginPath(); g.moveTo(-44, -13); g.lineTo(10, -13); g.lineTo(10, -40); g.lineTo(50, 0); g.lineTo(10, 40); g.lineTo(10, 13); g.lineTo(-44, 13); g.closePath(); g.fill(); g.restore();
    const fit = (txt, size, wt, font, max) => { let z = size; g.font = `${wt} ${z}px ${font}`; while (z > 18 && g.measureText(txt).width > max) { z -= 2; g.font = `${wt} ${z}px ${font}`; } };
    g.textAlign = 'center';
    if (SIGN_ONE) { fit(ar, 60, 700, FONT_BODY, 330); g.fillText(ar, 318, 150); }
    else { g.direction = SIGN_DIR; fit(ar, SIGN_DIR === 'rtl' ? 78 : 60, SIGN_WT, FONT_SIGN, 330); g.fillText(ar, 318, 118); g.direction = 'ltr'; fit(en, 40, 600, FONT_BODY, 330); g.fillText(en, 318, 190); }
  });
}
function addBrownSign(lm, dir) {
  const s = lm.s - dir * 200, lat = dir * HAND * (HW + 1.6), o = curveAt(s, lat, {});
  SIDE_OBS.push({ s, lat, hl: 0.15, hw: 0.15, kind: 'pole' });
  const arrow = lm.dist < HW + 8 ? 'ahead' : (lm.side * dir > 0 ? 'right' : 'left');
  const g = new THREE.Group();
  // one post, with the panel up above head height so people on the sidewalk walk under it
  const post = new THREE.Mesh(CYL(0.09, 0.09, 4.2), BROWN_POST); post.position.set(0, 2.1, 0); g.add(post);
  const pg = new THREE.PlaneGeometry(3.6, 1.8);
  const face = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: brownTexture(lm.ar, lm.en, arrow) })); face.position.set(0, 3.3, 0.1); g.add(face);
  const back = new THREE.Mesh(pg, BROWN_POST); back.position.set(0, 3.3, 0.08); back.rotation.y = Math.PI; g.add(back);
  g.position.set(o.x, o.y, o.z); g.rotation.y = Math.atan2(-dir * o.tx, -dir * o.tz);
  scene.add(g);
}

// speed cameras, bumps, toll gates, passenger stops & roadside fuel/service stations
const events = [];
function buildEvents() {
  const o = {};
  const unit = SIGN_UNIT;
  const radarPoleMat = new THREE.MeshLambertMaterial({ color: 0x9aa0a6 });
  const radarCamMat = new THREE.MeshLambertMaterial({ color: C.look.radarColor });
  const radarPoleG = CYL(0.12, 0.15, 5), radarCamG = new THREE.BoxGeometry(0.7, 0.6, 1.0);
  for (const f of C.radars) {
    const s = clearOfBays(f * L, 4);
    for (const dir of [1, -1]) {
      curveAt(s, dir * HAND * (HW + 1.6), o);
      SIDE_OBS.push({ s, lat: dir * HAND * (HW + 1.6), hl: 0.15, hw: 0.15, kind: 'pole' });
      const g = new THREE.Group();
      const pole = new THREE.Mesh(radarPoleG, radarPoleMat); pole.position.y = 2.5; g.add(pole);
      const cam = new THREE.Mesh(radarCamG, radarCamMat); cam.position.y = 5.2; g.add(cam);
      g.position.set(o.x, o.y, o.z); scene.add(g);
    }
    events.push({ type: 'radar', s });
  }
  const bumpsList = C.bumps || [];
  if (bumpsList.length) {
    const bumpTex = canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#111' : '#f2c218'; g.fillRect(i * 16, 0, 16, h); } }, true);
    bumpTex.repeat.set(4, 1);
    const bumpMat = new THREE.MeshLambertMaterial({ map: bumpTex });
    const bumpG = new THREE.BoxGeometry(CW, 0.14, 1.6);
    const bumpSignTex = signTexture(SIGN_AR['text.bumpSign'], SIGN_EN['text.bumpSign'] || 'Speed bump', '120 ' + unit, C.look.warnColor);
    for (const f of bumpsList) {
      const s = f * L;
      for (const dir of [1, -1]) {
        curveAt(s, dir * HAND * (MED + CW / 2), o);
        const m = new THREE.Mesh(bumpG, bumpMat);
        m.position.set(o.x, o.y + 0.05, o.z); m.rotation.y = yawOf(o.tx, o.tz); scene.add(m);
        addGantry(clearOfBays(s - dir * 120, 6), dir, bumpSignTex, false);
      }
      events.push({ type: 'bump', s });
    }
  }
  const tollsList = C.tollsAt || [];
  if (tollsList.length) {
    const tollSignTex = signTexture(SIGN_AR['text.tollName'], SIGN_EN['text.tollName'] || 'Toll gate', T.tollPrice, C.look.tollColor);
    for (const tg of tollsList) {
      const gg = geo(tg[0], tg[1]); const s = nearestS(gg[0], gg[1]).s;
      for (const dir of [1, -1]) addGantry(s, dir, tollSignTex, false);
      events.push({ type: 'toll', s });
    }
  }
  // Roadside Passenger Stops (موقف ركاب) near each landmark
  // each stop is three meshes (shelter, beacon, waiting people) sharing merged geometry
  const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const stopBeaconMat = new THREE.MeshBasicMaterial({ color: 0x38d996, toneMapped: false });
  const paxClothCols = [0x1f4e9c, 0xc8102e, 0xf2a900, 0x2e8b57, 0xf4f4f0];
  const POLE_G = CYL(0.08, 0.08, 2.8, 6), BEACON_G = new THREE.SphereGeometry(0.28, 8, 6), PAXB_G = CYL(0.18, 0.22, 0.68, 8), PAXH_G = new THREE.SphereGeometry(0.15, 8, 6), PAXL_G = new THREE.BoxGeometry(0.12, 0.74, 0.14), PAXA_G = new THREE.BoxGeometry(0.08, 0.56, 0.09);
  const shelterG = {}, paxG = {};
  for (const dir of [1, -1]) shelterG[dir] = mergeParts([box(0x1f6e43, 0, 2.85, 0, 2.4, 0.18, 5.2), ...[-2.2, 2.2].map((z) => ({ g: POLE_G, c: 0xd8dce0, x: 0.8 * dir, y: 1.4, z }))]);
  const paxGeo = (li, dir) => {
    const k0 = li % paxClothCols.length, key = k0 + ':' + dir;
    if (!paxG[key]) {
      const parts = [];
      for (let k = 0; k < 3; k++) {
        const z = (k - 1) * 1.15, col = paxClothCols[(k0 + k) % paxClothCols.length], px = -0.35 * dir;
        parts.push(
          { g: PAXB_G, c: col, x: px, y: 1.10, z },
          { g: PAXH_G, c: 0xe6b89c, x: px, y: 1.60, z },
          { g: PAXL_G, c: 0x262a33, x: px, y: 0.37, z: z - 0.09 },
          { g: PAXL_G, c: 0x262a33, x: px, y: 0.37, z: z + 0.09 },
          { g: PAXA_G, c: col, x: px, y: 1.12, z: z - 0.21 },
          { g: PAXA_G, c: col, x: px, y: 1.12, z: z + 0.21 }
        );
      }
      paxG[key] = mergeParts(parts);
    }
    return paxG[key];
  };
  for (let li = 0; li < LMS.length; li++) {
    const lm = LMS[li];
    const s = STOP_S[li];
    const paxMeshes = {};
    for (const dir of [1, -1]) {
      const side = dir * HAND; // the kerb on the side this direction drives
      curveAt(s, side * (HW + 2.4 + BAY_W), o);
      SIDE_OBS.push({ s, lat: side * (HW + 2.05), hl: 1.45, hw: 0.25, kind: 'crowd' });
      for (const z of [-2.2, 2.2]) SIDE_OBS.push({ s: s + z, lat: side * (HW + 3.2), hl: 0.1, hw: 0.1, kind: 'pole' });
      const g = new THREE.Group();
      g.add(new THREE.Mesh(shelterG[side], vcMat));
      g.add(mesh(BEACON_G, stopBeaconMat, -0.9 * side, 3.25, -2.2));
      const paxGrp = new THREE.Mesh(paxGeo(li, side), vcMat);
      g.add(paxGrp);
      g.position.set(o.x, o.y, o.z); g.rotation.y = yawOf(o.tx, o.tz);
      scene.add(g);
      paxMeshes[dir] = paxGrp;
    }
    events.push({ type: 'paxStop', s, lm, paxMeshes });
    for (const dir of [1, -1]) addStopSign(s, dir);
  }
  // roadside fuel and service stations evenly distributed around the loop
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.45 });
  const CANOPY_G = new THREE.BoxGeometry(4.6, 0.55, 11), PILLAR_G = CYL(0.22, 0.25, 4.4, 8), stationG = {};
  for (const dir of [1, -1]) { const parts = []; for (const z of [-4, 4]) parts.push({ g: PILLAR_G, c: 0xf1f5f9, y: 2.2, z }, box(0xf59e0b, -0.8 * dir, 0.8, z * 0.5, 0.7, 1.6, 0.9)); stationG[dir] = mergeParts(parts); }
  const nFuel = Math.max(3, Math.round(L / 4800)), fuelStep = L / nFuel;
  for (let k = 0; k < nFuel; k++) {
    const s = clearOfBays((k * fuelStep + 1800) % L, 12);
    for (const dir of [1, -1]) {
      const side = dir * HAND;
      curveAt(s, side * (HW + 4.2), o);
      for (const z of [-2, 2]) SIDE_OBS.push({ s: s + z, lat: side * (HW + 3.4), hl: 0.45, hw: 0.35, kind: 'pole' });
      for (const z of [-4, 4]) SIDE_OBS.push({ s: s + z, lat: side * (HW + 4.2), hl: 0.25, hw: 0.25, kind: 'pole' });
      const g = new THREE.Group();
      g.add(mesh(CANOPY_G, canopyMat, 0, 4.6, 0));
      g.add(new THREE.Mesh(stationG[side], vcMat));
      g.position.set(o.x, o.y, o.z); g.rotation.y = yawOf(o.tx, o.tz);
      scene.add(g);
    }
    events.push({ type: 'fuelStop', s });
  }
}

// ---------- landmark builders ----------
const LB = {};
const lam = (c, extra) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, extra || {}));
// ---------- people who walk between the stop and the car ----------
// a small pool of figures with swinging legs; each walks a path given in travel coords (t, d)
const WALK_COLS = [0x1f4e9c, 0xc8102e, 0xf2a900, 0x2e8b57, 0xf4f4f0, 0x6b4f9e, 0x222428], SKIN_COLS = [0xe6b89c, 0xc99372, 0x8d5b3f];
const walkers = [];
const WK_BODY = CYL(0.19, 0.23, 0.68, 8), WK_HEAD = new THREE.SphereGeometry(0.15, 10, 8), WK_LEG = new THREE.BoxGeometry(0.13, 0.78, 0.15), WK_ARM = new THREE.BoxGeometry(0.09, 0.6, 0.1);
WK_LEG.translate(0, -0.39, 0); WK_ARM.translate(0, -0.28, 0); // swing from the hip and shoulder
const wkMats = new Map(); const wkMat = (c) => { let m = wkMats.get(c); if (!m) wkMats.set(c, m = new THREE.MeshLambertMaterial({ color: c })); return m; };
function getWalker() {
  let w = walkers.find((x) => !x.on);
  if (!w) {
    const g = new THREE.Group(), body = new THREE.Mesh(WK_BODY), head = new THREE.Mesh(WK_HEAD), legs = [], arms = [];
    body.position.y = 1.12; head.position.y = 1.62; g.add(body, head);
    for (const x of [-0.1, 0.1]) { const l = new THREE.Mesh(WK_LEG, wkMat(0x2b2d33)); l.position.set(x, 0.8, 0); g.add(l); legs.push(l); }
    for (const x of [-0.27, 0.27]) { const a = new THREE.Mesh(WK_ARM); a.position.set(x, 1.4, 0); g.add(a); arms.push(a); }
    scene.add(g); w = { g, body, head, legs, arms, on: false }; walkers.push(w);
  }
  const cloth = wkMat(mpick(WALK_COLS)), skin = wkMat(mpick(SKIN_COLS));
  w.body.material = cloth; w.arms.forEach((a) => (a.material = cloth)); w.head.material = skin;
  w.on = true; w.g.visible = true; w.ph = Math.random() * 6;
  return w;
}
// pts: [[t, d], ...]; the walker waits `wait` seconds, then walks the path and calls done at the end
function walk(pts, wait, done, hideAtEnd) {
  const w = getWalker(); Object.assign(w, { pts, i: 0, f: 0, wait, done, hide: hideAtEnd !== false, speed: mr(1.7, 2.1) });
  placeWalker(w, pts[0][0], pts[0][1], pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); w.g.visible = wait <= 0;
  return w;
}
const WO = {}, WO2 = {};
function placeWalker(w, t, d, dt, dd) {
  trackAt(t, d, WO); trackAt(t + dt * 0.1, d + dd * 0.1, WO2);
  w.g.position.set(WO.x, WO.y, WO.z);
  if (Math.abs(WO2.x - WO.x) + Math.abs(WO2.z - WO.z) > 1e-4) w.g.rotation.y = Math.atan2(WO2.x - WO.x, WO2.z - WO.z);
}
function updateWalkers(dt) {
  for (const w of walkers) {
    if (!w.on) continue;
    if (w.wait > 0) { w.wait -= dt; if (w.wait > 0) continue; w.g.visible = true; }
    const a = w.pts[w.i], b = w.pts[w.i + 1], segT = b[0] - a[0], segD = b[1] - a[1], len = Math.hypot(segT, segD) || 0.01;
    w.f += w.speed * dt / len;
    if (w.f >= 1) { w.i++; w.f = 0; if (w.i >= w.pts.length - 1) { if (w.hide) { w.on = false; w.g.visible = false; } else w.i--, w.f = 1; const cb = w.done; w.done = null; if (cb) cb(); continue; } }
    const p = w.pts[w.i], q = w.pts[w.i + 1];
    placeWalker(w, p[0] + (q[0] - p[0]) * w.f, p[1] + (q[1] - p[1]) * w.f, q[0] - p[0], q[1] - p[1]);
    w.ph += dt * 9; const sw = Math.sin(w.ph) * 0.55;
    w.legs[0].rotation.x = sw; w.legs[1].rotation.x = -sw; w.arms[0].rotation.x = -sw * 0.8; w.arms[1].rotation.x = sw * 0.8;
    w.g.position.y += Math.abs(Math.cos(w.ph)) * 0.04;
  }
}
function clearWalkers() { for (const w of walkers) { w.on = false; w.g.visible = false; w.done = null; } }

// ---------- passenger stops: slow down in the right lane, the car pulls in, people get off and on ----------
// the furthest the car can go toward the kerb at travel position t: the usual edge, plus the bay where the whole car is in it
const dMaxAt = (t) => D_MAX + Math.min(bayW(sOfT(t + player.len / 2)), bayW(sOfT(t - player.len / 2)));
const inBayBox = () => player.d > D_MAX + 0.4; // past the usual road edge, so in a bay
// stand in the bay, or ease toward it while it is still ahead; traffic in the slow lane gets by
const PULL_D = () => Math.min(D_MAX + BAY_W - 0.1, dMaxAt(player.t) - 0.05);
const stopAheadSigned = (ev) => { const a = aheadDist(sOfT(player.t), ev.s); return a > L / 2 ? a - L : a; };
function paxStopStep(dt, gas) {
  if (player.paxCap <= 0 || game.tour) return;
  const st = game.stop;
  if (!st) {
    // restore shelter crowds on subsequent laps once well clear of the previous stop
    for (const e of events) {
      if (e.type === 'paxStop' && e.doneT != null && Math.abs(player.t - e.doneT) > 450 && e.paxMeshes && e.paxMeshes[DIR] && !e.paxMeshes[DIR].visible) {
        e.paxMeshes[DIR].visible = true;
      }
    }
    // look for the next stop just ahead: slow down in the slow lane and the car pulls in by itself,
    // or steer into the bay yourself and slow down, gas or not
    for (const e of events) {
      if (e.type !== 'paxStop' || (e.doneT != null && Math.abs(player.t - e.doneT) < 300) || e.skipT != null && Math.abs(player.t - e.skipT) < 300) continue;
      const a = stopAheadSigned(e), kmh = player.v * 3.6;
      const lane = a > 0 && a < 110 && player.d >= laneD(LANES - 1) - LW * 0.5 && kmh < 75 && !gas;
      const bay = a > -BAY_HALF + player.len / 2 && a < BAY_GAP && inBayBox() && kmh < 30;
      if (lane || bay) { game.stop = { ev: e, phase: 'pull', held: gas }; break; }
    }
    return;
  }
  if (!gas) st.held = false;
  const fresh = gas && !st.held; // a new press, not the gas you were already holding as you rolled in
  const a = stopAheadSigned(st.ev);
  if (st.phase === 'pull') {
    if (fresh && !inBayBox()) { st.ev.skipT = player.t; game.stop = null; return; } // drove on
    // brake to stand still beside the shelter, and ease into the bay
    const vWant = Math.min(32 / 3.6, Math.sqrt(2 * 2.2 * Math.max(0, a - 1.5)));
    player.cruise = Math.min(player.cruise, vWant);
    if (player.v > vWant + 0.3) player.v = Math.max(vWant, player.v - 4.5 * dt);
    else if (a > BAY_HALF && player.v < 3) player.v = Math.min(vWant, player.v + 3.5 * dt);
    player.d += (PULL_D() - player.d) * Math.min(1, dt * 1.6); player.lat = 0;
    if (a < BAY_HALF && (a < 2.5 || player.v < 0.6)) { beginDwell(st, a); st.held = gas; }
    return;
  }
  // standing at the stop: the car stays put until everyone is on, or until you press gas to drive on.
  if (fresh) { st.gone = true; endDwell(st, true); return; }
  player.v = 0; player.cruise = 0; player.lat = 0;
  player.d += (PULL_D() - player.d) * Math.min(1, dt * 2);
  st.t += dt;
  if (st.left <= 0 || st.t > 14) { st.gone = true; endDwell(st); }
}
function beginDwell(st, a) {
  const ev = st.ev; Object.assign(st, { phase: 'dwell', t: 0, left: 0 });
  player.v = 0; player.cruise = 0;
  ev.doneT = player.t;
  const isBus = player.role === 'bus', isVan = player.kind === 'van', len = player.len;
  const doorT = player.t + (isBus ? (isVan ? 0.2 : len * 0.36) : 0.1), carSide = player.d + player.wid / 2 + 0.35;
  const curb = HW + 1.7 + BAY_W, stopT = player.t + a; // where the shelter is, along the road
  const dropN = game.pax > 0 ? Math.max(1, Math.ceil(game.pax * 0.5)) : 0;
  const room = player.paxCap - (game.pax - dropN);
  const addN = Math.min(room, isBus ? 4 + Math.floor(Math.random() * 6) : 1 + Math.floor(Math.random() * 3));
  const showOff = Math.min(dropN, 5), showOn = Math.min(addN, 6);
  st.left = (showOff ? 1 : 0) + (showOn ? 1 : 0);
  toast(T.paxAhead + (showOff ? ' · ' + T.paxOff : showOn ? ' · ' + T.paxOn : ''), 'good');
  SND.cue('ok');
  const getOn = () => {
    if (!showOn || st.gone) return; // drove off before it was their turn
    if (ev.paxMeshes && ev.paxMeshes[DIR]) ev.paxMeshes[DIR].visible = false; // the people at the shelter start walking
    let boarded = 0;
    for (let k = 0; k < showOn; k++) {
      const t0 = stopT + (k % 3 - 1) * 1.15 - Math.floor(k / 3) * 0.9, d0 = HW + 2.05 + BAY_W + Math.floor(k / 3) * 0.6;
      walk([[t0, d0], [doorT + 0.6, curb], [doorT, carSide], [doorT, carSide - 0.6]], 0.15 + k * 0.55, () => {
        if (st.gone) return; // the car left without them
        boarded++;
        const n = Math.round(addN * boarded / showOn) - Math.round(addN * (boarded - 1) / showOn);
        game.pax = Math.min(player.paxCap, game.pax + n);
        if (boarded === showOn) { toast(`${T.paxPick} (+${addN})`, 'good'); spawnFxText(P.x, P.y + 2.3, P.z, `+${addN}`, '#38d996'); SND.cue('paxPick'); st.left--; }
      });
    }
  };
  if (showOff) {
    let off = 0, totalFare = 0;
    const perPax = isBus ? 8 : 15;
    for (let k = 0; k < showOff; k++) {
      const away = (k % 2 ? 1 : -1) * (5 + k * 1.3);
      walk([[doorT, carSide - 0.6], [doorT, carSide], [doorT - 0.3 + k * 0.2, curb + 0.5], [stopT + away, curb + 1.2 + (k % 2) * 0.5]], k * 0.6, null);
      // count and pay each passenger as they reach the kerb (guarded against early departure)
      setTimeoutStep(k * 0.6 + 2.2, () => {
        if (st.gone) return;
        off++;
        const n = Math.round(dropN * off / showOff) - Math.round(dropN * (off - 1) / showOff);
        const fare = n * perPax;
        game.pax = Math.max(0, game.pax - n); game.fares += fare; totalFare += fare;
        if (off === showOff) {
          const cash = fmt(totalFare * (C.fareMul || 1)); // fares count toward points in computeScore; fareMul converts to local currency
          toast(`${T.paxDrop} +${cash} ${C.currency}`, 'good'); spawnFxText(P.x, P.y + 2.3, P.z, `+${cash} ${C.currency}`, '#fbbf24'); SND.cue('paxDrop');
          st.left--; getOn();
        }
      });
    }
  } else getOn();
  vibrate([15, 25, 15]);
}
function endDwell(st, early) {
  game.stop = null; player.laneT = LANES - 1; player.cruise = 45 / 3.6;
  if (!early) game.nitro = Math.min(1, game.nitro + 0.14); // the nitro bonus is for waiting until everyone is on
}
// timers that run on game time, so a pause also pauses them
const stepTimers = [];
function setTimeoutStep(sec, fn) { stepTimers.push({ t: sec, fn }); }
function runStepTimers(dt) { for (let i = stepTimers.length - 1; i >= 0; i--) { const x = stepTimers[i]; x.t -= dt; if (x.t <= 0) { stepTimers.splice(i, 1); x.fn(); } } }
function resetStops() { game.stop = null; stepTimers.length = 0; clearWalkers(); }

// ---------- Haitham Mode: walk the sidewalk and keep out of everyone's way ----------
// people, kids, street sellers and rubbish stand or move on the sidewalk in travel coords (t, d)
const WALK_GOAL = 400, WALK_MAX_BUMPS = 6, WALK_V = 1.4, WALK_FAST = 2.1, WALK_RUN = 4.6;
const WD_MIN = SW_IN + 0.3, WD_MAX = SW_OUT - 0.32;
const WK_NECK = CYL(0.06, 0.07, 0.10, 8), WK_SHOE = new THREE.BoxGeometry(0.14, 0.09, 0.24);
function makeFigure(cloth, skin, pants) {
  const g = new THREE.Group(), body = new THREE.Mesh(WK_BODY, wkMat(cloth)), neck = new THREE.Mesh(WK_NECK, wkMat(skin)), head = new THREE.Mesh(WK_HEAD, wkMat(skin)), legs = [], arms = [];
  body.position.y = 1.12; neck.position.y = 1.49; head.position.y = 1.63; body.castShadow = true; g.add(body, neck, head);
  for (const x of [-0.1, 0.1]) {
    const l = new THREE.Mesh(WK_LEG, wkMat(pants)); l.position.set(x, 0.8, 0);
    const shoe = new THREE.Mesh(WK_SHOE, wkMat(0x1a1c20)); shoe.position.set(0, -0.74, 0.04); l.add(shoe);
    g.add(l); legs.push(l);
  }
  // attached shoulders at +-0.21 so arms never float detached from the torso
  for (const x of [-0.21, 0.21]) { const a = new THREE.Mesh(WK_ARM, wkMat(cloth)); a.position.set(x, 1.41, 0); g.add(a); arms.push(a); }
  return { g, body, head, legs, arms, ph: Math.random() * 6, lean: 0 };
}
function swing(f, ph, amt) {
  const sw = Math.sin(ph) * amt;
  f.legs[0].rotation.x = sw; f.legs[1].rotation.x = -sw; f.arms[0].rotation.x = -sw * 0.8; f.arms[1].rotation.x = sw * 0.8;
}
// Haitham: yellow shirt, red cap, a small backpack
let haitham = null;
function getHaitham() {
  if (haitham) return haitham;
  const f = makeFigure(0xf2a900, 0xc99372, 0x24365c);
  f.g.add(mesh(CYL(0.17, 0.17, 0.12, 12), wkMat(0xc8102e), 0, 1.76, 0), mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), wkMat(0xc8102e), 0, 1.71, 0.17));
  f.g.add(mesh(new THREE.BoxGeometry(0.34, 0.42, 0.16), wkMat(0x2e5d3a), 0, 1.18, -0.26));
  f.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  f.g.visible = false; scene.add(f.g);
  return (haitham = f);
}
// nitro in Haitham Mode: a street dog runs after him and he runs for it
let dog = null;
function getDog() {
  if (dog) return dog;
  const fur = wkMat(0xa8784a), dark = wkMat(0x5a3d25), g = new THREE.Group(), legs = [];
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.3, 0.75), fur, 0, 0.55, 0), mesh(new THREE.BoxGeometry(0.26, 0.26, 0.3), fur, 0, 0.78, 0.45), mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), dark, 0, 0.72, 0.65));
  for (const x of [-0.09, 0.09]) g.add(mesh(new THREE.BoxGeometry(0.07, 0.13, 0.05), dark, x, 0.96, 0.4));
  const tail = mesh(new THREE.BoxGeometry(0.06, 0.06, 0.3), fur, 0, 0.72, -0.48); tail.rotation.x = -0.6; g.add(tail);
  const LEG = new THREE.BoxGeometry(0.08, 0.42, 0.08); LEG.translate(0, -0.21, 0);
  for (const [x, z] of [[-0.1, 0.28], [0.1, 0.28], [-0.1, -0.28], [0.1, -0.28]]) { const l = mesh(LEG, fur, x, 0.44, z); g.add(l); legs.push(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.visible = false; scene.add(g);
  return (dog = { g, legs, tail, t: 0, d: 0, v: 0, ph: 0, on: false, leave: 0 });
}
// fire the nitro: the dog turns up behind and Haitham runs while the boost lasts
function walkNitro(W) {
  game.nitroReq = false;
  if (game.boost > 0 || game.nitro < 0.25) return;
  game.boost = 2 + game.nitro * 4; game.nitro = 0;
  const D = getDog(); Object.assign(D, { t: player.t - 6, d: player.d, v: WALK_RUN, on: true, leave: 0 }); D.g.visible = true;
  toast(T.walkDog, 'bad'); SND.cue('bark'); spawnBark({ mesh: D.g }, T.walkWoof); vibrate([20, 30, 20]); W.barkT = 1.2;
}
function dogStep(W, dt) {
  const D = dog; if (!D || !D.on) return;
  if (D.leave > 0) {
    // the dog gives up, trots back the way it came and is gone
    D.leave -= dt; D.v = -2.2; D.t += D.v * dt;
    if (D.leave <= 0) { D.on = false; D.g.visible = false; }
  } else {
    const want = player.t - (W.stun > 0 ? 0.9 : 1.8);
    D.v = clamp((want - D.t) * 3, 0, WALK_RUN + 1.5); D.t += D.v * dt;
    D.d += clamp(player.d - D.d, -2 * dt, 2 * dt);
    if ((W.barkT -= dt) <= 0) { W.barkT = mr(0.9, 1.8); SND.cue('bark'); if (Math.random() < 0.4) spawnBark({ mesh: D.g }, T.walkWoof); }
    if (game.boost <= 0) { D.leave = 4; toast(T.walkDogGone, 'good'); SND.cue('bark'); }
  }
  D.ph += dt * Math.abs(D.v) * 4.5; const sw = Math.sin(D.ph) * 0.7;
  D.legs[0].rotation.x = D.legs[3].rotation.x = sw; D.legs[1].rotation.x = D.legs[2].rotation.x = -sw;
  D.tail.rotation.y = Math.sin(D.ph * 1.7) * 0.5;
  trackAt(D.t, swD(D.t, D.d), WQ); D.g.position.set(WQ.x, WQ.y + SW_Y + Math.abs(Math.cos(D.ph)) * 0.05, WQ.z);
  D.g.rotation.y = yawOf(WQ.fx, WQ.fz) + (D.v >= 0 ? Math.PI : 0);
}
function hideDog() { if (dog) { dog.on = false; dog.g.visible = false; } }
// one shared model for each thing that stands still
const WALK_GEO = {};
function walkGeo(kind) {
  if (WALK_GEO[kind]) return WALK_GEO[kind];
  const cart = (C.walk && C.walk.cart) || { body: 0xb3202a, goods: 0xd9a35b, shade: 0xf2a900 };
  const ROUND = new THREE.SphereGeometry(1, 10, 8), WHEEL = CYL(0.28, 0.28, 0.08, 12);
  let parts;
  if (kind === 'vendor') {
    parts = [box(cart.body, 0, 0.78, 0, 0.8, 0.5, 1.5), box(0x3a2a1e, 0, 1.05, 0, 0.84, 0.05, 1.56), box(0x2b2d33, 0, 0.42, 0.85, 0.06, 0.06, 0.5, { rx: 0.5 })];
    for (const z of [-0.45, 0.45]) parts.push({ g: WHEEL, c: 0x222428, x: 0, y: 0.3, z, rz: Math.PI / 2, sx: 1, sy: 3, sz: 1 });
    for (let i = 0; i < 6; i++) parts.push(box(cart.goods, (i % 2 - 0.5) * 0.36, 1.13 + Math.floor(i / 2) * 0.02, (Math.floor(i / 2) - 1) * 0.45, 0.3, 0.06 + (i % 3) * 0.03, 0.36));
    parts.push({ g: CYL(0.025, 0.025, 1.3, 6), c: 0xd8dce0, x: 0, y: 1.7, z: 0 }, { g: new THREE.ConeGeometry(0.95, 0.38, 10), c: cart.shade, x: 0, y: 2.35, z: 0 });
  } else if (kind === 'bags') {
    parts = [[-0.18, 0.1, 0.32, 0x1d1f22], [0.2, -0.12, 0.28, 0x2b2d33], [0.02, 0.24, 0.24, 0x37474f], [0.05, -0.02, 0.2, 0x1d1f22]].map(([x, z, r, c], i) => ({ g: ROUND, c, x, y: r * 0.75 + (i === 3 ? 0.35 : 0), z, sx: r, sy: r * 0.8, sz: r }));
    parts.push(box(0x8d6e4f, 0.32, 0.12, 0.3, 0.3, 0.24, 0.22, { ry: 0.5 }));
  } else if (kind === 'bin') {
    const c = (C.walk && C.walk.bin) || 0x2f6b3a;
    parts = [box(c, 0, 0.62, 0, 0.9, 1.0, 1.3), box(0x1f2a22, 0, 1.16, -0.02, 0.96, 0.08, 1.36), box(0x1d1f22, 0, 0.62, 0.66, 0.6, 0.08, 0.04)];
    for (const z of [-0.5, 0.5]) parts.push({ g: CYL(0.1, 0.1, 0.06, 8), c: 0x111111, x: 0.42, y: 0.1, z, rz: Math.PI / 2 }, { g: CYL(0.1, 0.1, 0.06, 8), c: 0x111111, x: -0.42, y: 0.1, z, rz: Math.PI / 2 });
  } else if (kind === 'boxes') {
    parts = [box(0xa47148, 0, 0.22, 0, 0.55, 0.44, 0.5, { ry: 0.2 }), box(0x8d6e4f, 0.05, 0.6, 0.05, 0.45, 0.34, 0.42, { ry: -0.3 }), box(0xb98758, -0.1, 0.18, 0.45, 0.4, 0.36, 0.36, { ry: 0.6 })];
  } else if (kind === 'falafel') { // a falafel sandwich rolled in paper
    parts = [{ g: CYL(0.09, 0.09, 0.34, 10), c: 0xd9b27a, x: 0, y: 0, z: 0, rz: 0.35 }, { g: CYL(0.1, 0.1, 0.16, 10), c: 0xf4f4f0, x: -0.05, y: -0.08, z: 0, rz: 0.35 }];
    for (const k of [-1, 0, 1]) parts.push({ g: new THREE.SphereGeometry(0.045, 6, 5), c: 0x6b4423, x: 0.06 + k * 0.03, y: 0.17, z: k * 0.035 }, box(0x3f8f3a, 0.03 + k * 0.03, 0.15, -k * 0.03, 0.03, 0.02, 0.05));
  } else if (kind === 'lemon') { // a cup of lemon and mint with a straw
    parts = [{ g: CYL(0.09, 0.07, 0.24, 12), c: 0xe8f06a, x: 0, y: 0, z: 0 }, { g: CYL(0.092, 0.092, 0.03, 12), c: 0x55a630, x: 0, y: 0.1, z: 0 }, box(0xf43f5e, 0.03, 0.2, 0, 0.02, 0.22, 0.02, { rz: -0.2 }), { g: new THREE.SphereGeometry(0.04, 8, 6), c: 0xf2c218, x: -0.08, y: 0.12, z: 0 }];
  } else if (kind === 'coffee') { // a small cup of coffee
    parts = [{ g: CYL(0.08, 0.06, 0.16, 12), c: 0xf4f4f0, x: 0, y: 0, z: 0 }, { g: CYL(0.075, 0.075, 0.02, 12), c: 0x4a2c17, x: 0, y: 0.075, z: 0 }, box(0xb3202a, 0, 0, 0, 0.165, 0.05, 0.165)];
  } else { // a banana peel
    parts = [0, 2.1, 4.2].map((r) => box(0xf2c218, Math.sin(r) * 0.08, 0.025, Math.cos(r) * 0.08, 0.07, 0.03, 0.2, { ry: r }));
    parts.push(box(0x5a4a1a, 0, 0.04, 0, 0.06, 0.05, 0.06));
  }
  return (WALK_GEO[kind] = mergeParts(parts));
}
const WALK_SIZE = { man: [0.28, 0.28], kid: [0.22, 0.22], seller: [0.28, 0.28], vendor: [0.8, 0.45], bags: [0.5, 0.45], bin: [0.68, 0.48], boxes: [0.45, 0.42], peel: [0.16, 0.16], falafel: [0.45, 0.45], lemon: [0.45, 0.45], coffee: [0.45, 0.45] };
// things to pick up off the pavement, and what each one does
const WALK_TREATS = ['falafel', 'lemon', 'coffee'];
const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false });
const RING_G = new THREE.RingGeometry(0.42, 0.6, 28); RING_G.rotateX(-Math.PI / 2);
const walkVc = new THREE.MeshLambertMaterial({ vertexColors: true });
const crowd = []; // figures, reused from walk to walk
function crowdFigure(kid) {
  let f = crowd.find((x) => !x.on);
  if (!f) { f = makeFigure(WALK_COLS[0], SKIN_COLS[0], 0x2b2d33); scene.add(f.g); crowd.push(f); }
  const cloth = wkMat(mpick(WALK_COLS)); f.body.material = cloth; f.arms.forEach((a) => (a.material = cloth));
  f.head.material = wkMat(mpick(SKIN_COLS)); f.legs.forEach((l) => (l.material = wkMat(mpick([0x2b2d33, 0x24365c, 0x4a3b2a, 0x6b6f76]))));
  f.g.scale.setScalar(kid ? 0.62 : mr(0.95, 1.06)); f.on = true; f.g.visible = true;
  return f;
}
const WQ = {};
// the sidewalk steps back around each bay, so walking things sit d metres out from wherever its edge is
const swD = (t, d) => d + bayW(sOfT(t));
function walkPlace(o) {
  trackAt(o.t, swD(o.t, o.d), WQ);
  o.obj.position.set(WQ.x, WQ.y + SW_Y, WQ.z);
  o.obj.rotation.y = yawOf(WQ.fx, WQ.fz) + (o.v >= 0 ? Math.PI : 0) + (o.yaw || 0);
}
function walkAdd(W, kind, t, d, extra) {
  const [hl, hw] = WALK_SIZE[kind] || [0.3, 0.3];
  const o = Object.assign({ kind, t, d, hl, hw, v: 0, td: d, obj: null, fig: null }, extra || {});
  if (kind === 'man' || kind === 'kid' || kind === 'seller') { o.fig = crowdFigure(kind === 'kid'); o.obj = o.fig.g; }
  else if (WALK_TREATS.includes(kind)) {
    o.pick = true; o.obj = new THREE.Group(); o.own = true; scene.add(o.obj);
    o.food = new THREE.Mesh(walkGeo(kind), walkVc); o.food.scale.setScalar(2.8); o.food.castShadow = true; o.obj.add(o.food, new THREE.Mesh(RING_G, ringMat));
  } else if (kind !== 'tree' && kind !== 'pole' && kind !== 'crowd') { o.obj = new THREE.Mesh(walkGeo(kind), walkVc); o.obj.castShadow = kind !== 'peel'; scene.add(o.obj); o.own = true; }
  if (o.obj) walkPlace(o);
  W.items.push(o); return o;
}
function walkClear() {
  hideDog();
  const W = game.walk; if (!W) return;
  for (const o of W.items) { if (o.fig) { o.fig.on = false; o.fig.g.visible = false; } else if (o.own) scene.remove(o.obj); }
  W.items.length = 0;
}
const fits = (W, t, d, hl, hw) => W.items.every((o) => Math.abs(o.t - t) > o.hl + hl + 1.2 || Math.abs(o.d - d) > o.hw + hw + 1.6);
function walkSetup() {
  const W = game.walk = { items: [], lemonT: 0, coffeeT: 0, stun: 0, spin: 0, excuseT: 0, combo: 0, comboT: 0, dodges: 0, bumps: 0, stepPh: 0, hitCool: 0, cool: 0 };
  // fixed things already on this side: trees, poles, pumps, people waiting at the shelters
  const s0 = sOfT(player.t);
  for (const so of SIDE_OBS) {
    if (Math.sign(so.lat) !== DIR * HAND) continue;
    let rel = aheadDist(s0, so.s); if (rel > L / 2) rel -= L;
    if (rel < -40 || rel > WALK_GOAL + 60) continue;
    walkAdd(W, so.kind, player.t + rel, Math.abs(so.lat), { hl: so.hl, hw: so.hw });
  }
  // then the street: it gets busier the further you walk
  const KINDS = [['man', 30], ['kid', 13], ['vendor', 9], ['bags', 12], ['bin', 8], ['boxes', 7], ['peel', 7]];
  const tot = KINDS.reduce((a, k) => a + k[1], 0);
  let t = player.t + 14;
  while (t < player.t + WALK_GOAL + 30) {
    let r = Math.random() * tot, kind = KINDS[0][0]; for (const [k, w] of KINDS) { if ((r -= w) < 0) { kind = k; break; } }
    const [hl, hw] = WALK_SIZE[kind];
    for (let tries = 0; tries < 4; tries++) {
      const edge = Math.random() < 0.5 ? WD_MIN + hw - 0.1 : WD_MAX - hw + 0.1;
      const d = kind === 'vendor' ? SW_OUT - 1.35 : kind === 'bin' || kind === 'bags' || kind === 'boxes' ? edge : mr(WD_MIN + hw, WD_MAX - hw);
      const big = kind === 'vendor' ? 1.0 : 0;
      if (!fits(W, t, d + big * 0.4, hl, hw + big * 0.4)) { t += 2; continue; }
      if (kind === 'man') {
        const toward = Math.random() < 0.6;
        walkAdd(W, 'man', t + (toward ? 25 : 0), d, { v: toward ? -mr(1.0, 1.5) : mr(0.45, 0.9), stubborn: Math.random() < 0.25 });
      } else if (kind === 'kid') {
        walkAdd(W, 'kid', t, d, { v: (Math.random() < 0.5 ? -1 : 1) * mr(0.6, 1.8), base: d, ph: Math.random() * 6, wob: mr(1.3, 2.4) });
      } else if (kind === 'vendor') {
        walkAdd(W, 'vendor', t, d, { yaw: 0 });
        walkAdd(W, 'seller', t + 0.3, d + 0.78, { v: 0, yaw: (Math.PI / 2) * HAND, still: true, cries: true });
      } else walkAdd(W, kind, t, d, { yaw: Math.random() * 6 });
      break;
    }
    t += mr(4, 9) + 7 * (1 - (t - player.t) / WALK_GOAL);
  }
  // a falafel, a lemon juice or a coffee every 40 m or so, somewhere free
  for (let tt = player.t + 30; tt < player.t + WALK_GOAL - 10; tt += mr(32, 50)) {
    for (let tries = 0; tries < 6; tries++) {
      const t0 = tt + tries * 2.5, d = mr(WD_MIN + 0.3, WD_MAX - 0.3);
      if (W.items.every((o) => Math.abs(o.t - t0) > o.hl + 1.2 || Math.abs(o.d - d) > o.hw + 0.9)) { walkAdd(W, WALK_TREATS[Math.floor(Math.random() * 3)], t0, d); break; }
    }
  }
  player.d = (WD_MIN + WD_MAX) / 2; player.v = 0; player.lat = 0;
  game.warnTxt = ''; game.weavePts = 0; game.weaves = 0; game.nitro = 0.5; game.boost = 0; hideDog();
  getHaitham().g.visible = true;
}
const sayAt = (o, text) => { if (o.obj && text) spawnBark({ mesh: o.obj }, text); };
const walkLines = (k) => (C.walk && C.walk[k]) || [];
function walkBump(W, o, dt2, dd) {
  W.cool = 1.0; W.bumps++; game.crashes = W.bumps; W.combo = 0;
  W.stun = o.kind === 'peel' ? 1.3 : 0.6; W.spin = o.kind === 'peel' ? 1.3 : 0;
  player.v = 0; player.t -= Math.sign(dt2 || 1) * 0.35; player.lat = -Math.sign(dd || 1) * 1.2;
  if (o.fig && !o.still) { o.td = clamp(o.d + (dd >= 0 ? 1.1 : -1.1), WD_MIN, WD_MAX); o.aside = 3; } // they step out of your way after that
  game.shake = 0.22; vibrate([40, 30, 60]);
  if (o.kind === 'peel') { toast(T.walkSlip, 'bad'); SND.cue('slip'); if (o.obj) o.obj.visible = false; o.gone = true; }
  else {
    SND.bump(0.6); SND.cue('bad');
    if (o.kind === 'man' || o.kind === 'seller') { toast(T.walkBump, 'bad'); sayAt(o, mpick(walkLines('bump'))); }
    else if (o.kind === 'kid') { toast(T.walkBump, 'bad'); sayAt(o, mpick(walkLines('kid'))); }
    else if (o.kind === 'vendor' || o.kind === 'crowd') { toast(T.walkBump, 'bad'); }
    else if (o.kind === 'tree' || o.kind === 'pole') toast(T.walkPole, 'bad');
    else toast(T.walkTrash, 'bad');
  }
  spawnFxText(P.x, P.y + 2.1, P.z, '-30', '#f87171');
  if (W.bumps >= WALK_MAX_BUMPS) return true;
}
// one physics step of walking; returns 'arrive', 'tired' or nothing
function walkStep(dt, gas, brake, steerIn, hornTap) {
  const W = game.walk;
  if (W.stun > 0) W.stun -= dt;
  if (W.spin > 0) W.spin -= dt;
  if (W.cool > 0) W.cool -= dt;
  if (W.comboT > 0) W.comboT -= dt;
  if (game.nitroReq) walkNitro(W);
  if (game.boost > 0) game.boost -= dt;
  const lemon = W.lemonT > 0 ? 0.8 : 0; // lemon and mint puts a spring in his step
  const vWant = W.stun > 0 ? 0 : game.boost > 0 ? WALK_RUN : brake ? 0 : (gas ? WALK_FAST : WALK_V) + lemon;
  player.v += clamp(vWant - player.v, -5 * dt, (game.boost > 0 ? 6 : 2.4) * dt);
  dogStep(W, dt);
  player.lat += (steerIn * (game.boost > 0 ? 2.4 : 1.8) - player.lat) * Math.min(1, dt * (W.stun > 0 ? 2 : 9));
  player.d = clamp(player.d + player.lat * dt, WD_MIN, WD_MAX);
  player.t += player.v * dt; game.dist += player.v * dt;
  // footsteps
  W.stepPh += player.v * dt / 0.72;
  if (W.stepPh >= 1) { W.stepPh -= 1; SND.cue('step'); }
  // "excuse me": the people just ahead step aside, unless they are on the phone
  if (W.excuseT > 0) W.excuseT -= dt;
  const makeWay = (all) => {
    for (const o of W.items) {
      const ahead = o.t - player.t;
      if ((o.kind === 'man' || o.kind === 'kid') && ahead > 0 && ahead < 10 && Math.abs(o.d - player.d) < 1.3 && (all || !o.stubborn)) {
        const room = o.d - WD_MIN > WD_MAX - o.d ? -1 : 1;
        o.td = clamp(player.d + room * 1.4, WD_MIN + 0.1, WD_MAX - 0.1); o.aside = 3;
      }
    }
  };
  if (hornTap && W.excuseT <= 0) { W.excuseT = 1.6; spawnFxText(P.x, P.y + 2.0, P.z, T.walkExcuse, '#fde68a'); SND.cue('ok'); makeWay(false); }
  // coffee: for a while everyone ahead makes way, even the ones on their phone
  if (W.coffeeT > 0) { W.coffeeT -= dt; if ((W.wayT = (W.wayT || 0) - dt) <= 0) { W.wayT = 0.4; makeWay(true); } }
  if (W.lemonT > 0) W.lemonT -= dt;
  let end = null;
  for (const o of W.items) {
    if (o.gone) continue;
    const rel = o.t - player.t;
    // moving people
    if (o.fig && !o.still && Math.abs(rel) < 140) {
      if (o.kind === 'kid') { o.ph += dt * o.wob; o.td = clamp(o.base + Math.sin(o.ph) * 1.1, WD_MIN, WD_MAX); }
      else if (o.aside > 0) o.aside -= dt;
      else if (o.v < 0 && !o.stubborn && rel > 0 && rel < 5 && Math.abs(o.d - player.d) < 0.6 && Math.random() < dt * 1.5) o.td = clamp(o.d + (o.d > player.d ? 0.9 : -0.9), WD_MIN, WD_MAX);
      // go round things that stand still, clamped to the sidewalk
      for (const s of W.items) {
        if (s.fig && !s.still || s === o || s.gone) continue;
        const ahead = (s.t - o.t) * Math.sign(o.v);
        if (ahead > 0 && ahead < s.hl + 2.2 && Math.abs(s.d - o.td) < s.hw + o.hw + 0.25) {
          const up = s.d + s.hw + o.hw + 0.35, dn = s.d - s.hw - o.hw - 0.35;
          o.td = clamp(up <= WD_MAX ? (dn >= WD_MIN && Math.abs(dn - o.d) < Math.abs(up - o.d) ? dn : up) : dn, WD_MIN, WD_MAX);
        }
      }
      o.t += o.v * dt; o.d = clamp(o.d + clamp(o.td - o.d, -1.2 * dt, 1.2 * dt), WD_MIN, WD_MAX);
      o.fig.ph += dt * Math.abs(o.v) * (o.kind === 'kid' ? 7 : 5.5); swing(o.fig, o.fig.ph, 0.5);
      walkPlace(o); o.obj.position.y += Math.abs(Math.cos(o.fig.ph)) * 0.035;
    }
    if (o.obj) { const vis = rel > -30 && rel < 150; if (o.obj.visible !== vis) o.obj.visible = vis; }
    // sellers call out as you come near
    if (o.cries && !o.cried && rel > 0 && rel < 9) { o.cried = true; sayAt(o, mpick(walkLines('vendor'))); }
    const dd = o.d - player.d;
    if (o.pick) {
      if (o.obj.visible) { o.food.rotation.y += dt * 2; o.food.position.y = 0.85 + Math.sin(game.time * 3 + o.t) * 0.1; }
      if (Math.abs(rel) < o.hl && Math.abs(dd) < o.hw) walkTreat(W, o);
      continue;
    }
    if (W.cool <= 0 && Math.abs(rel) < o.hl + 0.22 && Math.abs(dd) < o.hw + 0.22) { if (walkBump(W, o, rel, dd)) end = 'tired'; o.hit = true; }
    // slipping past close by earns points while actually moving (2x during dog chase)
    if (!o.passed && rel < -(o.hl + 0.3)) {
      o.passed = true;
      if (!o.hit && player.v > 0.4 && Math.abs(dd) < o.hw + 0.95 && o.kind !== 'tree' && o.kind !== 'pole') {
        W.dodges++; W.combo = W.comboT > 0 ? Math.min(10, W.combo + 1) : 1; W.comboT = 3.5;
        const pts = 10 * W.combo * (game.boost > 0 ? 2 : 1); game.weavePts += pts; game.weaves = W.dodges;
        hud.weave.textContent = T.walkDodge + (W.combo > 1 ? ' x' + W.combo : '') + '  +' + pts; hud.weave.classList.remove('pop'); void hud.weave.offsetWidth; hud.weave.classList.add('pop');
        SND.combo(W.combo); vibrate(10); game.nitro = Math.min(1, game.nitro + 0.12);
      }
    } else if (o.passed && rel > o.hl + 0.3) o.passed = false;
  }
  // cars overtaking Haitham on the road beside the barrier
  for (const c of SAME) {
    const ahead = c.t > player.t;
    if (c.wAhead === false && ahead && Math.abs(c.t - player.t) < 35) {
      const gap = player.d - c.d;
      if (gap < 14) SND.passBy(-HAND, sizeOf(c.kind), 1 - (gap - 5) / 10);
    }
    c.wAhead = ahead;
  }
  if (end) return end;
  if (game.dist >= WALK_GOAL) return 'arrive';
}
function walkTreat(W, o) {
  o.gone = true; o.obj.visible = false; game.extraPts += 50;
  if (o.kind === 'falafel') { W.bumps = Math.max(0, W.bumps - 1); game.crashes = W.bumps; game.nitro = Math.min(1, game.nitro + 0.35); toast(T.walkFalafel, 'good'); }
  else if (o.kind === 'lemon') { W.lemonT = 10; toast(T.walkLemon, 'good'); }
  else { W.coffeeT = 8; W.wayT = 0; toast(T.walkCoffee, 'good'); }
  spawnFxText(P.x, P.y + 2.1, P.z, '+50', '#38d996'); SND.cue('paxPick'); vibrate([15, 25, 15]);
}
function walkScore() { return Math.max(0, Math.round(game.dist * 2 + game.weavePts + game.extraPts - (game.walk ? game.walk.bumps * 30 : 0))); }
// Haitham's figure follows the player each frame
function walkRender() {
  const f = getHaitham(), W = game.walk;
  trackAt(player.t, swD(player.t, player.d), P);
  f.g.position.set(P.x, P.y + SW_Y, P.z);
  const wantLean = clamp((player.v - 0.5) / 4.2, 0, 1) * 0.22;
  f.lean = (f.lean || 0) + (wantLean - (f.lean || 0)) * 0.18;
  f.g.rotation.set(0, yawOf(P.fx, P.fz) + Math.PI - Math.atan2(player.lat * HAND, Math.max(player.v, 1.2)) * 0.7 + (W && W.spin > 0 ? (1.3 - W.spin) * 9 : 0), 0);
  f.g.rotateX(f.lean);
  f.ph = W ? W.stepPh * Math.PI * 2 : 0; swing(f, f.ph, player.v > 0.1 ? 0.22 + player.v * 0.19 : 0);
  f.g.position.y += Math.abs(Math.cos(f.ph)) * 0.036 * player.v;
}

function mesh(g, m, x, y, z) { const me = new THREE.Mesh(g, m); me.position.set(x || 0, y || 0, z || 0); return me; }
LB.fountain = (g) => {
  const stone = lam(0xf0e8d8), trim = lam(0xd9ceb8), water = lam(0x2d96bd, { emissive: 0x0e384d });
  g.add(mesh(CYL(18, 19, 1.1, 32), stone, 0, 0.55, 0));
  g.add(mesh(CYL(15.5, 16, 0.8, 32), trim, 0, 1.2, 0));
  g.add(mesh(CYL(14.5, 14.5, 0.45, 32), water, 0, 1.5, 0));
  g.add(mesh(CYL(5.5, 6.2, 1.8, 20), stone, 0, 2.2, 0));
  g.add(mesh(CYL(1.4, 2.4, 8.5, 14), stone, 0, 5.2, 0));
  g.add(mesh(new THREE.SphereGeometry(2.6, 16, 10), lam(0xc8f0ff, { transparent: true, opacity: 0.78, emissive: 0x1a485e }), 0, 10.2, 0));
};
LB.towers = (g, lm) => {
  // Jordan Gate Towers (أبراج السادس) + multi-story podium atrium
  const cols = [0x6e9bc0, 0x88b0ce, 0x5d82a0, 0xc8d2dc];
  g.add(mesh(new THREE.BoxGeometry(110, 22, 58), windowMaterial(C.look.windows), 5, 11, 10));
  (lm.towers || [[0, 0, 32, 32, 165], [58, 18, 30, 30, 145], [-48, 38, 24, 28, 95], [20, -58, 26, 26, 82]]).forEach((t, i) => {
    const m = mesh(new THREE.BoxGeometry(t[2], t[4], t[3]), windowMaterial(C.look.windows, true), t[0], t[4] / 2, t[1]);
    m.material.color.set(cols[i % cols.length]); g.add(m);
    g.add(mesh(new THREE.BoxGeometry(t[2] * 0.78, 8, t[3] * 0.78), lam(0xdce4ec), t[0], t[4] + 4, t[1]));
  });
};
LB.mosqueBlue = (g) => {
  // King Abdullah I Mosque (مسجد الملك عبد الله الأول): iconic blue mosaic dome, octagonal clerestory drum & twin minarets
  const stone = lam(0xf4efe4), blue = lam(0x1f6fb8, { emissive: 0x0b2240 }), gold = lam(0xe5b83b, { emissive: 0x3a2805 });
  g.add(mesh(new THREE.BoxGeometry(68, 4, 56), stone, 0, 2, 0));
  g.add(mesh(new THREE.CylinderGeometry(24, 25, 14, 16), stone, 0, 10, 0));
  g.add(mesh(new THREE.CylinderGeometry(19.5, 20.5, 4.5, 24), lam(0xdde6ef, { emissive: 0x2a3848 }), 0, 17, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(19, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), blue); dome.position.y = 18.5; g.add(dome);
  for (let k = 0; k < 12; k++) {
    const rib = mesh(new THREE.BoxGeometry(0.45, 19, 38.4), gold, 0, 27.5, 0);
    rib.rotation.y = (k / 12) * Math.PI; g.add(rib);
  }
  g.add(mesh(CYL(0.35, 0.7, 6.5, 8), gold, 0, 39.5, 0));
  for (const s of [-1, 1]) {
    g.add(mesh(CYL(1.7, 2.2, 52, 12), stone, s * 34, 26, -10));
    g.add(mesh(CYL(2.5, 2.3, 2.2, 12), gold, s * 34, 44, -10));
    g.add(mesh(new THREE.ConeGeometry(2.3, 7.5, 12), blue, s * 34, 55.5, -10));
  }
};
LB.citadel = (g) => {
  // Amman Citadel (جبل القلعة): Temple of Hercules colonnade + Umayyad Palace dome + fortification walls
  const stone = lam(0xe5d2b0), hill = lam(0xc4ab82), wall = lam(0xd8c39e);
  g.add(mesh(new THREE.CylinderGeometry(74, 115, 36, 12), hill, 0, 14, 0));
  g.add(mesh(new THREE.CylinderGeometry(72, 75, 5, 12), wall, 0, 31, 0));
  g.add(mesh(new THREE.BoxGeometry(44, 3.2, 26), stone, 0, 33.6, 0));
  for (let k = -2.5; k <= 2.5; k += 1) {
    g.add(mesh(CYL(1.15, 1.35, 15.5, 14), stone, k * 6.2, 42.5, 5));
    g.add(mesh(new THREE.BoxGeometry(2.8, 1.4, 2.8), stone, k * 6.2, 50.6, 5));
  }
  g.add(mesh(new THREE.BoxGeometry(38, 2.6, 4.2), stone, 0, 52.2, 5));
  g.add(mesh(new THREE.BoxGeometry(22, 10, 22), stone, -32, 37, -18));
  g.add(mesh(new THREE.SphereGeometry(9.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xd9c29c), -32, 42, -18));
};
LB.theatre = (g) => {
  const stone = lam(0xe2ccb0), stage = lam(0xd4bc9a);
  for (let k = 0; k < 16; k++) {
    const r1 = 14 + k * 2.9, r2 = r1 + 3.0;
    const sh = new THREE.Shape(); sh.absarc(0, 0, r2, 0, Math.PI, false); sh.absarc(0, 0, r1, Math.PI, 0, true);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.5 + k * 1.45, bevelEnabled: false, curveSegments: 28 }); eg.rotateX(-Math.PI / 2);
    g.add(new THREE.Mesh(eg, stone));
  }
  g.add(mesh(new THREE.BoxGeometry(42, 8.5, 4.5), stage, 0, 4.2, 4.5));
  for (let k = -4; k <= 4; k++) g.add(mesh(CYL(0.65, 0.75, 9.5, 10), stone, k * 4.2, 4.8, 1.8));
};
let flagMesh = null;
LB.flagpole = (g, lm) => {
  const h = lm.h || 126;
  g.add(mesh(CYL(0.7, 1.4, h, 12), lam(0xd5d8dc), 0, h / 2, 0));
  g.add(mesh(CYL(5, 6, 2, 14), lam(0xbdb2a0), 0, 1, 0));
  const tex = canvasTex(600, 300, C.flag);
  const fg = new THREE.PlaneGeometry(60, 30, 30, 10); fg.translate(30, 0, 0);
  flagMesh = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, fog: false }));
  flagMesh.position.set(0, h - 16, 0); g.add(flagMesh);
  flagMesh.userData.base = Float32Array.from(fg.attributes.position.array);
  g.children[0].material.fog = false;
};
LB.oldHouses = (g) => {
  const cols = [0xf5efe2, 0xede3cf, 0xf8f4ec, 0xe4d6bc, 0xeae0cc];
  for (let i = 0; i < 32; i++) {
    const w = 7 + Math.random() * 8, h = 7 + Math.random() * 11;
    const m = mesh(new THREE.BoxGeometry(w, h, w), windowMaterial(C.look.windows), (Math.random() - 0.5) * 115, h / 2 + i * 0.65, (Math.random() - 0.5) * 92);
    m.material.color.set(mpick(cols)); g.add(m);
  }
};
LB.cableBridge = (g) => {
  // Abdoun Bridge (جسر عبدون): signature twin Y-shaped concrete pylons and harp stay cables
  const con = lam(0xebe6dc), cab = nightMat(0xfafafa, 0x223042, 0x000000);
  const deck = mesh(new THREE.BoxGeometry(280, 2.6, 18), con, 0, 30, 0); g.add(deck);
  g.add(mesh(new THREE.BoxGeometry(280, 1.1, 18.6), lam(0xc8c2b6), 0, 31.6, 0));
  for (const px of [-52, 52]) {
    // Y-pylon lower trunk + flaring V-arms
    g.add(mesh(new THREE.BoxGeometry(4.6, 36, 6.5), con, px, 18, 0));
    for (const s of [-1, 1]) {
      const arm = mesh(new THREE.BoxGeometry(3.2, 54, 3.6), con, px, 58, s * 5.2);
      arm.rotation.x = s * 0.16; g.add(arm);
    }
    for (let k = 1; k <= 7; k++) for (const s of [-1, 1]) {
      const x2 = px + s * k * 11.5, y1 = 82 - k * 3.2;
      const len = Math.hypot(x2 - px, y1 - 31);
      const c = mesh(CYL(0.14, 0.14, len, 6), cab, (x2 + px) / 2, (y1 + 31) / 2, 0);
      c.rotation.z = Math.atan2(x2 - px, y1 - 31) * -1; g.add(c);
    }
  }
};
LB.shops = (g, lm) => {
  const cols = [0xf5efe2, 0xede3cf, 0xfaf6ee];
  const signs = lm.signs || [0xc8102e, 0x007a3d, 0x1f4e9c, 0xf2a900];
  for (let i = 0; i < 10; i++) {
    const w = 15 + Math.random() * 10, h = 11 + Math.random() * 15; const x = (i - 5) * 26, z = (Math.random() - 0.5) * 20;
    const m = mesh(new THREE.BoxGeometry(w, h, 16), windowMaterial(C.look.windows), x, h / 2, z); m.material.color.set(mpick(cols)); g.add(m);
    g.add(mesh(new THREE.BoxGeometry(w * 0.84, 2.4, 0.5), lam(signs[i % signs.length], { emissive: signs[i % signs.length], emissiveIntensity: 0.35 + C.look.night * 0.65 }), x, 5.2, z - 8.3));
  }
};
LB.mall = (g, lm) => {
  g.add(mesh(new THREE.BoxGeometry(176, 24, 94), lam(lm.color || 0xf0e9dc), 0, 12, 0));
  g.add(mesh(new THREE.BoxGeometry(180, 2.2, 98), lam(0xd8cfc0), 0, 24.5, 0));
  g.add(mesh(new THREE.BoxGeometry(68, 7, 54), lam(0x8fb2c9, { emissive: 0x162a3a }), 0, 27.5, 0));
  const t = canvasTex(1024, 200, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = lm.ink || '#7a1f2b'; c.textAlign = 'center'; c.font = SIGN_ONE ? `700 110px ${FONT_BODY}` : `${SIGN_WT} ${SIGN_DIR === 'rtl' ? 120 : 100}px ${FONT_SIGN}`; c.direction = SIGN_DIR; c.fillText(lm.ar, w / 2, 145); });
  const p = mesh(new THREE.PlaneGeometry(62, 12.5), new THREE.MeshBasicMaterial({ map: t }), 0, 15.5, 47.3); g.add(p);
  if (lm.ski) { const sk = mesh(new THREE.BoxGeometry(82, 24, 400), lam(0xd0d7de), 120, 32, 0); sk.rotation.x = 0.12; g.add(sk); }
};
LB.burjKhalifa = (g) => {
  // Burj Khalifa (برج خليفة): Y-plan spiraling glass setbacks with bright stainless-steel mullion rings & aviation beacon
  const m = windowMaterial(C.look.windows, true); m.color.set(0x9ec0d8);
  const ringMat = lam(0xeef4fa, { emissive: 0x4a6b88, fog: false });
  const stages = [[62, 160], [50, 150], [39, 132], [29, 122], [21, 102], [14, 82], [8.5, 54]];
  let y = 0;
  stages.forEach(([r, h], i) => {
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + i * 0.35;
      const wing = mesh(new THREE.BoxGeometry(r * 0.56, h, r * 1.12), m, Math.sin(a) * r * 0.45, y + h / 2, Math.cos(a) * r * 0.45); wing.rotation.y = a; g.add(wing);
    }
    g.add(mesh(CYL(r * 0.36, r * 0.41, h, 14), m, 0, y + h / 2, 0));
    g.add(mesh(CYL(r * 0.43, r * 0.43, 2.2, 16), ringMat, 0, y + h, 0));
    y += h;
  });
  g.add(mesh(CYL(0.6, 4.2, 128, 10), lam(0xe8eef4, { emissive: 0x3a4a5a, fog: false }), 0, y + 64, 0));
  g.add(mesh(new THREE.SphereGeometry(1.8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false }), 0, y + 129, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.burjAlArab = (g) => {
  // Burj Al Arab (برج العرب): billowing white sail, exoskeleton trusses, cantilevered Skyview restaurant & helipad
  g.add(mesh(CYL(72, 82, 4.5, 28), lam(0xe2d3b0), 0, 1.2, 0));
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(98, 122, 12, 322); sh.lineTo(0, 322); sh.lineTo(0, 0);
  const sail = new THREE.ExtrudeGeometry(sh, { depth: 48, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, curveSegments: 24 }); sail.translate(0, 0, -24);
  const sm = new THREE.Mesh(sail, nightMat(0xf7f5f0, 0x24345a, 0x111622, { fog: false })); sm.position.y = 3; g.add(sm);
  const steel = lam(0xd8dee6, { emissive: 0x1e293b, fog: false });
  g.add(mesh(new THREE.BoxGeometry(6.5, 335, 6.5), steel, -2, 168, -22));
  g.add(mesh(new THREE.BoxGeometry(6.5, 335, 6.5), steel, -2, 168, 22));
  g.add(mesh(CYL(1.2, 2.5, 380, 10), steel, -6, 190, 0));
  // Diagonal structural exo-trusses across the sail
  for (const sy of [95, 175, 245]) g.add(mesh(new THREE.BoxGeometry(72, 3.2, 52), steel, 24, sy, 0));
  // Cantilevered helipad + Al Muntaha Skyview restaurant bar
  g.add(mesh(CYL(17, 17, 1.6, 24), lam(0xf2efe9, { fog: false }), 46, 212, 0));
  g.add(mesh(new THREE.BoxGeometry(28, 7, 66), lam(0xdbeafe, { emissive: 0x1e3a8a, fog: false }), 22, 200, 0));
};
LB.museum = (g) => {
  // Museum of the Future (متحف المستقبل): silver torus with glowing Arabic calligraphic light rings on a green mound
  g.add(mesh(new THREE.CylinderGeometry(42, 56, 20, 24), lam(0x5d8a4e), 0, 10, 0));
  const tor = new THREE.Mesh(new THREE.TorusGeometry(35, 14.5, 24, 48), nightMat(0xdce2e8, 0x1e2f42, 0x0a1018));
  tor.scale.set(1, 1.15, 0.82); tor.position.y = 56; g.add(tor);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, toneMapped: false });
  for (const r of [28, 35, 42]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.55, 8, 40), glowMat);
    ring.scale.set(1, 1.15, 0.85); ring.position.set(0, 56, 11.5); g.add(ring);
    const ringB = ring.clone(); ringB.position.z = -11.5; g.add(ringB);
  }
};
LB.emiratesTowers = (g) => {
  const m = windowMaterial(C.look.windows, true); m.color.set(0x9fb2c2);
  const a = mesh(CYL(27, 27, 305, 3), m, -42, 152, 0); a.rotation.y = 0.5; g.add(a);
  const b = mesh(CYL(23, 23, 260, 3), m, 42, 130, 10); b.rotation.y = 0.5; g.add(b);
  g.add(mesh(new THREE.ConeGeometry(27, 52, 3), m, -42, 330, 0)); g.add(mesh(new THREE.ConeGeometry(23, 42, 3), m, 42, 281, 10));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.frame = (g) => {
  // Dubai Frame (برواز دبي): golden lattice pillars & illuminated glass skybridge
  const gold = nightMat(0xe5b548, 0x4a3408, 0x1a1202, { fog: false });
  const glass = lam(0x9bd4f5, { emissive: 0x1a4868, fog: false });
  g.add(mesh(new THREE.BoxGeometry(21, 152, 15), gold, -46, 76, 0));
  g.add(mesh(new THREE.BoxGeometry(21, 152, 15), gold, 46, 76, 0));
  g.add(mesh(new THREE.BoxGeometry(114, 17, 15), gold, 0, 144, 0));
  g.add(mesh(new THREE.BoxGeometry(72, 11, 15.6), glass, 0, 144, 0));
  g.add(mesh(new THREE.BoxGeometry(114, 9, 17), gold, 0, 4.5, 0));
};
LB.wtc = (g) => { const m = windowMaterial(C.look.windows); m.color.set(0xe4ddd0); g.add(mesh(new THREE.BoxGeometry(32, 154, 32), m, 0, 77, 0)); g.add(mesh(new THREE.BoxGeometry(64, 22, 64), lam(0xd8cfc0), 0, 11, 0)); };
let wheel = null;
LB.ainDubai = (g) => {
  g.add(mesh(CYL(60, 70, 4, 20), lam(0xd9c9a3), 0, 1, 0));
  wheel = new THREE.Group(); wheel.position.y = 130;
  const steel = nightMat(0xeef2f6, 0x2c4268, 0x000000, { fog: false });
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(120, 2.4, 8, 64), steel));
  for (let k = 0; k < 24; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 120, 0.85), steel); sp.rotation.z = k / 24 * Math.PI * 2; sp.position.set(-Math.sin(sp.rotation.z) * 60, Math.cos(sp.rotation.z) * 60, 0); wheel.add(sp); }
  const cabMat = nightMat(0xcfe8f8, 0x6699dd, 0x000000, { fog: false });
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; const cab = new THREE.Mesh(new THREE.SphereGeometry(3.4, 10, 8), cabMat); cab.position.set(Math.cos(a) * 123, Math.sin(a) * 123, 0); wheel.add(cab); }
  g.add(wheel);
  for (const s of [-1, 1]) { const leg = mesh(new THREE.BoxGeometry(4.2, 140, 4.2), steel, s * 20, 65, 0); leg.rotation.z = -s * 0.15; g.add(leg); }
};
LB.marina = (g) => {
  const cols = [0x82a8c4, 0xb8cbd8, 0x5d829e, 0xc2b092, 0x7aa0b8];
  for (let i = 0; i < 18; i++) {
    const h = 130 + Math.random() * 210, w = 22 + Math.random() * 14; const x = (Math.random() - 0.5) * 380, z = (Math.random() - 0.5) * 260;
    const m = windowMaterial(C.look.windows, true); m.color.set(mpick(cols));
    if (i === 0) { // Cayan Infinity Twisted Tower
      for (let k = 0; k < 32; k++) { const sl = mesh(new THREE.BoxGeometry(w, 10, w), m, x, k * 10 + 5, z); sl.rotation.y = k * Math.PI / 2 / 32; g.add(sl); }
    } else {
      g.add(mesh(new THREE.BoxGeometry(w, h, w), m, x, h / 2, z));
      g.add(mesh(new THREE.BoxGeometry(w * 0.72, 14, w * 0.72), m, x, h + 7, z));
    }
  }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.jumeirahMosque = (g) => {
  const st = lam(0xf2e5cc), gold = lam(0xe5b83b);
  g.add(mesh(new THREE.BoxGeometry(52, 14, 42), st, 0, 7, 0));
  g.add(mesh(new THREE.SphereGeometry(11.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), st, 0, 14, 0));
  g.add(mesh(CYL(0.35, 0.6, 4, 8), gold, 0, 27, 0));
  for (const x of [-16, 16]) g.add(mesh(new THREE.SphereGeometry(5.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), st, x, 14, 8));
  for (const s of [-1, 1]) { g.add(mesh(CYL(1.7, 2.1, 48, 10), st, s * 30, 24, -18)); g.add(mesh(new THREE.ConeGeometry(2.2, 5.5, 10), st, s * 30, 50.5, -18)); }
};

// Najdi mud walls end in a row of small stepped points; one helper adds them along a wall top
const MERLON_G = new THREE.ConeGeometry(0.85, 1.9, 4);
function merlons(g, mat, x0, x1, z0, z1, y, gap) {
  gap = gap || 3;
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / gap)), parts = [];
  for (let k = 0; k <= n; k++) { const f = k / n; parts.push({ g: MERLON_G, x: x0 + (x1 - x0) * f, y: y + 0.95, z: z0 + (z1 - z0) * f }); }
  g.add(new THREE.Mesh(mergeParts(parts), mat)); // one mesh per wall, not one per point
}
function merlonBox(g, mat, w, d, y, gap, cx) {
  const a = (cx || 0) - w / 2, b = (cx || 0) + w / 2;
  merlons(g, mat, a, b, d / 2, d / 2, y, gap); merlons(g, mat, a, b, -d / 2, -d / 2, y, gap);
  merlons(g, mat, a, a, -d / 2, d / 2, y, gap); merlons(g, mat, b, b, -d / 2, d / 2, y, gap);
}
LB.masmak = (g) => {
  // Masmak Fort (قصر المصمك): a square mud fort with round corner towers, a tall watchtower and a palm wood gate
  const mud = lam(0xc49a6c), dark = lam(0xa57b50), wood = lam(0x5a3a1f), hole = lam(0x3b2a1a);
  g.add(mesh(new THREE.BoxGeometry(56, 13, 50), mud, 0, 6.5, 0));
  merlonBox(g, mud, 56, 50, 13);
  for (const [x, z] of [[-28, -25], [28, -25], [-28, 25], [28, 25]]) {
    g.add(mesh(CYL(4.4, 5.6, 19, 16), mud, x, 9.5, z));
    g.add(mesh(CYL(4.8, 4.8, 0.8, 16), dark, x, 15.5, z));
  }
  g.add(mesh(new THREE.BoxGeometry(9, 26, 9), mud, -14, 13, -12));
  merlons(g, mud, -18.5, -9.5, -7.5, -7.5, 26, 3); merlons(g, mud, -18.5, -9.5, -16.5, -16.5, 26, 3);
  g.add(mesh(new THREE.BoxGeometry(6, 8, 0.8), wood, 0, 4, 25.3));
  g.add(mesh(new THREE.BoxGeometry(56.4, 0.7, 50.4), dark, 0, 8.5, 0));
  for (let x = -22; x <= 22; x += 6) if (Math.abs(x) > 4) g.add(mesh(new THREE.ConeGeometry(0.8, 1.6, 3), hole, x, 10.5, 25.2));
};
LB.najdiMosque = (g) => {
  // Imam Turki bin Abdullah Grand Mosque (جامع الإمام تركي بن عبدالله): a long mud colored hall and two square minarets
  const st = lam(0xd1ae80), trim = lam(0xb48d5f);
  g.add(mesh(new THREE.BoxGeometry(80, 12, 60), st, 0, 6, 0));
  merlonBox(g, st, 80, 60, 12, 3.2);
  g.add(mesh(new THREE.BoxGeometry(80.4, 0.8, 60.4), trim, 0, 9, 0));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(6.5, 40, 6.5), st, s * 34, 20, 27));
    g.add(mesh(new THREE.BoxGeometry(8, 2, 8), trim, s * 34, 40.5, 27));
    g.add(mesh(new THREE.BoxGeometry(4.6, 7, 4.6), st, s * 34, 45, 27));
    const cap = mesh(new THREE.ConeGeometry(3.4, 4.5, 4), trim, s * 34, 50.7, 27); cap.rotation.y = Math.PI / 4; g.add(cap);
  }
};
LB.murabba = (g) => {
  // Murabba Palace (قصر المربع) beside the National Museum's long curved wall
  const mud = lam(0xc9a172), dark = lam(0xab8256), stone = lam(0xd9c4a0);
  g.add(mesh(new THREE.BoxGeometry(46, 14, 46), mud, -30, 7, 0));
  merlonBox(g, mud, 46, 46, 14, 3, -30);
  g.add(mesh(new THREE.BoxGeometry(46.4, 0.7, 46.4), dark, -30, 7.5, 0));
  for (const [x, z] of [[-53, -23], [-7, -23], [-53, 23], [-7, 23]]) g.add(mesh(new THREE.BoxGeometry(7, 18, 7), mud, x, 9, z));
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(90, 90, 20, 40, 1, true, -0.45, 0.9), new THREE.MeshLambertMaterial({ color: 0xd9c4a0, side: THREE.DoubleSide }));
  wall.position.set(40, 10, -80); g.add(wall);
  g.add(mesh(new THREE.BoxGeometry(50, 12, 30), stone, 40, 6, -20));
};
LB.waterTower = (g) => {
  // Riyadh Water Tower (برج المياه): a white column holding a wide cup
  const white = lam(0xf2f0ea, { fog: false }), band = lam(0x5f9fb8, { emissive: 0x10303c, fog: false });
  g.add(mesh(CYL(10, 12, 2, 20), lam(0xd8cdb6), 0, 1, 0));
  g.add(mesh(CYL(3.2, 4.4, 52, 16), white, 0, 27, 0));
  const cup = mesh(new THREE.ConeGeometry(17, 20, 28), white, 0, 60, 0); cup.rotation.x = Math.PI; g.add(cup);
  g.add(mesh(CYL(17, 17, 3, 28), band, 0, 71.5, 0));
  g.add(mesh(CYL(15, 17, 2, 28), white, 0, 74, 0));
};
LB.tvTower = (g) => {
  // Riyadh TV Tower (برج التلفزيون): a tall concrete shaft with a round pod and a mast
  const con = lam(0xe2dccf, { fog: false }), glass = lam(0x7fa6c0, { emissive: 0x13283a, fog: false });
  g.add(mesh(CYL(14, 16, 4, 20), lam(0xcfc5b0), 0, 2, 0));
  g.add(mesh(CYL(4, 8, 140, 16), con, 0, 72, 0));
  g.add(mesh(CYL(10, 14, 6, 24), con, 0, 140, 0));
  g.add(mesh(CYL(15, 15, 7, 24), glass, 0, 146.5, 0));
  g.add(mesh(CYL(13, 15, 3, 24), con, 0, 151.5, 0));
  g.add(mesh(CYL(0.6, 1.6, 40, 8), lam(0xd0d4d8, { fog: false }), 0, 173, 0));
};
LB.faisaliah = (g) => {
  // Al Faisaliah Tower (برج الفيصلية): a glass pyramid tower holding a golden globe below its spire
  const gm = windowMaterial(C.look.windows, true); gm.color.set(0xc6b58e);
  const steel = lam(0xe6e2d8, { fog: false }), gold = lam(0xe5b548, { emissive: 0x4a3408, fog: false });
  const body = mesh(new THREE.CylinderGeometry(7, 36, 190, 4, 1), gm, 0, 95, 0); body.rotation.y = Math.PI / 4; g.add(body);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = mesh(new THREE.BoxGeometry(3, 220, 3), steel, x * 13.5, 110, z * 13.5);
    leg.rotation.set(-z * 0.115, 0, x * 0.115); g.add(leg);
  }
  g.add(mesh(new THREE.SphereGeometry(10, 24, 16), gold, 0, 196, 0));
  g.add(mesh(CYL(3, 5, 12, 12), steel, 0, 210, 0));
  g.add(mesh(CYL(0.7, 3, 55, 10), steel, 0, 243, 0));
  g.add(mesh(new THREE.BoxGeometry(60, 10, 50), lam(0xd8cdb6), 0, 5, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.kingdomCentre = (g) => {
  // Kingdom Centre (برج المملكة): a tall glass tower whose top opens in a curve, with the Sky Bridge across the gap
  const gm = windowMaterial(C.look.windows, true); gm.color.set(0x8aa6bd);
  const sh = new THREE.Shape();
  sh.moveTo(-32, 0); sh.lineTo(32, 0); sh.lineTo(32, 180); sh.quadraticCurveTo(30, 268, 13, 302); sh.lineTo(10, 302);
  sh.quadraticCurveTo(0, 180, -10, 302); sh.lineTo(-13, 302); sh.quadraticCurveTo(-30, 268, -32, 180); sh.lineTo(-32, 0);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 32, bevelEnabled: false, curveSegments: 24 }); eg.translate(0, 0, -16);
  // turned part way toward oncoming drivers so the opening at the top shows from the road
  const tower = new THREE.Group(); tower.rotation.y = 0.75; g.add(tower);
  tower.add(new THREE.Mesh(eg, gm));
  tower.add(mesh(new THREE.BoxGeometry(14, 4, 30), lam(0xe8eef4, { emissive: 0x6688aa }), 0, 255, 0));
  g.add(mesh(new THREE.BoxGeometry(110, 16, 70), lam(0xd8d2c4), 0, 8, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.kafd = (g) => {
  // King Abdullah Financial District (المركز المالي): a cluster of new towers led by one tall cut crystal tower
  const cols = [0x7d9fb8, 0xa9bccb, 0x5d7f99, 0xc2b092, 0x8fb3c9, 0x4f6f84];
  const tall = windowMaterial(C.look.windows, true); tall.color.set(0x9fbcd2);
  g.add(mesh(new THREE.BoxGeometry(34, 300, 34), tall, 0, 150, 0));
  const top = mesh(new THREE.ConeGeometry(26, 70, 4), tall, 0, 335, 0); top.rotation.y = Math.PI / 4; g.add(top);
  for (let i = 0; i < 14; i++) {
    const h = 70 + Math.random() * 150, w = 20 + Math.random() * 14, a = i / 14 * Math.PI * 2, r = 70 + Math.random() * 90;
    const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.7;
    const m = windowMaterial(C.look.windows, true); m.color.set(mpick(cols));
    if (i % 4 === 0) { const t = mesh(CYL(w * 0.35, w * 0.6, h, 6), m, x, h / 2, z); t.rotation.y = Math.random(); g.add(t); }
    else { g.add(mesh(new THREE.BoxGeometry(w, h, w), m, x, h / 2, z)); g.add(mesh(new THREE.BoxGeometry(w * 0.7, 12, w * 0.7), m, x, h + 6, z)); }
  }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.boulevard = (g) => {
  // Boulevard City (بوليفارد رياض سيتي): a lit gate, bright shop fronts and light towers
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(24, 2.2, 10, 40, Math.PI), lam(0x2a2340, { emissive: 0x3a1f66 }));
  arch.position.set(0, 0, 30); g.add(arch);
  const lights = new THREE.Mesh(new THREE.TorusGeometry(24, 0.5, 6, 40, Math.PI), glow(0xffd36b)); lights.position.set(0, 0, 32.4); g.add(lights);
  const signs = [0xff4fa3, 0x4fd2ff, 0xffd36b, 0x7cff8a, 0xb06bff];
  for (let i = 0; i < 12; i++) {
    const x = (i % 6 - 2.5) * 34, z = i < 6 ? -10 : -60, h = 12 + Math.random() * 14;
    g.add(mesh(new THREE.BoxGeometry(28, h, 26), lam(0x3a3446), x, h / 2, z));
    g.add(mesh(new THREE.BoxGeometry(22, 3, 0.6), glow(signs[i % signs.length]), x, h - 3, z + 13.4));
  }
  for (const x of [-60, -30, 30, 60]) { g.add(mesh(CYL(0.6, 0.9, 30, 8), lam(0x6b6f75), x, 15, 20)); g.add(mesh(new THREE.SphereGeometry(2, 10, 8), glow(0xfff1c2), x, 31, 20)); }
};
LB.diriyah = (g) => {
  // At-Turaif in Diriyah (الدرعية): mud brick houses and Salwa Palace stacked on a low hill by the wadi
  const cols = [0xb98a5a, 0xc49868, 0xa97c50, 0xcda577];
  g.add(mesh(new THREE.CylinderGeometry(70, 95, 12, 14), lam(0xb0915f), 0, 4, 0));
  for (let i = 0; i < 26; i++) {
    const w = 9 + Math.random() * 12, h = 6 + Math.random() * 12, x = (Math.random() - 0.5) * 120, z = (Math.random() - 0.5) * 90;
    const m = lam(mpick(cols)); g.add(mesh(new THREE.BoxGeometry(w, h, w), m, x, 10 + h / 2, z));
    if (i % 3 === 0) merlons(g, m, x - w / 2, x + w / 2, z + w / 2, z + w / 2, 10 + h, 2.6);
  }
  for (const [x, z, h] of [[-40, -20, 26], [30, -30, 30], [10, 25, 22], [-15, 5, 34]]) {
    g.add(mesh(CYL(3.2, 4.6, h, 12), lam(0xb98a5a), x, 10 + h / 2, z));
    g.add(mesh(CYL(3.6, 3.6, 0.8, 12), lam(0x8f6a42), x, 10 + h, z));
  }
};

// ---------- Nairobi ----------
// a giraffe about five metres tall, standing on the ground at (x, z) and looking along its own yaw
function giraffe(g, x, z, yaw, k) {
  const coat = lam(0xc98b3e), dark = lam(0x6e4320), s = k || 1, gr = new THREE.Group();
  gr.add(mesh(new THREE.BoxGeometry(0.9, 1.0, 2.0), coat, 0, 2.6, 0));
  for (const [lx, lz] of [[-0.3, -0.75], [0.3, -0.75], [-0.3, 0.75], [0.3, 0.75]]) gr.add(mesh(CYL(0.08, 0.1, 2.2, 5), coat, lx, 1.1, lz));
  const neck = mesh(CYL(0.16, 0.3, 2.4, 6), coat, 0, 3.9, -0.95); neck.rotation.x = -0.45; gr.add(neck);
  gr.add(mesh(new THREE.BoxGeometry(0.34, 0.36, 0.8), coat, 0, 5.05, -1.6));
  for (const sx of [-0.1, 0.1]) gr.add(mesh(CYL(0.03, 0.03, 0.3, 4), dark, sx, 5.35, -1.4));
  // the patches on the coat
  for (let i = 0; i < 10; i++) gr.add(mesh(new THREE.BoxGeometry(0.92, 0.22, 0.26), dark, 0, 2.3 + (i % 3) * 0.28, -0.8 + (i * 0.37) % 1.6));
  gr.position.set(x, 0, z); gr.rotation.y = yaw; gr.scale.setScalar(s); g.add(gr);
}
function acaciaTree(g, x, z, h) {
  const bark = lam(0x5a4632), leaf = lam(C.look.treeLight);
  g.add(mesh(CYL(0.25, 0.4, h, 6), bark, x, h / 2, z));
  g.add(mesh(CYL(h * 0.7, h * 0.55, h * 0.18, 10), leaf, x, h + h * 0.05, z));
}
LB.kicc = (g) => {
  // Kenyatta International Convention Centre: the round tower with its ribbed face and flat crown, and the cone roofed hall
  const plaza = lam(0xcfc6b4), terra = lam(0xa4593a), rib = lam(0x8f5a3c, { fog: false });
  const tw = windowMaterial(C.look.windows); tw.color.set(0xd2b08a); tw.fog = false;
  g.add(mesh(new THREE.BoxGeometry(150, 1.2, 110), plaza, 0, 0.6, 0));
  g.add(mesh(CYL(12, 12, 100, 28), tw, 18, 50, -10));
  for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; const r = mesh(new THREE.BoxGeometry(0.9, 100, 1.4), rib, 18 + Math.sin(a) * 12.4, 50, -10 + Math.cos(a) * 12.4); r.rotation.y = a; g.add(r); }
  g.add(mesh(CYL(15.5, 12.5, 5, 28), rib, 18, 102, -10));
  g.add(mesh(CYL(10, 10, 1.4, 24), lam(0xe8e2d6, { fog: false }), 18, 105.2, -10));
  g.add(mesh(CYL(0.4, 0.6, 14, 6), lam(0xd0d4d8, { fog: false }), 18, 112, -10));
  // the conference hall: a round drum under a cone, like a great hut
  g.add(mesh(CYL(24, 24, 11, 36), lam(0xd8cbb4), -38, 6.5, 12));
  const cone = mesh(new THREE.ConeGeometry(28, 18, 36), terra, -38, 21, 12); g.add(cone);
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; const r = mesh(new THREE.BoxGeometry(0.6, 0.6, 31), rib, -38 + Math.sin(a) * 13.5, 21, 12 + Math.cos(a) * 13.5); r.rotation.set(0, a, 0); r.rotateX(-0.57); g.add(r); }
  g.add(mesh(new THREE.BoxGeometry(2.4, 3.2, 2.4), lam(0x6d6a62), 50, 2.2, 40));
  g.add(mesh(new THREE.BoxGeometry(1.1, 3.4, 1.1), lam(0x3c3a36), 50, 5.4, 40));
};
LB.uhuruPark = (g) => {
  // Uhuru Park: lawns, the boating lake and the Nyayo monument with the hand holding a rungu up top
  const grass = lam(0x6f9a3e), water = lam(0x3f86a8, { emissive: 0x0d2a3a }), stone = lam(0xd9d2c2), bronze = lam(0x5e4a2c);
  g.add(mesh(CYL(95, 95, 0.4, 36), grass, 0, 0.2, 0));
  const lake = mesh(CYL(28, 28, 0.5, 30), water, -30, 0.45, -20); lake.scale.set(1.6, 1, 0.8); g.add(lake);
  g.add(mesh(new THREE.BoxGeometry(12, 3, 12), stone, 30, 1.5, 10));
  g.add(mesh(CYL(1.4, 2.2, 22, 8), stone, 30, 14, 10));
  g.add(mesh(new THREE.SphereGeometry(2.2, 10, 8), bronze, 30, 26, 10));
  g.add(mesh(CYL(0.25, 0.5, 6, 6), bronze, 30, 30, 10));
  for (const [x, z] of [[-70, 30], [-50, 55], [10, 60], [60, -40], [70, 30], [-75, -30], [20, -55]]) acaciaTree(g, x, z, 6 + Math.abs(x % 4));
};
LB.nyayoStadium = (g) => {
  // Nyayo National Stadium: an oval of red and green stands round a running track, floodlights at the corners
  const wall = lam(0xd9d3c4), track = lam(0xb5523a), field = lam(0x4f8f3a);
  const og = new THREE.Group(); og.scale.set(1.3, 1, 1); g.add(og);
  og.add(mesh(CYL(58, 58, 0.4, 40), track, 0, 0.3, 0));
  og.add(mesh(CYL(46, 46, 0.5, 40), field, 0, 0.4, 0));
  const st = new THREE.Mesh(new THREE.CylinderGeometry(72, 58, 16, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0xb3262a, side: THREE.DoubleSide })); st.position.y = 8; og.add(st);
  const st2 = new THREE.Mesh(new THREE.CylinderGeometry(72.2, 66, 5, 48, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0x1f7a3e, side: THREE.DoubleSide })); st2.position.y = 13.5; og.add(st2);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(73, 73, 17, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0xd9d3c4, side: THREE.DoubleSide })); outer.position.y = 8.5; og.add(outer);
  for (const [x, z] of [[-80, -55], [80, -55], [-80, 55], [80, 55]]) {
    g.add(mesh(CYL(0.8, 1.2, 42, 8), wall, x, 21, z));
    g.add(mesh(new THREE.BoxGeometry(8, 4, 1), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), x, 43, z));
  }
};
LB.wilson = (g) => {
  // Wilson Airport: the control tower, curved roof hangars and small planes for the safari flights
  const white = lam(0xf2f0ea), glass = lam(0x2e4a5e, { emissive: 0x0e1c26 }), grey = lam(0xa9adb2), tar = lam(0x55565a);
  g.add(mesh(new THREE.BoxGeometry(200, 0.3, 40), tar, 0, 0.15, -30));
  g.add(mesh(CYL(2.6, 3.2, 22, 10), white, -70, 11, 20));
  g.add(mesh(CYL(5.2, 4.2, 4.5, 8), glass, -70, 24, 20));
  g.add(mesh(CYL(5.8, 5.8, 1, 8), white, -70, 26.8, 20));
  for (const x of [-25, 15, 55]) {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 30, 20, 1, false, 0, Math.PI), grey); h.rotation.z = Math.PI / 2; h.rotation.y = Math.PI / 2; h.position.set(x, 0, 20); g.add(h);
  }
  for (const [x, c] of [[-40, 0xf2f0ea], [0, 0xd9302c], [40, 0x1f5fa8], [75, 0xf2f0ea]]) {
    const p = new THREE.Group(), m = lam(c);
    const body = mesh(CYL(0.7, 0.5, 9, 8), m, 0, 2, 0); body.rotation.x = Math.PI / 2; p.add(body);
    p.add(mesh(new THREE.BoxGeometry(12, 0.2, 1.6), white, 0, 2.8, -0.5));
    p.add(mesh(new THREE.BoxGeometry(4, 0.15, 1), white, 0, 2.3, 4));
    p.add(mesh(new THREE.BoxGeometry(0.15, 2, 1.2), m, 0, 3.2, 4));
    p.position.set(x, 0, -30); p.rotation.y = 0.4; g.add(p);
  }
};
LB.nationalPark = (g) => {
  // Nairobi National Park: open grass, flat topped acacias and giraffes, with the city right behind the fence
  g.add(mesh(CYL(160, 170, 0.6, 30), lam(0xb9a65c), 0, 0.3, -40));
  for (let k = 0; k < 40; k++) g.add(mesh(new THREE.BoxGeometry(0.15, 1.3, 0.15), lam(0x6b5a44), -150 + k * 7.5, 0.65, 60));
  g.add(mesh(new THREE.BoxGeometry(300, 0.06, 0.06), lam(0x9a9aa0), 0, 1.1, 60));
  for (const [x, z, h] of [[-80, -10, 7], [-30, -70, 8], [40, -20, 6], [90, -80, 9], [-110, -90, 7], [10, -120, 8], [120, 10, 6]]) acaciaTree(g, x, z, h);
  for (const [x, z, a, k] of [[-20, 10, 0.6, 1.1], [0, 4, 2.4, 1], [25, 18, 1.2, 0.8], [-55, -30, 3.6, 1]]) giraffe(g, x, z, a, k);
};
LB.bomas = (g) => {
  // Bomas of Kenya: round homesteads with mud walls and tall thatched roofs, inside a fence of poles
  const mud = lam(0xa5734a), thatch = lam(0xb8954f), pole = lam(0x6b5236);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, r = i % 2 ? 24 : 40, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.7, w = 4 + (i % 3);
    g.add(mesh(CYL(w, w, 3.2, 14), mud, x, 1.6, z));
    g.add(mesh(new THREE.ConeGeometry(w * 1.25, w * 1.4, 14), thatch, x, 3.2 + w * 0.7, z));
  }
  g.add(mesh(CYL(18, 18, 9, 24), lam(0xd8cbb4), 0, 4.5, -10));
  g.add(mesh(new THREE.ConeGeometry(22, 14, 24), thatch, 0, 16, -10));
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2; g.add(mesh(CYL(0.15, 0.18, 2.4, 5), pole, Math.cos(a) * 55, 1.2, Math.sin(a) * 40)); }
};
LB.britam = (g) => {
  // Britam Tower in Upper Hill: a tall glass prism whose face slopes to a point, beside an older tower with a pyramid top
  const gm = windowMaterial(C.look.windows, true); gm.color.set(0x7fa9c8);
  const sh = new THREE.Shape(); sh.moveTo(-20, 0); sh.lineTo(20, 0); sh.lineTo(20, 120); sh.lineTo(-14, 200); sh.lineTo(-20, 200); sh.lineTo(-20, 0);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 34, bevelEnabled: false }); eg.translate(0, 0, -17);
  const t = new THREE.Mesh(eg, gm); t.rotation.y = 0.6; g.add(t);
  g.add(mesh(CYL(0.5, 1, 18, 6), lam(0xd0d4d8), -15, 209, 0));
  const m2 = windowMaterial(C.look.windows, true); m2.color.set(0xa7b8c2);
  g.add(mesh(new THREE.BoxGeometry(28, 120, 28), m2, 60, 60, 30));
  const top = mesh(new THREE.ConeGeometry(21, 26, 4), lam(0x8fa6b4), 60, 133, 30); top.rotation.y = Math.PI / 4; g.add(top);
  g.add(mesh(new THREE.BoxGeometry(90, 10, 60), lam(0xd8d2c4), 20, 5, 10));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.gtc = (g) => {
  // Westlands: the tall towers of the Global Trade Centre with their slanted glass crowns
  const cols = [0x5f8fb0, 0x8fb3c9, 0x6d8ba3, 0x4f7f8f];
  [[0, 0, 30, 184], [48, -20, 26, 120], [-44, 16, 24, 110], [8, 50, 22, 95]].forEach(([x, z, w, h], i) => {
    const m = windowMaterial(C.look.windows, true); m.color.set(cols[i]);
    g.add(mesh(new THREE.BoxGeometry(w, h, w), m, x, h / 2, z));
    const cap = mesh(new THREE.CylinderGeometry(0.1, w * 0.72, 24, 4), m, x, h + 12, z); cap.rotation.y = Math.PI / 4; cap.scale.set(1, 1, 0.35); g.add(cap);
  });
  g.add(mesh(new THREE.BoxGeometry(110, 14, 80), lam(0xd8d2c4), 0, 7, 10));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.nairobiMuseum = (g) => {
  // Nairobi National Museum on Museum Hill: a long stone hall with a wide white entrance roof, and an elephant outside
  const stone = lam(0xc9b79a), white = lam(0xf2f0ea), grey = lam(0x8a8580);
  g.add(mesh(new THREE.BoxGeometry(110, 12, 40), windowMaterial(C.look.windows), 0, 6, -10));
  g.add(mesh(new THREE.BoxGeometry(46, 1.2, 22), white, 0, 13, 18));
  for (const x of [-20, -7, 7, 20]) g.add(mesh(CYL(0.6, 0.6, 12, 8), white, x, 6.5, 27));
  g.add(mesh(new THREE.BoxGeometry(120, 0.8, 70), stone, 0, 0.4, 0));
  // the elephant
  const e = new THREE.Group();
  e.add(mesh(new THREE.SphereGeometry(2.6, 14, 10), grey, 0, 4.2, 0)); e.children[0].scale.set(1, 0.9, 1.5);
  for (const [x, z] of [[-1.2, -2], [1.2, -2], [-1.2, 2], [1.2, 2]]) e.add(mesh(CYL(0.6, 0.65, 3, 8), grey, x, 1.5, z));
  e.add(mesh(new THREE.SphereGeometry(1.6, 12, 9), grey, 0, 5.5, -4));
  for (const s of [-1, 1]) { const ear = mesh(new THREE.BoxGeometry(0.2, 2.6, 2.2), grey, s * 1.6, 5.6, -3.6); ear.rotation.y = s * 0.4; e.add(ear); }
  const trunk = mesh(CYL(0.3, 0.55, 3.6, 8), grey, 0, 3.6, -5.3); trunk.rotation.x = 0.2; e.add(trunk);
  for (const s of [-1, 1]) { const tusk = mesh(CYL(0.08, 0.16, 1.8, 6), white, s * 0.6, 4.2, -5.2); tusk.rotation.x = 1.1; e.add(tusk); }
  e.position.set(-35, 0.8, 26); e.rotation.y = 0.8; g.add(e);
};

// ---------- Paris, Madrid, Milan, Los Angeles and New York ----------
// a wall with arched or square openings cut up from the ground, extruded to depth d: triumphal arches and city gates
function wArchGeo(w, h, d, holes) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0);
  for (const a of holes.slice().sort((p, q) => p.x - q.x)) {
    const r = a.w / 2;
    sh.lineTo(a.x - r, 0);
    if (a.round) { sh.lineTo(a.x - r, a.h - r); sh.absarc(a.x, a.h - r, r, Math.PI, 0, true); } else { sh.lineTo(a.x - r, a.h); sh.lineTo(a.x + r, a.h); }
    sh.lineTo(a.x + r, 0);
  }
  sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.lineTo(-w / 2, 0);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 16 }); eg.translate(0, 0, -d / 2);
  return eg;
}
// a triangle w wide and h tall, extruded d deep along z: pediments over columns, and pitched roofs when d is long
function wPrism(w, h, d) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.lineTo(-w / 2, 0);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); eg.translate(0, 0, -d / 2); return eg;
}
// see-through iron lattice for the Eiffel Tower and the Vessel: thick edges and crossed bars on a clear ground
let wLatTex = null;
function wLatticeMat(color, rx, ry) {
  if (!wLatTex) wLatTex = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#ffffff';
    c.lineWidth = 14; c.strokeRect(0, 0, w, h);
    c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  }, true);
  const t = wLatTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry);
  return new THREE.MeshLambertMaterial({ color, map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
}
// a flat sign with text, facing the road
function wSign(text, w, h, bg, ink, font) {
  const t = canvasTex(1024, Math.round(1024 * h / w), (c, cw, ch) => {
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); } else c.clearRect(0, 0, cw, ch);
    c.fillStyle = ink; c.textAlign = 'center'; let z = Math.round(ch * 0.72); c.font = font ? font.replace('#', z) : `800 ${z}px ${FONT_BODY}`;
    while (z > 10 && c.measureText(text).width > cw * 0.92) { z -= 4; c.font = font ? font.replace('#', z) : `800 ${z}px ${FONT_BODY}`; }
    c.fillText(text, cw / 2, ch / 2 + z * 0.36);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !bg, side: THREE.DoubleSide, fog: false }));
}
function wPalm(g, x, z, h) {
  const trunk = lam(0x8a6a48), frond = lam(0x4f7a3a);
  g.add(mesh(CYL(0.25, 0.4, h, 6), trunk, x, h / 2, z));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const f = mesh(new THREE.BoxGeometry(0.5, 0.15, 4.2), frond, x + Math.sin(a) * 1.8, h - 0.4, z + Math.cos(a) * 1.8); f.rotation.y = a; f.rotateX(0.45); g.add(f); }
}
function wTree(g, x, z, h, c) {
  g.add(mesh(CYL(0.25, 0.4, h * 0.5, 6), lam(0x5a4632), x, h * 0.25, z));
  g.add(mesh(new THREE.SphereGeometry(h * 0.32, 9, 7), lam(c || 0x5f8a3a), x, h * 0.68, z));
}
// a glass tower with the window shader, colour c
function wGlass(c, curtain) { const m = windowMaterial(C.look.windows, curtain !== false); m.color.set(c); m.fog = false; return m; }
function wStoneWin(c) { const m = windowMaterial(C.look.windows); m.color.set(c); return m; }
const wNoFog = (g) => g.traverse((o) => { if (o.material) o.material.fog = false; });

// ---------- Paris ----------
LB.louvre = (g) => {
  // the Louvre: three long palace wings round the Cour Napoléon, the glass pyramid and its fountains in the middle
  const stone = wStoneWin(0xeee4cc), roof = lam(0x5d6670), glass = lam(0xa8c8d8, { emissive: 0x1a2a34, transparent: true, opacity: 0.75 }), water = lam(0x3f7fa0, { emissive: 0x0d2030 });
  for (const [x, z, w, d] of [[0, -70, 180, 22], [-80, -10, 22, 120], [80, -10, 22, 120]]) {
    g.add(mesh(new THREE.BoxGeometry(w, 24, d), stone, x, 12, z));
    const r = mesh(CYL(0.5, 0.72, 1, 4), roof, x, 28, z); r.rotation.y = Math.PI / 4; r.scale.set(w * 0.98, 8, d * 0.98); g.add(r);
  }
  g.add(mesh(new THREE.BoxGeometry(150, 0.4, 110), lam(0xd8d0bc), 0, 0.2, -10));
  const p = mesh(new THREE.ConeGeometry(24.7, 21.6, 4), glass, 0, 10.8, -10); p.rotation.y = Math.PI / 4; g.add(p);
  for (const [x, z] of [[-30, -10], [30, -10], [0, 22]]) { const s = mesh(new THREE.ConeGeometry(5, 4.4, 4), glass, x, 2.2, z); s.rotation.y = Math.PI / 4; g.add(s); }
  for (const [x, z] of [[-24, 14], [24, 14], [-34, -34], [34, -34]]) g.add(mesh(new THREE.BoxGeometry(16, 0.6, 16), water, x, 0.5, z));
};
LB.arcTriomphe = (g) => {
  // the Arc de Triomphe: the great stone arch with a smaller arch through each side, standing in the round Étoile
  const stone = lam(0xe8dcc0), dark = lam(0xc8b896);
  g.add(mesh(CYL(70, 70, 0.3, 40), lam(0xb8b0a0), 0, 0.15, 0));
  g.add(mesh(CYL(32, 32, 0.6, 32), lam(0xd8d0bc), 0, 0.3, 0));
  g.add(mesh(wArchGeo(45, 50, 22, [{ x: 0, w: 14.6, h: 29, round: true }]), stone, 0, 0, 0));
  // the smaller arch through each side, drawn as a dark opening
  const sideArch = new THREE.Shape(); sideArch.moveTo(-4.2, 0); sideArch.lineTo(-4.2, 14.5); sideArch.absarc(0, 14.5, 4.2, Math.PI, 0, true); sideArch.lineTo(4.2, 0); sideArch.lineTo(-4.2, 0);
  for (const s of [-1, 1]) { const o = mesh(new THREE.ShapeGeometry(sideArch), lam(0x4a4238, { side: THREE.DoubleSide }), s * 22.55, 0, 0); o.rotation.y = s * Math.PI / 2; g.add(o); }
  g.add(mesh(new THREE.BoxGeometry(46.5, 2, 23.5), dark, 0, 38, 0));
  g.add(mesh(new THREE.BoxGeometry(46, 1.2, 23), dark, 0, 50.2, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(12, 9, 0.6), lam(0xd8c8a8), s * 14.5, 16, 11.2));
  const flag = mesh(new THREE.BoxGeometry(4, 6, 0.1), lam(0x002654), 0, 21, 0); g.add(flag);
};
LB.grandeArche = (g) => {
  // La Défense: the Grande Arche, a hollow white cube, with glass towers round it
  const white = lam(0xf2f2ee), glassM = wGlass(0x9ab8cf);
  const sh = new THREE.Shape(); sh.moveTo(-55, 0); sh.lineTo(55, 0); sh.lineTo(55, 110); sh.lineTo(-55, 110); sh.lineTo(-55, 0);
  const hole = new THREE.Path(); hole.moveTo(-35, 12); hole.lineTo(35, 12); hole.lineTo(35, 92); hole.lineTo(-35, 92); hole.lineTo(-35, 12); sh.holes.push(hole);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 110, bevelEnabled: false }); eg.translate(0, 0, -55);
  const a = new THREE.Mesh(eg, white); a.position.set(0, 0, -40); a.rotation.y = 0.12; g.add(a);
  g.add(mesh(new THREE.BoxGeometry(110, 12, 60), lam(0xd8d0c4), 0, 6, 50));
  const tent = mesh(new THREE.ConeGeometry(28, 10, 4), lam(0xf8f8f6, { transparent: true, opacity: 0.85 }), 0, 30, -40); g.add(tent);
  for (const [x, z, w, h, c] of [[-120, -60, 34, 230, 0x6f93ad], [130, -30, 30, 180, 0x9ab8cf], [-150, 60, 28, 150, 0xb8c6d0], [150, 80, 32, 210, 0x4f6f84]]) {
    const m = wGlass(c); g.add(mesh(new THREE.BoxGeometry(w, h, w * 0.8), m, x, h / 2, z));
  }
  g.add(mesh(CYL(15, 15, 160, 20), glassM, 90, 80, -120));
  wNoFog(g);
};
LB.eiffel = (g) => {
  // the Eiffel Tower: four latticed legs joined by arches, two platforms, the long tapering top and its mast
  const iron = 0x6e5a45, solid = lam(iron, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(260, 0.4, 260), lam(0x7a9a4a), 0, 0.2, -20));
  const stage = (rb, rt, y0, h, rx, ry) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4, 1, true), wLatticeMat(iron, rx, ry)); m.material.fog = false; m.rotation.y = Math.PI / 4; m.position.y = y0 + h / 2; g.add(m); };
  // the four legs: each a latticed post leaning in
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(7, 12, 62, 4, 1, true), wLatticeMat(iron, 2, 6)); leg.material.fog = false;
    leg.position.set(sx * 38, 29, sz * 38); leg.rotation.y = Math.PI / 4; leg.rotation.z = sx * 0.4; leg.rotation.x = -sz * 0.4; g.add(leg);
  }
  // the arches between the legs under the first floor
  for (let k = 0; k < 4; k++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(34, 1.2, 6, 24, Math.PI), solid); a.rotation.y = k * Math.PI / 2;
    const ox = Math.sin(k * Math.PI / 2) * 46, oz = Math.cos(k * Math.PI / 2) * 46; a.position.set(ox, 22, oz); g.add(a);
  }
  g.add(mesh(new THREE.BoxGeometry(72, 6, 72), wLatticeMat(iron, 6, 1), 0, 58, 0));
  g.add(mesh(new THREE.BoxGeometry(74, 1, 74), solid, 0, 61.5, 0));
  stage(28, 17, 61, 55, 3, 5);
  g.add(mesh(new THREE.BoxGeometry(40, 4, 40), wLatticeMat(iron, 4, 1), 0, 117, 0));
  g.add(mesh(new THREE.BoxGeometry(42, 0.8, 42), solid, 0, 119.4, 0));
  stage(16, 4, 119, 156, 2, 16);
  g.add(mesh(new THREE.BoxGeometry(10, 6, 10), solid, 0, 278, 0));
  g.add(mesh(CYL(2.6, 3.4, 8, 8), solid, 0, 285, 0));
  g.add(mesh(CYL(0.5, 1, 40, 6), solid, 0, 309, 0));
  g.add(mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff2c0, fog: false }), 0, 330, 0));
};
LB.invalides = (g) => {
  // Les Invalides: the long stone front and the gilded dome on its tall drum
  const stone = wStoneWin(0xeae0c8), lead = lam(0x55606a, { fog: false }), gold = lam(0xd4a63a, { emissive: 0x3a2a08, fog: false });
  g.add(mesh(new THREE.BoxGeometry(200, 20, 28), stone, 0, 10, 0));
  const r = mesh(CYL(0.5, 0.72, 1, 4), lam(0x5d6670), 0, 22.5, 0); r.rotation.y = Math.PI / 4; r.scale.set(196, 5, 27); g.add(r);
  g.add(mesh(new THREE.BoxGeometry(60, 30, 50), stone, 0, 15, -50));
  g.add(mesh(CYL(16, 16, 22, 24), lam(0xeae0c8, { fog: false }), 0, 41, -50));
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.add(mesh(new THREE.BoxGeometry(1.4, 22, 1.4), lam(0xd8ccb0, { fog: false }), Math.sin(a) * 16.6, 41, -50 + Math.cos(a) * 16.6)); }
  const dome = mesh(new THREE.SphereGeometry(16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lead, 0, 52, -50); dome.scale.y = 1.35; g.add(dome);
  for (let k = 0; k < 12; k++) { const rib = mesh(new THREE.TorusGeometry(16.1, 0.35, 4, 12, Math.PI / 2), gold, 0, 52, -50); rib.rotation.y = k / 12 * Math.PI * 2; rib.rotation.z = Math.PI / 2; rib.scale.y = 1.35; g.add(rib); }
  g.add(mesh(CYL(2.5, 3, 8, 10), gold, 0, 77, -50));
  g.add(mesh(new THREE.ConeGeometry(1.6, 14, 8), gold, 0, 88, -50));
  g.add(mesh(new THREE.BoxGeometry(160, 0.4, 60), lam(0x7a9a4a), 0, 0.2, 50));
};
LB.montparnasse = (g) => {
  // Tour Montparnasse: one dark tower, 210 m, shaped like a stretched oval
  const m = wGlass(0x3e464e, false);
  const t = mesh(CYL(30, 30, 210, 24), m, 0, 105, 0); t.scale.z = 0.5; g.add(t);
  const top = mesh(CYL(29, 29, 4, 24), lam(0x2a3036, { fog: false }), 0, 212, 0); top.scale.z = 0.5; g.add(top);
  g.add(mesh(new THREE.BoxGeometry(140, 16, 70), wStoneWin(0xcfc6b4), 0, 8, 30));
  wNoFog(g);
};
LB.notreDame = (g) => {
  // Notre-Dame on its island: the two square towers, the rose window, the long nave with its buttresses and the new spire
  const stone = lam(0xe2d6bc), dark = lam(0xb8aa8c), lead = lam(0x5d6670), water = lam(0x4a7a8a, { emissive: 0x0a1a20 });
  g.add(mesh(new THREE.BoxGeometry(300, 0.6, 40), water, 0, -0.2, 40));
  g.add(mesh(new THREE.BoxGeometry(300, 1.2, 150), lam(0xcfc6b4), 0, 0.6, -40));
  g.add(mesh(new THREE.BoxGeometry(48, 44, 14), stone, 0, 22, 0));
  for (const s of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(15, 25, 15), stone, s * 16.5, 56.5, -0.5)); g.add(mesh(new THREE.BoxGeometry(16, 1.4, 16), dark, s * 16.5, 69.6, -0.5)); }
  g.add(mesh(new THREE.CircleGeometry(5.5, 24), lam(0x4a3a6a, { emissive: 0x1a1030 }), 0, 30, 7.1));
  for (const x of [-12, 0, 12]) { const d = mesh(new THREE.PlaneGeometry(7, 12), lam(0x5a4a38), x, 6.5, 7.1); g.add(d); }
  g.add(mesh(new THREE.BoxGeometry(48, 2, 14.4), dark, 0, 16, 0.2));
  g.add(mesh(new THREE.BoxGeometry(14, 33, 110), stone, 0, 16.5, -62));
  g.add(mesh(wPrism(16, 12, 110), lead, 0, 33, -62));
  g.add(mesh(new THREE.BoxGeometry(40, 30, 12), stone, 0, 15, -58));
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(1.4, 1.4, 14), dark, s * 13, 24, -20 - k * 15); b.rotation.y = s * Math.PI / 2; b.rotateX(-0.6); g.add(b); g.add(mesh(new THREE.BoxGeometry(2.4, 18, 3), stone, s * 19, 9, -20 - k * 15)); }
  g.add(mesh(new THREE.ConeGeometry(2.6, 40, 8), lead, 0, 54, -58));
  g.add(mesh(new THREE.BoxGeometry(160, 0.4, 30), lam(0x7a9a4a), 0, 1.3, -125));
};
LB.bastille = (g) => {
  // Place de la Bastille: the green bronze July Column with the gilded Spirit of Freedom on top, and the glass opera house
  const bronze = lam(0x4f7a64, { fog: false }), gold = lam(0xe5b83b, { emissive: 0x4a3008, fog: false });
  g.add(mesh(CYL(36, 36, 0.4, 32), lam(0xc4bca8), 0, 0.2, 0));
  g.add(mesh(new THREE.BoxGeometry(12, 7, 12), lam(0xd8d0bc), 0, 3.5, 0));
  g.add(mesh(CYL(3.2, 3.6, 2, 16), bronze, 0, 8, 0));
  g.add(mesh(CYL(2.2, 2.4, 40, 16), bronze, 0, 29, 0));
  for (let k = 0; k < 3; k++) g.add(mesh(CYL(2.5, 2.5, 0.6, 16), gold, 0, 16 + k * 11, 0));
  g.add(mesh(CYL(3.4, 2.6, 2, 16), bronze, 0, 50, 0));
  g.add(mesh(new THREE.SphereGeometry(1.2, 10, 8), gold, 0, 52.5, 0));
  g.add(mesh(CYL(0.5, 0.7, 3.6, 8), gold, 0, 55, 0));
  for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(2.6, 0.2, 0.8), gold, s * 1.2, 56, 0); w.rotation.z = s * 0.5; g.add(w); }
  g.add(mesh(new THREE.BoxGeometry(110, 34, 60), wGlass(0x9ab0c0), 30, 17, -90));
  g.add(mesh(CYL(22, 22, 40, 24, 1, false, 0, Math.PI), wGlass(0xb8c6d0), -20, 20, -75));
};
LB.sacreCoeur = (g) => {
  // the Sacré-Cœur: white domes on top of the Montmartre hill, with the bell tower behind
  const white = lam(0xf6f3ea, { fog: false }), hill = lam(0x6f8f45);
  const h = mesh(CYL(55, 130, 34, 24), hill, 0, 17, -70); g.add(h);
  for (let k = 0; k < 12; k++) g.add(mesh(new THREE.BoxGeometry(16, 0.6, 3), lam(0xd8d0bc), 0, k * 2.6 + 0.6, 40 - k * 6.2));
  const y0 = 34;
  g.add(mesh(new THREE.BoxGeometry(50, 26, 70), white, 0, y0 + 13, -70));
  g.add(mesh(new THREE.BoxGeometry(40, 18, 8), white, 0, y0 + 9, -31));
  for (const x of [-12, 0, 12]) g.add(mesh(CYL(3.6, 3.6, 0.1, 12, 1, false, 0, Math.PI), lam(0x8a7a5a), x, y0 + 6, -26.9));
  g.add(mesh(CYL(10, 10, 16, 24), white, 0, y0 + 34, -66));
  const d = mesh(new THREE.SphereGeometry(10.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, y0 + 42, -66); d.scale.y = 1.7; g.add(d);
  g.add(mesh(CYL(1.6, 2.2, 6, 10), white, 0, y0 + 62, -66));
  g.add(mesh(new THREE.ConeGeometry(1.4, 4, 10), white, 0, y0 + 67, -66));
  for (const [x, z] of [[-18, -36], [18, -36], [-18, -96], [18, -96]]) {
    g.add(mesh(CYL(4, 4, 8, 14), white, x, y0 + 30, z));
    const s = mesh(new THREE.SphereGeometry(4.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, x, y0 + 34, z); s.scale.y = 1.6; g.add(s);
  }
  g.add(mesh(new THREE.BoxGeometry(12, 54, 12), white, 0, y0 + 27, -112));
  const bd = mesh(new THREE.SphereGeometry(6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, y0 + 54, -112); bd.scale.y = 1.6; g.add(bd);
  for (const [x, z] of [[-60, -20], [60, -30], [-40, 10], [45, 5]]) wTree(g, x, z, 12, 0x5f8a3a);
};
LB.opera = (g) => {
  // the Palais Garnier: the rich stone front with its arches and columns, gilded statues, and the green copper dome
  const stone = lam(0xe6d6b2), dark = lam(0xc8b48a), copper = lam(0x6fa38a), gold = lam(0xe5b83b, { emissive: 0x3a2808 });
  g.add(mesh(new THREE.BoxGeometry(74, 34, 60), stone, 0, 17, -30));
  for (let k = -3; k <= 3; k++) { g.add(mesh(new THREE.BoxGeometry(6, 9, 0.6), lam(0x4a3a2c), k * 9.6, 4.5, 0.2)); g.add(mesh(CYL(0.9, 0.9, 12, 10), dark, k * 9.6 + 4.8, 18, 1)); }
  g.add(mesh(new THREE.BoxGeometry(76, 2, 4), dark, 0, 26, 0));
  g.add(mesh(new THREE.BoxGeometry(70, 6, 2), lam(0xd8c8a0), 0, 30, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(5, 6, 4), gold, s * 33, 37, -2));
  const dome = mesh(new THREE.SphereGeometry(16, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), copper, 0, 34, -30); dome.scale.y = 0.55; g.add(dome);
  g.add(mesh(new THREE.ConeGeometry(2, 5, 10), gold, 0, 45, -30));
  const stage = mesh(new THREE.CylinderGeometry(0.01, 26, 22, 4), copper, 0, 45, -60); stage.rotation.y = Math.PI / 4; stage.scale.z = 0.6; g.add(stage);
  g.add(mesh(new THREE.BoxGeometry(3, 6, 3), gold, 0, 57, -60));
  g.add(mesh(new THREE.BoxGeometry(80, 0.4, 30), lam(0xc4bca8), 0, 0.2, 14));
};

// ---------- Madrid ----------
LB.palacioReal = (g) => {
  // the Royal Palace: a huge square of white stone with rows of columns, and the Almudena Cathedral beside it
  const stone = wStoneWin(0xf2ede0), dark = lam(0xd8ccb4), grey = lam(0x7a8088, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(140, 8, 140), lam(0xc8bca4), 0, 4, -60));
  g.add(mesh(new THREE.BoxGeometry(130, 30, 130), stone, 0, 23, -60));
  for (let k = 0; k < 22; k++) g.add(mesh(CYL(0.9, 0.9, 20, 8), dark, -60 + k * 5.7, 24, 5.2));
  g.add(mesh(new THREE.BoxGeometry(134, 3, 134), dark, 0, 39.5, -60));
  for (let k = 0; k < 16; k++) g.add(mesh(new THREE.BoxGeometry(1.4, 3.2, 1.4), dark, -64 + k * 8.5, 42.5, 5.5));
  g.add(mesh(new THREE.BoxGeometry(140, 0.4, 40), lam(0xd8d0bc), 0, 0.2, 25));
  g.add(mesh(new THREE.BoxGeometry(40, 28, 80), lam(0xece6d8, { fog: false }), 110, 14, -40));
  g.add(mesh(CYL(10, 10, 14, 20), lam(0xece6d8, { fog: false }), 110, 35, -40));
  const d = mesh(new THREE.SphereGeometry(10.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), grey, 110, 42, -40); d.scale.y = 1.4; g.add(d);
  g.add(mesh(new THREE.ConeGeometry(1.2, 8, 8), grey, 110, 61, -40));
};
LB.puertaSol = (g) => {
  // Puerta del Sol: the red brick Casa de Correos with its clock tower, the bear and the strawberry tree, and the Tío Pepe sign
  const brick = wStoneWin(0xb5654a), stone = lam(0xefe6d2);
  g.add(mesh(new THREE.BoxGeometry(110, 0.4, 70), lam(0xd8d0bc), 0, 0.2, 0));
  g.add(mesh(new THREE.BoxGeometry(60, 18, 30), brick, 0, 9, -40));
  g.add(mesh(new THREE.BoxGeometry(62, 1.2, 32), stone, 0, 18.4, -40));
  g.add(mesh(new THREE.BoxGeometry(8, 10, 8), stone, 0, 24, -32));
  g.add(mesh(new THREE.CircleGeometry(2.4, 20), lam(0xffffff, { emissive: 0x303030 }), 0, 25, -27.9));
  g.add(mesh(CYL(0.6, 0.6, 5, 6), lam(0x2a2a2a), 0, 31, -32));
  g.add(mesh(new THREE.SphereGeometry(0.9, 10, 8), lam(0xd0d0d0), 0, 34, -32));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(40, 18, 26), wStoneWin(0xefe0c0), s * 60, 9, -40));
  const sign = wSign('Tío Pepe', 22, 6, null, '#e8302a', 'italic 800 #px Georgia, serif'); sign.position.set(-60, 23, -30); g.add(sign);
  g.add(mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), lam(0x5a4a38), 18, 1.6, 10));
  g.add(mesh(new THREE.BoxGeometry(3, 1, 3), lam(0xc8bca4), 18, 0.5, 10));
  g.add(mesh(new THREE.SphereGeometry(1.6, 8, 6), lam(0x3f6a3a), 17.6, 4.4, 9.6));
  for (const [x, z] of [[-30, 20], [30, 22]]) g.add(mesh(CYL(3, 3, 0.8, 16), lam(0x3f7fa0), x, 0.6, z));
};
LB.cibeles = (g) => {
  // Plaza de Cibeles: the white palace with its tall towers, and the fountain of the goddess on her lion chariot
  const white = lam(0xf4f1e8, { fog: false });
  g.add(mesh(CYL(30, 30, 0.6, 32), lam(0xd8d0bc), 0, 0.3, 0));
  g.add(mesh(CYL(10, 10, 1.6, 24), lam(0x3f7fa0, { emissive: 0x0d2030 }), 0, 0.8, 0));
  g.add(mesh(new THREE.BoxGeometry(3, 3, 5), lam(0xd8d0c0), 0, 3, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(1.2, 2, 2.6), lam(0x8a7a5a), s * 0.8, 2.6, 3.4));
  g.add(mesh(CYL(0.8, 1, 3.2, 8), lam(0xd8d0c0), 0, 6, -0.8));
  g.add(mesh(new THREE.BoxGeometry(110, 34, 50), wStoneWin(0xf4f1e8), 0, 17, -80));
  g.add(mesh(new THREE.BoxGeometry(16, 70, 16), white, 0, 35, -60));
  g.add(mesh(new THREE.ConeGeometry(11.5, 10, 4), lam(0x5d6670), 0, 75, -60));
  for (const s of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(12, 46, 12), white, s * 50, 23, -60)); const c = mesh(new THREE.ConeGeometry(8.5, 12, 4), lam(0x5d6670), s * 50, 52, -60); c.rotation.y = Math.PI / 4; g.add(c); }
  wNoFog(g);
};
LB.puertaAlcala = (g) => {
  // the Puerta de Alcalá: a granite gate with three arches and two square doors, in the middle of the roundabout
  const stone = lam(0xe6dcc6), dark = lam(0xc8bca0);
  g.add(mesh(CYL(34, 34, 0.5, 32), lam(0x6f8f45), 0, 0.25, 0));
  g.add(mesh(wArchGeo(41, 19.5, 7, [{ x: -15, w: 4.5, h: 9 }, { x: -7, w: 5.6, h: 13, round: true }, { x: 0, w: 5.6, h: 13, round: true }, { x: 7, w: 5.6, h: 13, round: true }, { x: 15, w: 4.5, h: 9 }]), stone, 0, 0, 0));
  for (const x of [-10.5, -3.5, 3.5, 10.5]) g.add(mesh(CYL(0.55, 0.55, 12, 10), dark, x, 7.5, 3.8));
  g.add(mesh(new THREE.BoxGeometry(42, 1, 7.6), dark, 0, 15, 0));
  g.add(mesh(new THREE.BoxGeometry(18, 4, 6), stone, 0, 21.5, 0));
  g.add(mesh(wPrism(19, 4, 6.4), stone, 0, 23.5, 0));
  for (const x of [-18, 18]) g.add(mesh(new THREE.BoxGeometry(2.4, 3, 2.4), dark, x, 21, 0));
  for (const [x, z] of [[-26, 14], [26, 14], [-24, -16], [24, -16]]) g.add(mesh(new THREE.BoxGeometry(5, 0.6, 5), lam(0xc8302a), x, 0.6, z));
};
LB.retiro = (g) => {
  // El Retiro: the big pond with rowing boats, the colonnade of the Alfonso XII monument, and old trees all round
  const stone = lam(0xe8dcc0), water = lam(0x3f7fa0, { emissive: 0x0d2030 });
  g.add(mesh(new THREE.BoxGeometry(240, 0.4, 200), lam(0x6f8f45), 0, 0.2, -60));
  g.add(mesh(new THREE.BoxGeometry(160, 0.6, 70), water, 0, 0.4, -70));
  const col = new THREE.Group(); col.position.set(0, 0, -120); g.add(col);
  for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12); col.add(mesh(CYL(0.8, 0.8, 12, 8), stone, Math.cos(a) * 30, 7, -Math.sin(a) * 12)); }
  const top = new THREE.Mesh(new THREE.TorusGeometry(30, 1.2, 4, 24, Math.PI), stone); top.rotation.x = -Math.PI / 2; top.scale.y = 0.4; top.position.y = 13.5; col.add(top);
  col.add(mesh(new THREE.BoxGeometry(70, 2, 10), stone, 0, 1, 6));
  col.add(mesh(new THREE.BoxGeometry(8, 22, 8), stone, 0, 11, 2));
  col.add(mesh(new THREE.BoxGeometry(3, 4, 6), lam(0x5a4a38), 0, 24, 2));
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.BoxGeometry(1.6, 0.6, 4), lam([0x1f5fa8, 0xc8302a, 0xf2c400][k % 3]), -50 + k * 18, 0.9, -60 + (k % 2) * 14));
  for (let k = 0; k < 18; k++) wTree(g, -110 + (k % 9) * 27, k < 9 ? -10 : -150, 14 + (k % 3) * 2, 0x4f7a32);
};
LB.atocha = (g) => {
  // Atocha station: the old iron and glass hall with its brick end walls, and the round clock
  const brick = wStoneWin(0xb5654a), iron = lam(0x5a6670), glass = lam(0xa8c8d8, { transparent: true, opacity: 0.7 });
  const shed = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 150, 24, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0xa8c8d8, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); shed.rotation.z = Math.PI / 2; shed.position.set(0, 14, -40); g.add(shed);
  for (let k = 0; k <= 10; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(24.2, 0.4, 4, 16, Math.PI), iron); r.rotation.y = Math.PI / 2; r.position.set(-75 + k * 15, 14, -40); g.add(r); }
  for (const s of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(150, 14, 3), brick, 0, 7, -40 + s * 24)); }
  g.add(mesh(new THREE.BoxGeometry(6, 40, 52), brick, -78, 20, -40));
  g.add(mesh(new THREE.BoxGeometry(6, 40, 52), brick, 78, 20, -40));
  const clock = mesh(new THREE.CircleGeometry(4, 20), lam(0xffffff, { emissive: 0x303030 }), 81.1, 28, -40); clock.rotation.y = Math.PI / 2; g.add(clock);
  for (const [x, z] of [[-40, 10], [-20, 12], [0, 10], [20, 12], [40, 10]]) wPalm(g, x, z, 12);
};
LB.cuatroTorres = (g) => {
  // the Cuatro Torres: the framed Torre Cepsa with the big arch at the top, the round Torre PwC, Torre Emperador and Torre de Cristal
  const frame = lam(0xd8dde2, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(26, 210, 40), wGlass(0x7d98ad), -60, 105, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(6, 248, 44), frame, -60 + s * 16, 124, 0));
  g.add(mesh(new THREE.BoxGeometry(38, 30, 44), frame, -60, 233, 0));
  g.add(mesh(new THREE.BoxGeometry(26, 16, 2), wGlass(0x9ab8cf), -60, 222, 22.2));
  const pwc = mesh(CYL(20, 22, 220, 24), wGlass(0x9ab8cf), -10, 110, -20); g.add(pwc);
  g.add(mesh(CYL(18, 20, 16, 24, 1, true), wLatticeMat(0xc8ccd0, 12, 2), -10, 228, -20));
  g.add(mesh(new THREE.BoxGeometry(34, 224, 34), wGlass(0x5f7f99), 40, 112, 10));
  g.add(mesh(new THREE.BoxGeometry(34, 10, 34), frame, 40, 229, 10));
  const cris = mesh(new THREE.BoxGeometry(36, 249, 36), wGlass(0xb8c6d0), 90, 124.5, -15); cris.rotation.y = 0.3; g.add(cris);
  const garden = mesh(new THREE.BoxGeometry(30, 14, 30), lam(0x6f8f45, { transparent: true, opacity: 0.85, fog: false }), 90, 242, -15); garden.rotation.y = 0.3; g.add(garden);
  g.add(mesh(new THREE.BoxGeometry(220, 12, 70), wStoneWin(0xd8d0c0), 15, 6, 40));
  wNoFog(g);
};
LB.puertaEuropa = (g) => {
  // Plaza de Castilla: the two KIO towers leaning toward each other over the Castellana, and Calatrava's gold obelisk between them
  const m = wGlass(0x5f7f99);
  for (const s of [-1, 1]) {
    const t = new THREE.Group(); t.position.set(s * 40, 0, -20); t.rotation.z = s * 0.26; g.add(t);
    t.add(mesh(new THREE.BoxGeometry(34, 114, 34), m, 0, 57, 0));
    t.add(mesh(new THREE.BoxGeometry(36, 3, 36), lam(0xd04040, { fog: false }), 0, 112, 0));
    t.add(mesh(new THREE.BoxGeometry(4, 114, 36), lam(0xd8dde2, { fog: false }), s * 15, 57, 0));
  }
  const ob = new THREE.Group(); ob.position.set(0, 0, 10); g.add(ob);
  for (let k = 0; k < 20; k++) { const seg = mesh(new THREE.BoxGeometry(3.2 - k * 0.12, 4.6, 0.6), lam(0xe5b83b, { emissive: 0x3a2808, fog: false }), 0, 2.3 + k * 4.6, 0); seg.rotation.y = k * 0.22; ob.add(seg); }
  g.add(mesh(CYL(16, 16, 0.6, 24), lam(0xd8d0bc), 0, 0.3, 10));
  wNoFog(g);
};
LB.bernabeu = (g) => {
  // the Santiago Bernabéu: the new stadium wrapped in shining steel ribbons, with its four corner towers
  const og = new THREE.Group(); og.scale.set(1.35, 1, 1); og.position.z = -30; g.add(og);
  og.add(mesh(CYL(46, 46, 0.5, 40), lam(0x4f8f3a), 0, 0.4, 0));
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(68, 72, 46, 48, 1, true), lam(0xc8cdd2, { side: THREE.DoubleSide, emissive: 0x1a1e22 })); shell.position.y = 23; og.add(shell);
  for (let k = 0; k < 7; k++) { const band = new THREE.Mesh(new THREE.TorusGeometry(70.5 - k * 0.5, 0.5, 4, 48), lam(0xeef2f6, { emissive: 0x2a2e32 })); band.rotation.x = Math.PI / 2; band.position.y = 4 + k * 6.2; og.add(band); }
  const roof = new THREE.Mesh(new THREE.RingGeometry(42, 70, 48), lam(0xb8bec4, { side: THREE.DoubleSide })); roof.rotation.x = -Math.PI / 2; roof.position.y = 46; og.add(roof);
  const stands = new THREE.Mesh(new THREE.CylinderGeometry(66, 47, 36, 40, 1, true), lam(0xf4f4f4, { side: THREE.DoubleSide })); stands.position.y = 19; og.add(stands);
  for (const [x, z] of [[-88, 46], [88, 46], [-88, -46], [88, -46]]) g.add(mesh(CYL(9, 9, 50, 16), lam(0xd8dde2), x, 25, -30 + z));
  const sign = wSign('ESTADIO SANTIAGO BERNABÉU', 60, 5, null, '#f2f4f8'); sign.position.set(0, 38, 42); g.add(sign);
  wNoFog(g);
};
LB.plazaEspana = (g) => {
  // Plaza de España: the stepped brick Edificio España, the slim white Torre de Madrid, and Don Quixote and Sancho Panza in the gardens
  const brick = wStoneWin(0xd8b890), white = wStoneWin(0xeae6dc);
  g.add(mesh(new THREE.BoxGeometry(70, 80, 40), brick, -50, 40, -60));
  g.add(mesh(new THREE.BoxGeometry(40, 25, 34), brick, -50, 92, -60));
  g.add(mesh(new THREE.BoxGeometry(22, 12, 24), brick, -50, 110, -60));
  g.add(mesh(CYL(1, 1.5, 8, 6), lam(0xd8dde2), -50, 120, -60));
  g.add(mesh(new THREE.BoxGeometry(34, 142, 22), white, 50, 71, -70));
  g.add(mesh(new THREE.BoxGeometry(24, 8, 16), lam(0xd8d4ca), 50, 146, -70));
  g.add(mesh(new THREE.BoxGeometry(120, 0.4, 60), lam(0x6f8f45), 0, 0.2, 10));
  g.add(mesh(new THREE.BoxGeometry(10, 10, 6), lam(0xe8dcc0), 0, 5, 0));
  g.add(mesh(new THREE.BoxGeometry(4, 6, 2), lam(0xe8dcc0), 0, 13, 0));
  g.add(mesh(new THREE.BoxGeometry(8, 0.6, 10), lam(0x3f7fa0), 0, 0.5, 12));
  for (const [s, h] of [[-1, 4.4], [1, 3.4]]) g.add(mesh(new THREE.BoxGeometry(1.4, h, 3), lam(0x4a3a26), s * 2.5, 0.6 + h / 2, 9));
  for (const [x, z] of [[-40, 20], [40, 22], [-55, 0], [55, -5]]) wTree(g, x, z, 12, 0x4f7a32);
};

// ---------- Milan ----------
LB.duomo = (g) => {
  // the Duomo: the white marble cathedral with a forest of spires, and the golden Madonnina on the tallest one
  const marble = lam(0xf4efe4, { fog: false }), shade = lam(0xd8d0c0, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(160, 0.4, 120), lam(0xd8d0bc), 0, 0.2, 10));
  g.add(mesh(new THREE.BoxGeometry(66, 45, 12), marble, 0, 22.5, -20));
  g.add(mesh(wPrism(66, 14, 12), marble, 0, 45, -20));
  for (let k = -4; k <= 4; k++) { g.add(mesh(new THREE.BoxGeometry(2.2, 50, 2.2), shade, k * 7.8, 25, -13.6)); g.add(mesh(new THREE.ConeGeometry(1.4, 10, 6), marble, k * 7.8, 55, -13.6)); }
  for (const x of [-20, -10, 0, 10, 20]) g.add(mesh(new THREE.PlaneGeometry(x ? 4 : 7, x ? 9 : 13), lam(0x5a4a38), x, x ? 4.6 : 6.6, -13.9));
  g.add(mesh(new THREE.BoxGeometry(66, 38, 120), marble, 0, 19, -86));
  g.add(mesh(wPrism(66, 14, 120), lam(0xe8e2d4, { fog: false }), 0, 38, -86));
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) { g.add(mesh(CYL(0.6, 0.9, 14, 6), marble, s * 34, 45, -32 - k * 8.6)); g.add(mesh(new THREE.ConeGeometry(1, 6, 6), marble, s * 34, 55, -32 - k * 8.6)); g.add(mesh(CYL(0.5, 0.7, 10, 6), marble, s * 20, 48, -36 - k * 8.6)); }
  g.add(mesh(CYL(9, 10, 20, 8), marble, 0, 58, -110));
  g.add(mesh(new THREE.ConeGeometry(7, 28, 8), marble, 0, 82, -110));
  g.add(mesh(CYL(0.6, 0.8, 10, 6), marble, 0, 99, -110));
  g.add(mesh(CYL(0.4, 0.9, 4, 8), lam(0xe5b83b, { emissive: 0x6a4a10, fog: false }), 0, 106, -110));
  g.add(mesh(new THREE.SphereGeometry(0.6, 8, 6), lam(0xe5b83b, { emissive: 0x6a4a10, fog: false }), 0, 108.4, -110));
};
LB.scala = (g) => {
  // La Scala: the plain stone opera front with its portico, and the glass dome of the Galleria behind it
  const stone = wStoneWin(0xeadcb8), dark = lam(0xd2c098);
  g.add(mesh(new THREE.BoxGeometry(60, 24, 40), stone, 0, 12, -24));
  g.add(mesh(new THREE.BoxGeometry(26, 9, 8), dark, 0, 4.5, 0));
  for (let k = -2; k <= 2; k++) g.add(mesh(CYL(0.7, 0.7, 9, 8), lam(0xf2ead6), k * 5.4, 13.5, 0));
  g.add(mesh(new THREE.BoxGeometry(28, 3, 8), dark, 0, 19.5, 0));
  g.add(mesh(wPrism(28, 5, 8), stone, 0, 21, 0));
  g.add(mesh(new THREE.BoxGeometry(120, 26, 30), wStoneWin(0xe8d8bc), 0, 13, -90));
  const dome = mesh(new THREE.SphereGeometry(18, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xa8c8d8, { emissive: 0x1a2a34, transparent: true, opacity: 0.8 }), 0, 26, -90); dome.scale.y = 1.2; g.add(dome);
  for (let k = 0; k < 8; k++) { const rib = mesh(new THREE.TorusGeometry(18.1, 0.3, 4, 12, Math.PI / 2), lam(0x5a6670), 0, 26, -90); rib.rotation.y = k / 8 * Math.PI * 2; rib.rotation.z = Math.PI / 2; rib.scale.y = 1.2; g.add(rib); }
  const armMat = lam(0xa8c8d8, { transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const armX = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 110, 12, 1, true, 0, Math.PI), armMat); armX.rotation.z = Math.PI / 2; armX.position.set(0, 26, -90); g.add(armX);
  const armZ = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 70, 12, 1, true, Math.PI / 2, Math.PI), armMat); armZ.rotation.x = Math.PI / 2; armZ.position.set(0, 26, -90); g.add(armZ);
};
LB.castello = (g) => {
  // the Castello Sforzesco: red brick walls with battlements, round corner towers, and the tall Filarete gate tower in the middle
  const brick = lam(0xa9573f), dark = lam(0x8a3b2a), stone = lam(0xe8dcc0);
  g.add(mesh(new THREE.BoxGeometry(220, 0.4, 60), lam(0xd8d0bc), 0, 0.2, 30));
  g.add(mesh(new THREE.BoxGeometry(150, 20, 10), brick, 0, 10, 0));
  for (let k = 0; k < 30; k++) g.add(mesh(new THREE.BoxGeometry(2.4, 2.6, 10.4), dark, -73 + k * 5.03, 21.3, 0));
  for (const s of [-1, 1]) for (const z of [0, -120]) { g.add(mesh(CYL(13, 14, 30, 20), brick, s * 75, 15, z)); g.add(mesh(CYL(14.5, 14.5, 3, 20), dark, s * 75, 31.5, z)); }
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(10, 20, 120), brick, s * 75, 10, -60));
  g.add(mesh(new THREE.BoxGeometry(150, 20, 10), brick, 0, 10, -120));
  g.add(mesh(new THREE.BoxGeometry(16, 40, 16), brick, 0, 20, 0));
  g.add(mesh(new THREE.BoxGeometry(12, 12, 12), brick, 0, 46, 0));
  g.add(mesh(new THREE.BoxGeometry(8, 10, 8), stone, 0, 57, 0));
  g.add(mesh(new THREE.ConeGeometry(5.6, 8, 8), lam(0x8a8f96), 0, 66, 0));
  g.add(mesh(new THREE.CircleGeometry(2.8, 20), lam(0x1f4f9c), 0, 44, 6.1));
  g.add(mesh(new THREE.PlaneGeometry(6, 9), lam(0x3a2a1c), 0, 4.5, 8.1));
  g.add(mesh(CYL(12, 12, 1.4, 24), lam(0x3f7fa0, { emissive: 0x0d2030 }), 0, 0.7, 40));
};
LB.arcoPace = (g) => {
  // the Arco della Pace: a white triumphal arch with three openings, columns on its face and the bronze six horse chariot on top
  const stone = lam(0xf0ebe0), bronze = lam(0x4f6a5a);
  g.add(mesh(new THREE.BoxGeometry(100, 0.4, 60), lam(0x6f8f45), 0, 0.2, -10));
  g.add(mesh(wArchGeo(25, 25, 12, [{ x: -8, w: 4, h: 10, round: true }, { x: 0, w: 7, h: 15, round: true }, { x: 8, w: 4, h: 10, round: true }]), stone, 0, 0, 0));
  for (const x of [-10.5, -4.8, 4.8, 10.5]) g.add(mesh(CYL(0.7, 0.7, 16, 10), stone, x, 8.5, 6.6));
  g.add(mesh(new THREE.BoxGeometry(26, 1.4, 13), lam(0xd8d0bc), 0, 18, 0));
  for (let k = 0; k < 6; k++) { const hx = -3.8 + k * 1.5; g.add(mesh(new THREE.BoxGeometry(0.7, 1.6, 3), bronze, hx, 26.6, 2)); g.add(mesh(new THREE.BoxGeometry(0.5, 1, 0.8), bronze, hx, 27.6, 3.6)); }
  g.add(mesh(new THREE.BoxGeometry(3, 2.2, 3), bronze, 0, 26.6, -1.4));
  g.add(mesh(new THREE.BoxGeometry(1, 3.6, 1), bronze, 0, 29.2, -1.4));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(2, 3.2, 2), bronze, s * 11, 26.6, 0));
};
LB.cityLife = (g) => {
  // CityLife: the three towers, straight, twisted and curved
  const m1 = wGlass(0x9ab8cf), m2 = wGlass(0x7d98ad), m3 = wGlass(0xb8c6d0);
  g.add(mesh(new THREE.BoxGeometry(24, 207, 60), m1, -60, 103.5, -20));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(26, 6, 6), lam(0xe8ecf0, { fog: false }), -60, 3, -20 + s * 32));
  for (let k = 0; k < 44; k++) { const f = mesh(new THREE.BoxGeometry(34, 3.8, 34), m2, 0, 2 + k * 4, -40); f.rotation.y = k * 0.0205; g.add(f); }
  for (let k = 0; k < 40; k++) { const t = k / 40, w = 36; const f = mesh(new THREE.BoxGeometry(w, 4.2, 26), m3, 60 + t * t * 10, 2.1 + k * 4.2, 0); g.add(f); }
  const curl = new THREE.Mesh(new THREE.TorusGeometry(10, 6, 6, 12, Math.PI / 2), m3); curl.position.set(60, 170, 0); curl.rotation.y = Math.PI / 2; g.add(curl);
  g.add(mesh(new THREE.BoxGeometry(200, 0.4, 120), lam(0x6f8f45), 0, 0.2, 10));
  wNoFog(g);
};
LB.sanSiro = (g) => {
  // San Siro: the big stadium ringed by its spiral ramp towers, with red steel girders across the roof
  const con = lam(0xb8b4ac), red = lam(0xc8302a, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(170, 50, 220), con, 0, 25, -100));
  g.add(mesh(new THREE.BoxGeometry(130, 0.4, 180), lam(0x4f8f3a), 0, 50.4, -100));
  const towers = [[-92, -20], [-92, -70], [-92, -130], [-92, -180], [92, -20], [92, -70], [92, -130], [92, -180], [-50, 18], [50, 18], [0, -218]];
  for (const [x, z] of towers) {
    g.add(mesh(CYL(7, 7, 52, 16), con, x, 26, z));
    for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(7.3, 0.6, 4, 16), lam(0x8a8680)); r.rotation.x = Math.PI / 2 - 0.12; r.position.set(x, 6 + k * 8, z); g.add(r); }
  }
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(6, 8, 240), red, s * 70, 64, -100));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(190, 8, 6), red, 0, 64, -100 + s * 100));
  g.add(mesh(new THREE.BoxGeometry(150, 2, 210), lam(0xe8e8e6, { transparent: true, opacity: 0.7, fog: false }), 0, 58, -100));
};
LB.navigli = (g) => {
  // the Navigli: the old canal with coloured houses on both banks and a small iron bridge
  const water = lam(0x3f6a7a, { emissive: 0x0a1a20 }), cols = [0xe8c87a, 0xd98a5a, 0xf0dcb0, 0xc9784a, 0xe8b0a0, 0xd9c4a0];
  g.add(mesh(new THREE.BoxGeometry(16, 0.6, 260), water, 0, -0.4, -100));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(6, 0.8, 260), lam(0xc4bca8), s * 11, 0.4, -100));
    for (let k = 0; k < 12; k++) { const h = 12 + (k * 7 % 5) * 2; const b = mesh(new THREE.BoxGeometry(14, h, 20), wStoneWin(cols[(k + (s > 0 ? 2 : 0)) % cols.length]), s * 22, h / 2, -10 - k * 20); g.add(b); }
  }
  const br = new THREE.Mesh(new THREE.TorusGeometry(9, 0.4, 4, 16, Math.PI), lam(0x2a2a2a)); br.position.set(0, -2, -60); br.rotation.y = Math.PI / 2; g.add(br);
  g.add(mesh(new THREE.BoxGeometry(18, 0.5, 3), lam(0x4a4a4a), 0, 6.8, -60));
};
LB.prada = (g) => {
  // Fondazione Prada: the little gold Haunted House and the white concrete Torre with its odd shaped floors
  const gold = lam(0xd4a63a, { emissive: 0x3a2808 }), white = lam(0xf2f2ee);
  g.add(mesh(new THREE.BoxGeometry(14, 16, 12), gold, -30, 8, -10));
  const r = mesh(CYL(0.01, 10, 6, 4), gold, -30, 19, -10); r.rotation.y = Math.PI / 4; r.scale.z = 0.85; g.add(r);
  for (let k = 0; k < 9; k++) { const w = k % 2 ? 22 : 16; g.add(mesh(new THREE.BoxGeometry(w, 6.6, 18), k % 3 === 2 ? lam(0x9ab0c0) : white, 20 + (k % 2 ? 3 : 0), 3.3 + k * 6.6, -20)); }
  g.add(mesh(new THREE.BoxGeometry(120, 10, 40), lam(0xd8d0c0), 0, 5, -60));
  g.add(mesh(new THREE.BoxGeometry(100, 0.4, 40), lam(0xc4bca8), 0, 0.2, 10));
};
LB.centrale = (g) => {
  // Milano Centrale: the huge stone station front with its tall arches and the glass sheds behind, and the slim Pirelli tower beside it
  const stone = lam(0xe2d8c0), dark = lam(0xb8aa8c);
  g.add(mesh(new THREE.BoxGeometry(200, 36, 30), stone, 0, 18, -20));
  for (let k = -2; k <= 2; k++) g.add(mesh(new THREE.PlaneGeometry(12, 24), lam(0x5a5048), k * 18, 12, -4.9));
  g.add(mesh(new THREE.BoxGeometry(80, 18, 30), stone, 0, 45, -20));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(6, 8, 6), dark, s * 34, 58, -6));
  for (let k = 0; k < 5; k++) { const shed = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 200, 16, 1, true, Math.PI / 2, Math.PI), lam(0x6a7480, { side: THREE.DoubleSide })); shed.rotation.x = Math.PI / 2; shed.position.set(-72 + k * 36, 18, -140); g.add(shed); }
  const pir = new THREE.Group(); pir.position.set(160, 0, -40); g.add(pir);
  const sh = new THREE.Shape(); sh.moveTo(-36, 0); sh.lineTo(-30, 9); sh.lineTo(30, 9); sh.lineTo(36, 0); sh.lineTo(30, -9); sh.lineTo(-30, -9); sh.lineTo(-36, 0);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 127, bevelEnabled: false }); eg.rotateX(-Math.PI / 2);
  pir.add(new THREE.Mesh(eg, wGlass(0x8aa6bd)));
  for (const s of [-1, 1]) pir.add(mesh(new THREE.BoxGeometry(3, 127, 19), lam(0xd8dde2), s * 14, 63.5, 0));
  pir.add(mesh(new THREE.BoxGeometry(74, 3, 20), lam(0xd8dde2), 0, 128, 0));
  wNoFog(g);
};
LB.boscoVerticale = (g) => {
  // Porta Nuova: the two Bosco Verticale towers covered in trees, and the UniCredit tower with its spire
  const con = wStoneWin(0x8a8f96), leaf = [0x4f7a32, 0x6f9a3e, 0x3f6a2a, 0x8aa65a];
  for (const [x, h] of [[-50, 111], [-10, 76]]) {
    g.add(mesh(new THREE.BoxGeometry(26, h, 26), con, x, h / 2, -20));
    // a ring of tree crowns on every balcony floor, on all four faces, drawn as one instanced mesh
    const spots = [];
    for (let y = 5, f = 0; y < h; y += 3.5, f++) for (const a of [-9, -3, 3, 9]) for (const [dx, dz] of [[a, 14], [a, -14], [14, a], [-14, a]]) if ((f + a + dx) % 4) spots.push([x + dx, y, -20 + dz, leaf[(f + a + 40) % 4]]);
    const crowns = new THREE.InstancedMesh(new THREE.SphereGeometry(2.6, 6, 5), lam(0xffffff, { emissive: 0x16240c }), spots.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    spots.forEach(([px, py, pz, c], i) => { crowns.setMatrixAt(i, m4.makeTranslation(px, py, pz)); crowns.setColorAt(i, col.setHex(c)); });
    if (crowns.computeBoundingSphere) crowns.computeBoundingSphere();
    g.add(crowns);
  }
  const uni = new THREE.Group(); uni.position.set(70, 0, -40); g.add(uni);
  for (let k = 0; k < 3; k++) { const t = mesh(CYL(26 - k * 3, 26 - k * 3, 150 - k * 30, 24, 1, false, 0, Math.PI), wGlass(0x9ab8cf), k * 10, (150 - k * 30) / 2, 0); t.rotation.y = -0.6; uni.add(t); }
  uni.add(mesh(CYL(0.6, 2, 82, 8), lam(0xe8ecf0, { fog: false }), 0, 190, 0));
  uni.add(mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4040, fog: false }), 0, 231, 0));
  wNoFog(g);
};

// ---------- Los Angeles ----------
LB.disneyHall = (g) => {
  // Walt Disney Concert Hall: curving sails of shining steel
  const steel = lam(0xdfe4e8, { emissive: 0x2a2e32, side: THREE.DoubleSide, fog: false });
  const sail = (w, h, x, z, ry, lean) => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(w, 0); sh.quadraticCurveTo(w * 1.05, h * 0.6, w * 0.7, h); sh.quadraticCurveTo(w * 0.3, h * 1.1, 0, h * 0.7); sh.lineTo(0, 0);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false, curveSegments: 10 });
    const m = new THREE.Mesh(eg, steel); m.position.set(x, 0, z); m.rotation.y = ry; m.rotation.z = lean; g.add(m);
  };
  g.add(mesh(new THREE.BoxGeometry(90, 14, 60), lam(0xc8beb0), 0, 7, -30));
  sail(40, 34, -40, 0, 0.2, 0.05); sail(30, 40, -10, -8, -0.3, -0.06); sail(36, 30, 10, 4, 0.5, 0.08); sail(26, 26, -30, -40, 1.2, 0.1); sail(34, 36, 20, -30, -0.9, -0.05); sail(24, 22, 30, 10, -0.2, 0.12);
  for (const [x, z] of [[-50, 30], [50, 30]]) wPalm(g, x, z, 14);
};
LB.capitolRecords = (g) => {
  // the Capitol Records tower: round floors stacked like a pile of records, with the needle on top
  const white = lam(0xf2efe6), dark = wGlass(0x3e4f60, false);
  g.add(mesh(new THREE.BoxGeometry(40, 6, 40), white, 0, 3, -20));
  for (let k = 0; k < 13; k++) { g.add(mesh(CYL(13, 13, 3, 28), dark, 0, 7.5 + k * 3.4, -20)); g.add(mesh(CYL(15.5 - k * 0.12, 15.5 - k * 0.12, 0.4, 28), white, 0, 9.2 + k * 3.4, -20)); }
  g.add(mesh(CYL(5, 6, 8, 16), white, 0, 55, -20));
  g.add(mesh(CYL(0.3, 0.6, 26, 6), lam(0xd8dde2), 0, 72, -20));
  g.add(mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30 }), 0, 85.5, -20));
  const s = wSign('CAPITOL RECORDS', 22, 2.4, null, '#ffffff'); s.position.set(0, 53, -4); g.add(s);
};
LB.chineseTheatre = (g) => {
  // the TCL Chinese Theatre: a red pagoda front with tall red pillars and a green bronze roof, and the stars of the Walk of Fame
  const red = lam(0xb3261e), roof = lam(0x4f7a64), dark = lam(0x2a2422);
  g.add(mesh(new THREE.BoxGeometry(60, 14, 40), lam(0xd8c8a8), 0, 7, -40));
  for (const s of [-1, 1]) g.add(mesh(CYL(1.2, 1.2, 22, 10), red, s * 9, 11, -14));
  const r1 = mesh(new THREE.CylinderGeometry(6, 18, 8, 4), roof, 0, 24, -20); r1.rotation.y = Math.PI / 4; r1.scale.z = 0.6; g.add(r1);
  const r2 = mesh(new THREE.CylinderGeometry(2, 9, 8, 4), roof, 0, 31, -20); r2.rotation.y = Math.PI / 4; r2.scale.z = 0.6; g.add(r2);
  g.add(mesh(new THREE.BoxGeometry(14, 10, 3), dark, 0, 8, -18));
  g.add(mesh(new THREE.BoxGeometry(70, 0.3, 30), lam(0xd8b0a8), 0, 0.15, 5));
  for (let k = 0; k < 14; k++) { const st = mesh(new THREE.CircleGeometry(0.7, 5), lam(0xe5b83b, { emissive: 0x3a2808 }), -32 + k * 5, 0.35, 16); st.rotation.x = -Math.PI / 2; g.add(st); }
};
LB.hollywoodSign = (g) => {
  // the Hollywood hills: dry brown slopes with the white HOLLYWOOD letters, and the Griffith Observatory on the next ridge
  const scrub = lam(0x8a7a52), scrub2 = lam(0x6f7a48);
  const hill = mesh(new THREE.ConeGeometry(520, 260, 24), scrub, 0, 120, -820); hill.scale.z = 0.6; g.add(hill);
  const hill2 = mesh(new THREE.ConeGeometry(380, 200, 20), scrub2, 520, 90, -760); hill2.scale.z = 0.6; g.add(hill2);
  const sign = wSign('HOLLYWOOD', 200, 26, null, '#ffffff', '900 #px Arial, sans-serif'); sign.position.set(-40, 150, -660); sign.rotation.x = -0.25; g.add(sign);
  for (let k = 0; k < 9; k++) g.add(mesh(new THREE.BoxGeometry(0.6, 10, 0.6), lam(0x5a5a5a, { fog: false }), -126 + k * 21.5, 134, -664));
  const obs = new THREE.Group(); obs.position.set(470, 188, -720); g.add(obs);
  obs.add(mesh(new THREE.BoxGeometry(60, 10, 16), lam(0xf2efe6, { fog: false }), 0, 5, 0));
  for (const [x, r] of [[0, 9], [-26, 5], [26, 5]]) { obs.add(mesh(CYL(r, r, 6, 16), lam(0xf2efe6, { fog: false }), x, 12, 0)); obs.add(mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0x4a5560, { fog: false }), x, 15, 0)); }
  g.traverse((o) => { if (o.material && o !== sign) o.material.fog = false; });
};
LB.beverlyHills = (g) => {
  // Beverly Hills: the long white BEVERLY HILLS sign by the lily pond in Beverly Gardens, palms in rows, and a white villa
  g.add(mesh(new THREE.BoxGeometry(120, 0.4, 50), lam(0x6f9a3e), 0, 0.2, 0));
  g.add(mesh(new THREE.BoxGeometry(30, 0.6, 12), lam(0x3f7fa0, { emissive: 0x0d2030 }), 0, 0.4, -4));
  g.add(mesh(new THREE.BoxGeometry(34, 1.4, 1.2), lam(0xf2efe6), 0, 0.7, 4));
  const s = wSign('BEVERLY HILLS', 30, 2.8, null, '#f2efe6', '600 #px Georgia, serif'); s.position.set(0, 2.2, 4.7); g.add(s);
  for (let k = 0; k < 10; k++) { wPalm(g, -55 + k * 12, 18, 20); wPalm(g, -55 + k * 12, -22, 22); }
  g.add(mesh(new THREE.BoxGeometry(40, 10, 24), lam(0xf8f4ea), 10, 5, -60));
  const r = mesh(CYL(0.01, 26, 5, 4), lam(0xb5654a), 10, 12.5, -60); r.rotation.y = Math.PI / 4; r.scale.z = 0.6; g.add(r);
};
LB.santaMonicaPier = (g) => {
  // Santa Monica Pier: the long wooden pier out over the sea, with the Ferris wheel and the little roller coaster
  const wood = lam(0x8a7458), white = lam(0xf2efe6);
  g.add(mesh(new THREE.BoxGeometry(20, 1.2, 460), wood, 0, 6, -80));
  for (let k = -9; k < 20; k++) for (const s of [-1, 1]) g.add(mesh(CYL(0.4, 0.4, 7, 6), lam(0x5a4a38), s * 9, 3, -k * 16));
  g.add(mesh(new THREE.BoxGeometry(50, 1.2, 70), wood, 0, 6, -160));
  const wheel = new THREE.Group(); wheel.position.set(-12, 34, -150); g.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(26, 0.6, 6, 40), lam(0xffd23a, { emissive: 0x4a3a08 })));
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const sp = mesh(CYL(0.2, 0.2, 26, 4), white, Math.cos(a) * 13, Math.sin(a) * 13, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); wheel.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), lam([0xe8302a, 0x1fa2d9, 0xf2c400, 0x2e9d4a][k % 4]), Math.cos(a) * 26, Math.sin(a) * 26 - 1.8, 0)); }
  wheel.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const leg = mesh(CYL(0.5, 0.6, 30, 6), white, -12, 20, -150 + s * 8); leg.rotation.x = s * 0.25; g.add(leg); }
  const pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * Math.PI * 2; pts.push(new THREE.Vector3(14 + Math.cos(t) * 12, 12 + Math.sin(t * 3) * 4 + 4, -170 + Math.sin(t) * 22)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.5, 5, true), lam(0x1fa2d9)));
  for (let k = 0; k < 10; k++) g.add(mesh(CYL(0.2, 0.2, 12, 4), white, 14 + Math.cos(k) * 12, 10, -170 + Math.sin(k) * 22));
  const sign = wSign('SANTA MONICA PIER', 22, 3, '#1f5fa8', '#ffffff'); sign.position.set(0, 13, 140); g.add(sign);
  for (const s of [-1, 1]) g.add(mesh(CYL(0.3, 0.3, 7, 6), white, s * 11, 9.5, 140));
};
LB.laxTheme = (g) => {
  // LAX: the Theme Building, a flying saucer on two crossed white arches, and the ring of glowing glass pylons on Century Boulevard
  const white = lam(0xf4f4f0, { fog: false });
  for (const r of [0, Math.PI / 2]) {
    const pts = []; for (let k = 0; k <= 30; k++) { const t = -1 + k / 15; pts.push(new THREE.Vector3(t * 40, 41 * (1 - t * t), 0)); }
    const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 1.4, 6), white); arch.rotation.y = r + Math.PI / 4; arch.position.z = -40; g.add(arch);
  }
  g.add(mesh(CYL(4, 5, 20, 12), white, 0, 10, -40));
  g.add(mesh(CYL(16, 12, 4, 24), white, 0, 22, -40));
  g.add(mesh(CYL(10, 16, 2, 24), lam(0x9ab0c0, { fog: false }), 0, 25, -40));
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.add(mesh(CYL(1.8, 1.8, 30, 12), nightMat(0xd8e4f0, 0x8a3fd0, 0x3a2050), Math.cos(a) * 70, 15, 20 + Math.sin(a) * 18)); }
  g.add(mesh(new THREE.BoxGeometry(200, 14, 50), wStoneWin(0xd8d4ca), 0, 7, -120));
};
LB.sofi = (g) => {
  // SoFi Stadium: the huge pale see-through roof floating over a sunken bowl, by the lake
  const og = new THREE.Group(); og.scale.set(1.5, 1, 1); og.position.z = -80; g.add(og);
  og.add(mesh(CYL(60, 60, 0.5, 40), lam(0x4f8f3a), 0, 0.4, 0));
  og.add(new THREE.Mesh(new THREE.CylinderGeometry(78, 62, 24, 40, 1, true), lam(0xd8d4ca, { side: THREE.DoubleSide })));
  og.children[1].position.y = 12;
  const roof = mesh(new THREE.SphereGeometry(220, 40, 8, 0, Math.PI * 2, 0, 0.42), lam(0xf4f4f0, { transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false }), 0, -129, 0); roof.scale.y = 0.75; og.add(roof);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; og.add(mesh(CYL(0.8, 0.8, 22, 6), lam(0x9aa0a6), Math.cos(a) * 86, 11, Math.sin(a) * 86)); }
  g.add(mesh(new THREE.BoxGeometry(160, 0.6, 50), lam(0x3f7fa0, { emissive: 0x0d2030 }), 40, 0.3, 40));
};
LB.coliseum = (g) => {
  // the LA Memorial Coliseum: the great oval bowl and its row of arches, with the Olympic torch over the middle arch
  const con = lam(0xd8c8a8), dark = lam(0x7a6a52);
  const og = new THREE.Group(); og.scale.set(1.5, 1, 1); og.position.z = -110; g.add(og);
  og.add(mesh(CYL(55, 55, 0.4, 40), lam(0x4f8f3a), 0, 0.3, 0));
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(80, 58, 30, 48, 1, true), lam(0xd8c8a8, { side: THREE.DoubleSide })); bowl.position.y = 15; og.add(bowl);
  g.add(mesh(wArchGeo(140, 30, 8, Array.from({ length: 13 }, (_, k) => ({ x: -60 + k * 10, w: k === 6 ? 12 : 6, h: k === 6 ? 24 : 18, round: true }))), con, 0, 0, -30));
  g.add(mesh(new THREE.BoxGeometry(18, 6, 9), con, 0, 33, -30));
  g.add(mesh(CYL(3, 2, 6, 12), dark, 0, 39, -30));
  g.add(mesh(new THREE.ConeGeometry(2.2, 6, 10), new THREE.MeshBasicMaterial({ color: 0xff8a2a }), 0, 45, -30));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(4, 8, 4), lam(0x8a6a3a), s * 12, 34, -26));
};
LB.usBank = (g) => {
  // Downtown: the round US Bank Tower with its glass crown, and the Wilshire Grand with its sail top and spire
  const crown = lam(0xd8f0ff, { emissive: 0x3a5a70, fog: false });
  for (const [r, y0, h] of [[26, 0, 200], [22, 200, 60], [18, 260, 40]]) g.add(mesh(CYL(r, r, h, 28), wGlass(0x8aa6bd), 0, y0 + h / 2, -20));
  g.add(mesh(CYL(16, 18, 12, 28, 1, true), crown, 0, 306, -20));
  g.add(mesh(CYL(1.5, 1.5, 4, 8), lam(0x8a8f96), 0, 314, -20));
  const wg = new THREE.Group(); wg.position.set(90, 0, -60); g.add(wg);
  wg.add(mesh(new THREE.BoxGeometry(44, 280, 34), wGlass(0x9ab8cf), 0, 140, 0));
  const sail = mesh(new THREE.CylinderGeometry(0.01, 24, 40, 4), wGlass(0xb8c6d0), 0, 300, 0); sail.rotation.y = Math.PI / 4; sail.scale.z = 0.5; wg.add(sail);
  wg.add(mesh(CYL(0.6, 1.4, 60, 6), lam(0xe8ecf0, { fog: false }), 0, 340, 0));
  g.add(mesh(new THREE.BoxGeometry(46, 160, 40), wGlass(0x5f8fb0), -80, 80, -40));
  wNoFog(g);
};

// ---------- New York ----------
LB.oneWtc = (g) => {
  // One World Trade Center: a square glass tower whose corners are cut away as it rises, so the top is a square turned 45 degrees; the spire on top
  const m = wGlass(0x9ab8cf);
  m.side = THREE.DoubleSide;
  const H = 360, a = 31, y0 = 56;
  const P = [], v = (q, y) => P.push(q[0], y, q[1]);
  // bottom corners, and the top corners that sit over the middle of each bottom edge
  const bot = [[a, a], [-a, a], [-a, -a], [a, -a]], top = [[0, a], [-a, 0], [0, -a], [a, 0]];
  for (let k = 0; k < 4; k++) {
    v(bot[k], y0); v(top[k], y0 + H); v(bot[(k + 1) % 4], y0);
    v(bot[k], y0); v(top[(k + 3) % 4], y0 + H); v(top[k], y0 + H);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
  const uv = []; for (let k = 0; k < 4; k++) uv.push(0, 0, 0.5, 1, 1, 0, 1, 0, 0.5, 1, 1, 1); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.add(new THREE.Mesh(geo, m));
  g.add(mesh(new THREE.BoxGeometry(62, y0, 62), lam(0xc8ccd0), 0, y0 / 2, 0));
  g.add(mesh(CYL(a, a, 6, 4), lam(0xd8dde2), 0, y0 + H + 3, 0));
  g.add(mesh(CYL(1, 2.4, 124, 8), lam(0xe8ecf0), 0, y0 + H + 68, 0));
  g.add(mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, y0 + H + 131, 0));
  for (const x of [-60, 60]) g.add(mesh(new THREE.BoxGeometry(50, 1, 50), lam(0x2a3a44), x, 0.4, 50));
  wNoFog(g);
};
LB.vessel = (g) => {
  // Hudson Yards: the Vessel, a copper honeycomb of stairs shaped like a bowl, under the tall towers with the Edge sticking out
  const v = new THREE.Mesh(new THREE.CylinderGeometry(25, 8, 46, 16, 1, true), wLatticeMat(0xb87a4a, 8, 8)); v.position.set(0, 23, 0); g.add(v);
  g.add(mesh(CYL(8, 8, 0.6, 16), lam(0x9a6a3a), 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(140, 0.4, 100), lam(0xd8d4ca), 0, 0.2, -20));
  const t30 = new THREE.Group(); t30.position.set(-70, 0, -90); g.add(t30);
  t30.add(mesh(new THREE.BoxGeometry(50, 387, 40), wGlass(0x8aa6bd), 0, 193.5, 0));
  const edge = mesh(new THREE.CylinderGeometry(0.01, 22, 26, 3), lam(0xd8dde2, { fog: false }), 30, 335, 0); edge.rotation.z = Math.PI / 2; edge.scale.z = 0.4; t30.add(edge);
  g.add(mesh(new THREE.BoxGeometry(46, 300, 40), wGlass(0x6f93ad), 60, 150, -100));
  g.add(mesh(new THREE.BoxGeometry(40, 50, 40), lam(0xd8d4ca), 100, 25, -20));
  wNoFog(g);
};
LB.centralPark = (g) => {
  // Central Park: lawns, rocks, the pond and thick trees, with the pencil thin towers of Billionaires' Row behind
  g.add(mesh(new THREE.BoxGeometry(400, 0.4, 300), lam(0x5f8a3a), 0, 0.2, -150));
  g.add(mesh(new THREE.BoxGeometry(90, 0.6, 40), lam(0x3f6a7a, { emissive: 0x0a1a20 }), -60, 0.4, -60));
  for (const [x, z] of [[40, -40], [60, -90]]) { const r = mesh(new THREE.SphereGeometry(8, 7, 5), lam(0x7a7a72), x, 0, z); r.scale.y = 0.4; g.add(r); }
  for (let k = 0; k < 40; k++) wTree(g, -180 + (k % 10) * 40 + (k % 3) * 6, -20 - Math.floor(k / 10) * 60 - (k % 4) * 6, 12 + (k % 4) * 2, [0x4f7a32, 0x6f8f3a, 0xb8862a, 0xc85a2a][k % 4]);
  for (const [x, h, w] of [[-120, 472, 30], [-40, 426, 28], [60, 435, 24], [140, 330, 30]]) g.add(mesh(new THREE.BoxGeometry(w, h, w), wGlass(0x8a96a0), x, h / 2, 60));
  wNoFog(g);
};
LB.timesSquare = (g) => {
  // Times Square: towers covered in bright screens, the red glowing TKTS steps, and the New Year's ball on top of One Times Square
  const cols = ['#e8302a', '#1fa2d9', '#f2c400', '#2e9d4a', '#e83e8c', '#6a3fa0', '#f26b1d'];
  const words = ['TIMES SQ', 'BROADWAY', 'NEW YORK', 'SHOW TONIGHT', 'OPEN 24/7', 'HOT NEWS', 'BIG APPLE'];
  for (const [x, z, w, h] of [[-60, -30, 30, 120], [-25, -60, 26, 150], [25, -60, 28, 140], [60, -30, 30, 110]]) {
    g.add(mesh(new THREE.BoxGeometry(w, h, 26), wStoneWin(0xb5a48a), x, h / 2, z));
    for (let k = 0; k < 3; k++) {
      const i = (x + k * 3 + 100) % cols.length;
      const s = wSign(words[(i + k) % words.length], w * 0.95, 9, cols[i], '#ffffff'); s.material.color.setScalar(1.3); s.position.set(x, 14 + k * 12, z + 13.2); g.add(s);
    }
  }
  g.add(mesh(new THREE.BoxGeometry(20, 110, 14), wStoneWin(0xd8d4ca), 0, 55, -90));
  g.add(mesh(new THREE.SphereGeometry(3, 16, 12), lam(0xe8f4ff, { emissive: 0x6080a0 }), 0, 116, -90));
  g.add(mesh(CYL(0.4, 0.4, 8, 6), lam(0x8a8f96), 0, 112, -90));
  for (let k = 0; k < 8; k++) g.add(mesh(new THREE.BoxGeometry(16, 0.6, 2), new THREE.MeshBasicMaterial({ color: 0xd8102a }), 0, 0.5 + k * 0.6, -10 - k * 1.6));
};
LB.empireState = (g) => {
  // the Empire State Building: a stone base, the long setback tower with its art deco stripes, the crown and the mast
  const stone = wStoneWin(0xc9c2b0), dark = lam(0x9a9284, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(130, 25, 60), stone, 0, 12.5, -30));
  g.add(mesh(new THREE.BoxGeometry(70, 60, 50), stone, 0, 55, -30));
  g.add(mesh(new THREE.BoxGeometry(56, 180, 40), stone, 0, 175, -30));
  g.add(mesh(new THREE.BoxGeometry(46, 30, 32), stone, 0, 280, -30));
  g.add(mesh(new THREE.BoxGeometry(34, 20, 24), stone, 0, 305, -30));
  g.add(mesh(new THREE.BoxGeometry(22, 12, 16), dark, 0, 321, -30));
  for (let k = -3; k <= 3; k++) g.add(mesh(new THREE.BoxGeometry(1, 180, 0.6), dark, k * 8, 175, -9.8));
  g.add(mesh(CYL(5, 7, 30, 8), lam(0xd8dde2, { emissive: 0x2a3a4a, fog: false }), 0, 342, -30));
  g.add(mesh(CYL(0.8, 2, 60, 6), lam(0xd8dde2, { fog: false }), 0, 387, -30));
  g.add(mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false }), 0, 418, -30));
  wNoFog(g);
};
LB.chrysler = (g) => {
  // the Chrysler Building: a brick and steel tower with the shining stacked arches of its crown and the long needle
  const steel = lam(0xe8ecf0, { emissive: 0x3a3e44, fog: false });
  g.add(mesh(new THREE.BoxGeometry(60, 60, 60), wStoneWin(0xd8d0c0), 0, 30, -30));
  g.add(mesh(new THREE.BoxGeometry(34, 190, 34), wStoneWin(0xe4dcd0), 0, 155, -30));
  for (let k = 0; k < 7; k++) { const c = mesh(CYL(15 - k * 2.1, 16 - k * 2.1, 8, 4, 1, false), steel, 0, 254 + k * 7.2, -30); c.rotation.y = Math.PI / 4; g.add(c); for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(10 - k * 1.4, 0.7, 4, 12, Math.PI), lam(0x2a3036, { fog: false }), 0, 254 + k * 7.2, -30 + s * (15.5 - k * 2.1))); }
  g.add(mesh(new THREE.ConeGeometry(2.2, 46, 8), steel, 0, 327, -30));
  for (const [x, z] of [[-17, -13], [17, -13]]) g.add(mesh(new THREE.BoxGeometry(2, 1.4, 4), steel, x, 200, z));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.unHq = (g) => {
  // the United Nations: the tall thin green glass slab, the low Assembly hall with its little dome, and the row of flags
  const slab = wGlass(0x5f9a8a), white = lam(0xf2efe6);
  g.add(mesh(new THREE.BoxGeometry(87, 154, 22), slab, 0, 77, -60));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(2, 156, 23), white, s * 44.5, 78, -60));
  const as = mesh(new THREE.BoxGeometry(100, 26, 50), white, -90, 13, -40); g.add(as);
  const d = mesh(new THREE.SphereGeometry(10, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam(0x9aa0a6), -90, 26, -40); d.scale.y = 0.5; g.add(d);
  const fc = [0xc8102e, 0x1f5fa8, 0xf2c400, 0x2e9d4a, 0xffffff, 0x141414, 0xf26b1d, 0x6a3fa0];
  for (let k = 0; k < 24; k++) { g.add(mesh(CYL(0.12, 0.12, 9, 4), lam(0xd8dde2), -60 + k * 5.2, 4.5, 12)); g.add(mesh(new THREE.BoxGeometry(2.6, 1.6, 0.1), lam(fc[k % fc.length]), -58.6 + k * 5.2, 8, 12)); }
  wNoFog(g);
};
LB.brooklynBridge = (g) => {
  // the Brooklyn Bridge: two stone towers with pointed double arches, the long deck over the East River, and the web of cables
  const stone = lam(0xc9b28a, { fog: false }), cable = lam(0x5a5a5a, { fog: false });
  g.add(mesh(new THREE.BoxGeometry(500, 0.5, 520), lam(0x3f5a6a, { emissive: 0x0a1418 }), 0, 0.3, -400));
  g.add(mesh(new THREE.BoxGeometry(26, 2, 880), lam(0x6a5a4a, { fog: false }), 0, 40, -420));
  for (const z of [-170, -656]) {
    g.add(mesh(wArchGeo(42, 84, 30, [{ x: -9.5, w: 10, h: 66, round: true }, { x: 9.5, w: 10, h: 66, round: true }]), stone, 0, 0, z));
    g.add(mesh(new THREE.BoxGeometry(44, 2, 32), lam(0xb09a72, { fog: false }), 0, 84, z));
  }
  for (const s of [-1, 1]) {
    const main = []; for (let k = 0; k <= 30; k++) { const t = k / 30, z = -170 - t * 486; main.push(new THREE.Vector3(s * 11, 82 - 40 * Math.sin(t * Math.PI), z)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main), 40, 0.5, 5), cable));
    for (const [z0, z1] of [[0, -170], [-656, -850]]) { const p = [new THREE.Vector3(s * 11, 42, z0), new THREE.Vector3(s * 11, 82, z1)]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p[0], p[1]), 4, 0.5, 5), cable)); }
    for (let k = 1; k < 30; k++) { const t = k / 30, z = -170 - t * 486, y = 82 - 40 * Math.sin(t * Math.PI); g.add(mesh(CYL(0.12, 0.12, y - 41, 3), cable, s * 11, (y + 41) / 2, z)); }
  }
  for (const z of [-40, -860]) g.add(mesh(new THREE.BoxGeometry(30, 40, 30), stone, 0, 20, z));
};
LB.wallStreet = (g) => {
  // Wall Street: the New York Stock Exchange with its six great columns and the flag across the front, and the Charging Bull
  const stone = lam(0xe8e2d4), bronze = lam(0x6a4a2a, { emissive: 0x1a1008 });
  g.add(mesh(new THREE.BoxGeometry(50, 40, 40), wStoneWin(0xe8e2d4), 0, 20, -30));
  g.add(mesh(new THREE.BoxGeometry(46, 4, 6), stone, 0, 4, -8));
  for (let k = 0; k < 6; k++) g.add(mesh(CYL(1.3, 1.3, 22, 12), stone, -17.5 + k * 7, 17, -7));
  g.add(mesh(new THREE.BoxGeometry(48, 3, 7), stone, 0, 29.5, -7));
  g.add(mesh(wPrism(48, 6, 7), stone, 0, 31, -7));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), new THREE.MeshLambertMaterial({ map: canvasTex(256, 160, (c, w, h) => C.flag(c, w, h)) })); flag.position.set(0, 17, -9.8); g.add(flag);
  const bull = new THREE.Group(); bull.position.set(30, 0, 14); bull.rotation.y = 0.8; g.add(bull);
  bull.add(mesh(new THREE.BoxGeometry(2, 1.6, 4.4), bronze, 0, 1.8, 0));
  for (const [x, z] of [[-0.7, -1.6], [0.7, -1.6], [-0.7, 1.6], [0.7, 1.6]]) bull.add(mesh(CYL(0.25, 0.25, 1.2, 6), bronze, x, 0.6, z));
  bull.add(mesh(new THREE.BoxGeometry(1.3, 1.3, 1.4), bronze, 0, 1.6, -2.7));
  for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.15, 1.2, 6), lam(0xb08a50), s * 0.8, 2.4, -2.9); h.rotation.z = -s * 0.9; bull.add(h); }
  g.add(mesh(new THREE.BoxGeometry(60, 0.4, 30), lam(0xc4bca8), 0, 0.2, 10));
};
LB.liberty = (g) => {
  // the Statue of Liberty on her island in the harbour: the star shaped fort, the granite pedestal, and the green copper lady with her torch
  const copper = lam(0x6fae9a, { fog: false }), granite = lam(0xb8ac98, { fog: false }), gold = new THREE.MeshBasicMaterial({ color: 0xffc23a, fog: false });
  g.add(mesh(CYL(110, 120, 6, 24), lam(0x6f8f45, { fog: false }), 0, 1, 0));
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2; const p = mesh(new THREE.ConeGeometry(12, 26, 3), granite, Math.cos(a) * 30, 6, Math.sin(a) * 30); p.rotation.x = Math.PI / 2; p.rotation.z = -a - Math.PI / 2; p.scale.z = 0.3; g.add(p); }
  g.add(mesh(CYL(34, 34, 10, 11), granite, 0, 8, 0));
  g.add(mesh(new THREE.BoxGeometry(20, 30, 20), granite, 0, 28, 0));
  g.add(mesh(new THREE.BoxGeometry(16, 14, 16), granite, 0, 50, 0));
  const y0 = 57;
  g.add(mesh(CYL(4.5, 7.5, 26, 12), copper, 0, y0 + 13, 0));
  g.add(mesh(CYL(3.8, 4.5, 6, 12), copper, 0, y0 + 29, 0));
  g.add(mesh(new THREE.SphereGeometry(2.6, 12, 10), copper, 0, y0 + 35, 0));
  for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; const s = mesh(new THREE.ConeGeometry(0.4, 3.4, 4), copper, Math.sin(a) * 2.4, y0 + 37, Math.cos(a) * 2.4); s.rotation.x = Math.cos(a) * 0.9; s.rotation.z = -Math.sin(a) * 0.9; g.add(s); }
  const arm = mesh(CYL(0.9, 1.2, 13, 8), copper, 3.6, y0 + 38, 0); arm.rotation.z = -0.15; g.add(arm);
  g.add(mesh(CYL(1.4, 0.8, 2.6, 10), lam(0xd8a83a, { fog: false }), 4.6, y0 + 45.5, 0));
  g.add(mesh(new THREE.ConeGeometry(1.2, 3.2, 10), gold, 4.6, y0 + 48.4, 0));
  const tab = mesh(new THREE.BoxGeometry(1.4, 7, 4.4), copper, -5, y0 + 23, 1.4); tab.rotation.z = 0.3; g.add(tab);
};

// ---------- Johannesburg ----------
LB.carlton = (g) => {
  // Carlton Centre: the tallest building in Africa for decades, a dark ribbed block over a wide podium
  const m = windowMaterial(C.look.windows); m.color.set(0x8a7d6c); m.fog = false;
  g.add(mesh(new THREE.BoxGeometry(120, 18, 90), windowMaterial(C.look.windows), 0, 9, 0));
  g.add(mesh(new THREE.BoxGeometry(40, 223, 40), m, 0, 111.5, 0));
  for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(1.2, 223, 0.8), lam(0x6f6457, { fog: false }), k * 4.6, 111.5, s * 20.2));
    g.add(mesh(new THREE.BoxGeometry(0.8, 223, 1.2), lam(0x6f6457, { fog: false }), s * 20.2, 111.5, k * 4.6));
  }
  g.add(mesh(new THREE.BoxGeometry(42, 4, 42), lam(0x5f564c, { fog: false }), 0, 225, 0));
  g.add(mesh(new THREE.BoxGeometry(36, 120, 30), windowMaterial(C.look.windows), 70, 60, 30));
};
LB.mandelaBridge = (g) => {
  // Nelson Mandela Bridge: a long white deck over the railway yard, hung from two single masts by fans of cables
  const con = lam(0xe8e6e0), cab = nightMat(0xfafafa, 0x1a3a6a, 0x000000), steel = lam(0x8a8f96);
  g.add(mesh(new THREE.BoxGeometry(284, 2.2, 16), con, 0, 13, 0));
  g.add(mesh(new THREE.BoxGeometry(284, 1, 16.4), lam(0xc8c2b6), 0, 14.4, 0));
  for (const x of [-120, -60, 60, 120]) g.add(mesh(new THREE.BoxGeometry(3, 12, 6), con, x, 6, 0));
  g.add(mesh(new THREE.BoxGeometry(300, 0.4, 90), lam(0x7a6e62), 0, 0.2, -10));
  for (let k = 0; k < 8; k++) g.add(mesh(new THREE.BoxGeometry(300, 0.25, 0.25), steel, 0, 0.5, -45 + k * 10));
  for (const [px, h] of [[-30, 42], [40, 27]]) {
    const m = mesh(CYL(1.2, 1.8, h + 14, 10), con, px, (h + 14) / 2, 0); m.rotation.z = px < 0 ? 0.08 : -0.08; g.add(m);
    for (let k = 1; k <= 8; k++) for (const s of [-1, 1]) {
      const x2 = px + s * k * (h / 3), y1 = h + 12 - k * 1.4;
      const len = Math.hypot(x2 - px, y1 - 14.5);
      const c = mesh(CYL(0.12, 0.12, len, 5), cab, (x2 + px) / 2, (y1 + 14.5) / 2, 0); c.rotation.z = -Math.atan2(x2 - px, y1 - 14.5); g.add(c);
    }
  }
};
LB.hillbrow = (g) => {
  // Hillbrow Tower: a tall concrete shaft with stacked round decks near the top, and a red and white mast
  const con = lam(0xe0dbd0, { fog: false }), dark = lam(0x5e6670, { fog: false });
  g.add(mesh(CYL(16, 18, 6, 20), lam(0xcfc5b0), 0, 3, 0));
  g.add(mesh(CYL(6, 9, 190, 16), con, 0, 95, 0));
  for (const [y, r] of [[186, 13], [194, 15], [202, 14], [210, 12]]) { g.add(mesh(CYL(r, r, 4, 24), con, 0, y, 0)); g.add(mesh(CYL(r - 0.4, r - 0.4, 3, 24), dark, 0, y + 3.4, 0)); }
  g.add(mesh(CYL(4, 6, 18, 12), con, 0, 222, 0));
  for (let k = 0; k < 6; k++) g.add(mesh(CYL(1.6 - k * 0.2, 1.8 - k * 0.2, 7, 8), lam(k % 2 ? 0xffffff : 0xd62a20, { fog: false }), 0, 234 + k * 7, 0));
  g.add(mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false }), 0, 276, 0));
};
LB.ponte = (g) => {
  // Ponte City: a hollow round tower of flats, 54 floors, with a big lit sign on the crown
  const m = windowMaterial(C.look.windows); m.color.set(0xb9b3a8); m.side = THREE.DoubleSide; m.fog = false;
  const t = new THREE.Mesh(new THREE.CylinderGeometry(32, 32, 173, 36, 1, true), m); t.position.y = 86.5; g.add(t);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 173, 28, 1, true), lam(0x8d877d, { side: THREE.DoubleSide, fog: false })); inner.position.y = 86.5; g.add(inner);
  const ring = new THREE.Mesh(new THREE.RingGeometry(20, 32, 36), lam(0x77716a, { side: THREE.DoubleSide, fog: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 173; g.add(ring);
  const tex = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#d0021b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 120px ${FONT_BODY}`; c.fillText('PONTE', w / 2, 125); });
  const sign = new THREE.Mesh(new THREE.CylinderGeometry(32.4, 32.4, 12, 36, 1, true, -0.9, 1.8), new THREE.MeshBasicMaterial({ map: tex, fog: false, side: THREE.DoubleSide })); sign.position.y = 180; g.add(sign);
};
LB.sandton = (g) => {
  // Sandton: the Leonardo, the tallest tower in Africa, beside the Michelangelo and the glass towers round the square
  const cols = [0x6f8fa8, 0x9ab0c0, 0x4f6f84, 0xc2c8cc, 0x8aa6bd];
  const leo = windowMaterial(C.look.windows, true); leo.color.set(0xa9bccb);
  g.add(mesh(new THREE.BoxGeometry(34, 234, 26), leo, 0, 117, 0));
  g.add(mesh(new THREE.BoxGeometry(26, 20, 20), leo, 0, 244, 0));
  g.add(mesh(CYL(0.5, 1.2, 20, 6), lam(0xd0d4d8), 0, 264, 0));
  const mic = windowMaterial(C.look.windows, true); mic.color.set(0xb8a98c);
  g.add(mesh(new THREE.BoxGeometry(30, 140, 30), mic, 60, 70, -20));
  const tip = mesh(new THREE.ConeGeometry(22, 30, 4), mic, 60, 155, -20); tip.rotation.y = Math.PI / 4; g.add(tip);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, r = 80 + (i % 3) * 25, h = 50 + (i * 37) % 90, w = 22 + (i % 3) * 6;
    const m = windowMaterial(C.look.windows, true); m.color.set(cols[i % cols.length]);
    g.add(mesh(new THREE.BoxGeometry(w, h, w), m, Math.cos(a) * r, h / 2, Math.sin(a) * r * 0.7 - 40));
  }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.mandelaStatue = (g) => {
  // Nelson Mandela Square: the six metre bronze of Madiba, dancing, in front of the shops
  const bronze = lam(0x4a3a26), shirt = lam(0x5a4630), stone = lam(0xd8d0c2);
  g.add(mesh(new THREE.BoxGeometry(110, 0.6, 80), stone, 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(120, 22, 30), windowMaterial(C.look.windows), 0, 11, -45));
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(14, 3, 0.5), lam([0xc8102e, 0x007a4d, 0xffb612, 0x002395][i % 4], { emissive: 0x222222 }), -45 + i * 18, 6, -29.7));
  const f = new THREE.Group(); f.scale.setScalar(1.9);
  f.add(mesh(new THREE.BoxGeometry(1.4, 1.2, 0.8), stone, 0, 0.6, 0));
  for (const s of [-1, 1]) f.add(mesh(CYL(0.16, 0.2, 1.6, 8), bronze, s * 0.2, 2, 0));
  f.add(mesh(CYL(0.42, 0.34, 1.4, 10), shirt, 0, 3.5, 0));
  for (const s of [-1, 1]) { const arm = mesh(CYL(0.1, 0.12, 1.3, 6), bronze, s * 0.6, 3.75, 0); arm.rotation.z = s * 0.9; f.add(arm); }
  f.add(mesh(new THREE.SphereGeometry(0.32, 12, 10), bronze, 0, 4.5, 0));
  g.add(f);
};
LB.orlando = (g) => {
  // Orlando Towers in Soweto: two old power station cooling towers painted bright from top to bottom, a bridge between them
  const paint = (cols) => canvasTex(512, 512, (c, w, h) => { const b = h / cols.length; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * b, w, b + 1); }); for (let i = 0; i < 26; i++) { c.fillStyle = cols[(i * 3) % cols.length]; c.beginPath(); c.arc((i * 97) % w, (i * 53) % h, 24 + (i % 4) * 10, 0, Math.PI * 2); c.fill(); } });
  for (const [x, cols] of [[-32, ['#1f4e9c', '#f2a900', '#c8102e', '#ffffff', '#2e8b57', '#f26b1d']], [32, ['#e83e8c', '#f2c418', '#1fa2d9', '#ffffff', '#6a3fa0', '#f26b1d']]]) {
    const t = new THREE.Mesh(new THREE.LatheGeometry([0, 0.25, 0.5, 0.75, 1].map((f) => new THREE.Vector2(22 - Math.sin(f * Math.PI) * 6 - f * 2, f * 100)), 32), new THREE.MeshLambertMaterial({ map: paint(cols), side: THREE.DoubleSide }));
    t.position.set(x, 0, 0); g.add(t);
  }
  const br = mesh(new THREE.BoxGeometry(48, 2, 3), lam(0x3a3d42), 0, 92, 0); g.add(br);
  g.add(mesh(new THREE.BoxGeometry(160, 0.5, 80), lam(0x8f8670), 0, 0.25, 0));
};
LB.fnb = (g) => {
  // FNB Stadium, Soccer City: the round bowl dressed like a calabash in earth coloured panels, a ring of fire at its foot
  const cols = [0xb5652e, 0x8f4a22, 0xc98a45, 0x6e3a1a, 0xd9a35a, 0x9a5a2a];
  const tex = canvasTex(1024, 256, (c, w, h) => { for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { c.fillStyle = '#' + cols[((x * 7 + y * 3) / 32 | 0) % cols.length].toString(16).padStart(6, '0'); c.fillRect(x, y, 32, 32); } });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(4, 1);
  const pts = [[60, 0], [80, 8], [92, 22], [95, 36], [90, 48]].map(([r, y]) => new THREE.Vector2(r, y));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); bowl.scale.set(1.15, 1, 1); g.add(bowl);
  g.add(mesh(CYL(88, 88, 0.6, 48), lam(0x2a2a2a), 0, 47.5, 0));
  const fire = new THREE.Mesh(new THREE.TorusGeometry(62, 1.6, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); fire.rotation.x = Math.PI / 2; fire.position.y = 3; fire.scale.set(1.15, 1, 1); g.add(fire);
  g.add(mesh(CYL(60, 60, 0.5, 36), lam(0x4f8f3a), 0, 0.3, 0));
};
LB.goldReef = (g) => {
  // Gold Reef City: the old mine headgear over a shaft and a rollercoaster loop, on the gold reef the city grew from
  const steel = lam(0x8a6a3a), white = lam(0xf2f0ea), red = lam(0xc8102e);
  for (const s of [-1, 1]) { const leg = mesh(new THREE.BoxGeometry(1.4, 40, 1.4), steel, s * 7, 20, 0); leg.rotation.z = s * -0.12; g.add(leg); }
  const back = mesh(new THREE.BoxGeometry(1.4, 44, 1.4), steel, 0, 20, -14); back.rotation.x = 0.35; g.add(back);
  for (let y = 6; y < 38; y += 8) g.add(mesh(new THREE.BoxGeometry(16 - y * 0.2, 0.8, 0.8), steel, 0, y, 0));
  for (const s of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(3.4, 0.4, 6, 20), steel, s * 2.4, 40, 0); g.add(w); }
  const loop = new THREE.Mesh(new THREE.TorusGeometry(16, 0.9, 6, 40), red); loop.position.set(55, 18, 10); g.add(loop);
  const track = mesh(new THREE.BoxGeometry(100, 1, 1.4), red, 45, 3, 26); g.add(track);
  for (let x = 0; x < 100; x += 12) g.add(mesh(new THREE.BoxGeometry(0.6, 3, 0.6), white, x - 5, 1.5, 26));
  for (const [x, z, c] of [[-40, 20, 0xf2c418], [-55, -10, 0x1f6fb8], [-30, -25, 0xe8e2d6]]) g.add(mesh(new THREE.BoxGeometry(16, 8, 12), lam(c), x, 4, z));
};
LB.mineDump = (g) => {
  // a mine dump: a flat topped hill of pale yellow sand left over from the gold mines
  const sand = lam(0xd9c27a), side = lam(0xc4a862);
  g.add(mesh(new THREE.CylinderGeometry(90, 150, 45, 12), side, 0, 22.5, -40));
  g.add(mesh(new THREE.CylinderGeometry(88, 90, 2, 12), sand, 0, 46, -40));
  g.add(mesh(new THREE.CylinderGeometry(40, 70, 25, 10), side, 140, 12.5, -80));
};

// ---------- shared shapes for the South Asian, Iranian and Cuban cities ----------
// a half sphere; tall > 1 stretches it up into the pointed onion of a Mughal dome
function domeMesh(r, m, x, y, z, tall) { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); d.position.set(x, y, z); d.scale.y = tall || 1; return d; }
// a pointed arch set into a wall: a dark slot with a pointed top, facing +z
function archSlot(g, m, x, y, z, w, h) { g.add(mesh(new THREE.BoxGeometry(w, h, 0.6), m, x, y + h / 2, z)); const top = mesh(new THREE.ConeGeometry(w * 0.72, w * 0.75, 4), m, x, y + h + w * 0.3, z); top.rotation.y = Math.PI / 4; top.scale.z = 0.3; g.add(top); }
// a chhatri: a small dome on four posts, sitting on palace roofs from Karachi to Mumbai
function chhatri(g, m, x, y, z, r) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(CYL(r * 0.1, r * 0.1, r * 1.3, 6), m, x + a * r * 0.7, y + r * 0.65, z + b * r * 0.7)); g.add(mesh(new THREE.BoxGeometry(r * 2, r * 0.2, r * 2), m, x, y + r * 1.35, z)); g.add(domeMesh(r * 0.85, m, x, y + r * 1.45, z, 1.2)); }
// a clock face on each side of a square tower of width w at height y
function clockFaces(g, x, y, z, w) { const face = lam(0xf4f0e2, { emissive: 0x2a2820 }), hand = lam(0x1c1a17); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.sin(a) * (w / 2 + 0.05), dz = Math.cos(a) * (w / 2 + 0.05); const f = mesh(CYL(w * 0.32, w * 0.32, 0.2, 20), face, x + dx, y, z + dz); f.rotation.set(Math.PI / 2, 0, 0); f.rotateZ(-a); g.add(f); const hd = mesh(new THREE.BoxGeometry(0.25, w * 0.26, 0.1), hand, x + dx * 1.01, y + w * 0.08, z + dz * 1.01); hd.rotation.y = a; g.add(hd); } }
function camel(g, x, z, yaw, k, saddle) {
  // a camel for rides on the beach, with a bright saddle cloth
  const coat = lam(0xc49a62), dark = lam(0x7a5636), cloth = lam(saddle || 0xc8102e), s = k || 1, gr = new THREE.Group();
  gr.add(mesh(new THREE.BoxGeometry(0.8, 0.8, 1.9), coat, 0, 1.9, 0));
  gr.add(mesh(new THREE.SphereGeometry(0.55, 10, 8), coat, 0, 2.45, 0.1));
  gr.add(mesh(new THREE.BoxGeometry(0.9, 0.2, 1.1), cloth, 0, 2.95, 0.1));
  for (const [lx, lz] of [[-0.28, -0.7], [0.28, -0.7], [-0.28, 0.7], [0.28, 0.7]]) gr.add(mesh(CYL(0.08, 0.1, 1.6, 5), coat, lx, 0.8, lz));
  const neck = mesh(CYL(0.15, 0.24, 1.3, 6), coat, 0, 2.2, -1.15); neck.rotation.x = 0.7; gr.add(neck);
  gr.add(mesh(new THREE.BoxGeometry(0.3, 0.32, 0.7), coat, 0, 2.55, -1.65));
  gr.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), dark, 0.12, 2.65, -1.8));
  gr.position.set(x, 0, z); gr.rotation.y = yaw; gr.scale.setScalar(s); g.add(gr);
}
function palmTree(g, x, z, h) {
  const trunk = lam(0x8a6a48), leaf = lam(0x4f7f3a);
  g.add(mesh(CYL(0.25, 0.35, h, 6), trunk, x, h / 2, z));
  for (let k = 0; k < 7; k++) { const f = mesh(new THREE.BoxGeometry(0.5, 0.1, 4), leaf, x, h, z); f.rotation.y = k * Math.PI * 2 / 7; f.rotateX(0.35); f.translateZ(1.8); g.add(f); }
}

// ---------- Karachi ----------
LB.mazar = (g) => {
  // Mazar-e-Quaid: the white marble tomb on its hill, tall pointed arches on every face and a great dome on top
  const marble = lam(0xf6f4ee), shade = lam(0x5a6470), grass = lam(0x6f9a3e), path = lam(0xd8d0c0);
  g.add(mesh(new THREE.BoxGeometry(190, 0.6, 190), grass, 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(12, 0.7, 95), path, 0, 0.4, 50));
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.BoxGeometry(3, 0.3, 3), lam(0x3f86a8, { emissive: 0x0d2a3a }), 0, 0.8, 30 + k * 10));
  g.add(mesh(new THREE.BoxGeometry(86, 4, 86), path, 0, 2, 0));
  g.add(mesh(new THREE.BoxGeometry(70, 4, 70), marble, 0, 6, 0));
  g.add(mesh(new THREE.BoxGeometry(48, 28, 48), marble, 0, 22, 0));
  for (let k = 0; k < 4; k++) {
    const f = new THREE.Group(); f.rotation.y = k * Math.PI / 2; g.add(f);
    archSlot(f, shade, 0, 9, 24.1, 12, 15);
    for (const s of [-1, 1]) archSlot(f, shade, s * 15, 14, 24.1, 4, 7);
  }
  g.add(mesh(CYL(19, 21, 6, 32), marble, 0, 39, 0));
  g.add(domeMesh(19, marble, 0, 42, 0, 1.25));
  g.add(mesh(CYL(0.4, 1.2, 8, 8), lam(0xd8d0c0), 0, 69, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.empressMarket = (g) => {
  // Empress Market: the long stone market hall from 1889 with its tall clock tower in the middle
  const stone = lam(0xd2b47e), dark = lam(0x8a6a44), roof = lam(0x8a7058);
  g.add(mesh(new THREE.BoxGeometry(80, 13, 34), stone, 0, 6.5, 0));
  for (let x = -36; x <= 36; x += 6) archSlot(g, dark, x, 2, 17.1, 2.4, 5);
  const r = mesh(new THREE.CylinderGeometry(0.1, 20, 9, 4), roof, 0, 17.5, 0); r.rotation.y = Math.PI / 4; r.scale.set(2.8, 1, 1); g.add(r);
  g.add(mesh(new THREE.BoxGeometry(11, 46, 11), stone, 0, 23, 12));
  clockFaces(g, 0, 38, 12, 11);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(new THREE.ConeGeometry(0.9, 6, 6), stone, a * 5, 49, 12 + b * 5));
  const sp = mesh(new THREE.ConeGeometry(6.5, 14, 4), roof, 0, 53, 12); sp.rotation.y = Math.PI / 4; g.add(sp);
  // stalls and umbrellas out front
  for (let k = 0; k < 8; k++) g.add(mesh(new THREE.ConeGeometry(2.6, 1.2, 8), lam([0xc8102e, 0x1f6b3a, 0xf2c400, 0x1f4e9c][k % 4]), -28 + k * 8, 3, 26));
};
LB.frereHall = (g) => {
  // Frere Hall: a Venetian Gothic hall in pale yellow and grey stone, its square tower over shady lawns
  const stone = lam(0xe0cfa8), grey = lam(0x9a9a92), dark = lam(0x5a5048), grass = lam(0x5f8f3a);
  g.add(mesh(new THREE.BoxGeometry(130, 0.5, 110), grass, 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(46, 14, 22), stone, 0, 7, 0));
  for (const y of [4.5, 9.5]) g.add(mesh(new THREE.BoxGeometry(46.4, 0.6, 22.4), grey, 0, y, 0));
  for (let x = -20; x <= 20; x += 5) archSlot(g, dark, x, 1.5, 11.1, 2, 3.4);
  for (let x = -20; x <= 20; x += 5) archSlot(g, dark, x, 6.2, 11.1, 1.6, 2.6);
  const roof = mesh(new THREE.CylinderGeometry(0.1, 14, 7, 4), lam(0x6b5a4a), 0, 17.5, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(2.2, 1, 1.1); g.add(roof);
  g.add(mesh(new THREE.BoxGeometry(9, 30, 9), stone, 0, 15, 12));
  for (const y of [10, 20]) g.add(mesh(new THREE.BoxGeometry(9.4, 0.6, 9.4), grey, 0, y, 12));
  archSlot(g, dark, 0, 22, 16.6, 2.4, 4);
  const t = mesh(new THREE.ConeGeometry(6.6, 9, 4), lam(0x6b5a4a), 0, 34.5, 12); t.rotation.y = Math.PI / 4; g.add(t);
  for (const [x, z] of [[-50, 30], [-40, -35], [45, 35], [55, -30], [-60, 0], [62, 4]]) { g.add(mesh(CYL(0.6, 0.9, 6, 6), lam(0x5a4632), x, 3, z)); g.add(mesh(new THREE.SphereGeometry(6, 10, 8), lam(0x3f6b2f), x, 8, z)); }
};
LB.mohatta = (g) => {
  // Mohatta Palace: pink Jodhpur stone, arched windows, a dome in the middle and little domed pavilions at the corners
  const pink = lam(0xd89a7e), light = lam(0xe8b8a0), dark = lam(0x6a4a40);
  g.add(mesh(new THREE.BoxGeometry(44, 16, 30), pink, 0, 8, 0));
  g.add(mesh(new THREE.BoxGeometry(45, 0.8, 31), light, 0, 8, 0));
  for (let x = -18; x <= 18; x += 6) { archSlot(g, dark, x, 1.5, 15.1, 2.4, 4); archSlot(g, dark, x, 9.5, 15.1, 2, 3.2); }
  g.add(mesh(new THREE.BoxGeometry(46, 1, 32), light, 0, 16.4, 0));
  g.add(mesh(CYL(5.5, 6, 4, 16), pink, 0, 19, 0));
  g.add(domeMesh(5.5, light, 0, 21, 0, 1.3));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) chhatri(g, light, a * 19, 16.9, b * 12, 2.6);
  g.add(mesh(new THREE.BoxGeometry(80, 0.4, 70), lam(0x6f9a3e), 0, 0.2, 0));
};
LB.teenTalwar = (g) => {
  // Teen Talwar: three white swords standing up from a roundabout in Clifton
  const white = lam(0xf4f4f0), stone = lam(0xd8d0c0), grass = lam(0x6f9a3e);
  g.add(mesh(CYL(22, 22, 0.6, 30), grass, 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(10, 3, 10), stone, 0, 1.5, 0));
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI * 2 / 3, x = Math.sin(a) * 2.6, z = Math.cos(a) * 2.6, sw = new THREE.Group();
    sw.add(mesh(new THREE.BoxGeometry(1.4, 24, 0.4), white, 0, 15, 0));
    const tip = mesh(new THREE.ConeGeometry(0.99, 2.4, 4), white, 0, 28.2, 0); tip.rotation.y = Math.PI / 4; tip.scale.z = 0.3; sw.add(tip);
    sw.add(mesh(new THREE.BoxGeometry(4.2, 0.7, 0.9), white, 0, 3.4, 0));
    sw.add(mesh(CYL(0.45, 0.45, 2.8, 8), white, 0, 1.6, 0));
    sw.position.set(x, 1, z); sw.rotation.y = a; sw.rotation.z = Math.sin(a) * 0.06; sw.rotation.x = -Math.cos(a) * 0.06; g.add(sw);
  }  g.scale.setScalar(1.6);
};
LB.bahriaIcon = (g) => {
  // Bahria Icon Tower: the tallest building in Pakistan, a slim glass tower that narrows as it climbs, by the sea at Clifton
  const gm = windowMaterial(C.look.windows, true); gm.color.set(0x7fa9c8);
  g.add(mesh(new THREE.BoxGeometry(70, 16, 50), lam(0xd8d2c4), 0, 8, 0));
  g.add(mesh(new THREE.CylinderGeometry(15, 20, 190, 8), gm, 0, 111, -6));
  g.add(mesh(new THREE.CylinderGeometry(9, 15, 50, 8), gm, 0, 231, -6));
  g.add(mesh(new THREE.CylinderGeometry(0.6, 9, 22, 8), lam(0xc8d4dc), 0, 267, -6));
  const m2 = windowMaterial(C.look.windows, true); m2.color.set(0x9ab8cc);
  g.add(mesh(new THREE.CylinderGeometry(11, 13, 120, 8), m2, 34, 76, 6));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.seaView = (g) => {
  // Sea View: the long beach of Clifton, camel rides, food stalls with bright awnings and families at the water
  const sand = lam(0xe8d5a8), wet = lam(0xc9b48a);
  g.add(mesh(new THREE.BoxGeometry(320, 0.5, 120), sand, 0, 0.25, -30));
  g.add(mesh(new THREE.BoxGeometry(320, 0.3, 26), wet, 0, 0.2, -95));
  for (const [x, z, a, c] of [[-30, -40, 0.4, 0xc8102e], [-18, -55, 2.2, 0xf2c400], [8, -38, 1.2, 0x1f6b3a], [30, -60, 3.6, 0x1f4e9c], [52, -45, 0.9, 0xe83e8c]]) camel(g, x, z, a, 1.15, c);
  for (let k = 0; k < 7; k++) {
    const x = -70 + k * 22, c = [0xc8102e, 0x1f6b3a, 0xf2c400, 0x1f4e9c, 0xe83e8c][k % 5];
    g.add(mesh(new THREE.BoxGeometry(6, 2.6, 4), lam(0xe8e2d6), x, 1.3, 8));
    g.add(mesh(new THREE.BoxGeometry(7, 0.3, 5.2), lam(c), x, 3.2, 8.4));
  }
  for (const x of [-110, -90, 95, 120]) palmTree(g, x, 10, 9);
};
LB.tooba = (g) => {
  // Masjid-e-Tooba: one great shallow white dome over a round hall, and a single tall white minaret beside it
  const white = lam(0xf4f4f0), ring = lam(0xe2e0d8), dark = lam(0x5a6470);
  g.add(mesh(new THREE.BoxGeometry(150, 1.2, 130), lam(0xd8d0c0), 0, 0.6, 0));
  g.add(mesh(CYL(38, 38, 7, 48), ring, 0, 4.5, 0));
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; const s = mesh(new THREE.BoxGeometry(2.4, 4.6, 0.6), dark, Math.sin(a) * 38.1, 4.5, Math.cos(a) * 38.1); s.rotation.y = a; g.add(s); }
  const d = domeMesh(37, white, 0, 8, 0, 0.42); g.add(d);
  g.add(mesh(CYL(2.2, 2.6, 70, 12), white, 48, 35, -20));
  g.add(mesh(CYL(3.2, 3.2, 1.6, 12), ring, 48, 55, -20));
  g.add(mesh(new THREE.ConeGeometry(2.4, 8, 12), white, 48, 74, -20));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.merewether = (g) => {
  // Merewether Clock Tower: a Gothic tower of yellow stone at the end of the main road through the old business district
  const stone = lam(0xd8bc88), dark = lam(0x6a5440);
  g.add(mesh(CYL(16, 16, 0.6, 24), lam(0x9a9a92), 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(10, 6, 10), stone, 0, 3, 0));
  g.add(mesh(new THREE.BoxGeometry(7.5, 24, 7.5), stone, 0, 18, 0));
  for (let k = 0; k < 4; k++) { const f = new THREE.Group(); f.rotation.y = k * Math.PI / 2; g.add(f); archSlot(f, dark, 0, 0, 5.1, 3, 3.6); archSlot(f, dark, 0, 10, 3.85, 1.4, 4); }
  clockFaces(g, 0, 26, 0, 8);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(new THREE.ConeGeometry(0.7, 5, 6), stone, a * 4, 32.5, b * 4));
  const sp = mesh(new THREE.ConeGeometry(4.6, 10, 4), stone, 0, 35, 0); sp.rotation.y = Math.PI / 4; g.add(sp);
};

// ---------- Mumbai ----------
LB.gateway = (g) => {
  // the Gateway of India: a great yellow basalt arch on the harbour front, with the red domes of the Taj hotel behind
  const stone = lam(0xd8b87e), dark = lam(0x6a5440), water = lam(0x3f7a8a, { emissive: 0x0d2630 }), plaza = lam(0xcfc6b4);
  g.add(mesh(new THREE.BoxGeometry(160, 0.6, 70), plaza, 0, 0.3, 10));
  g.add(mesh(new THREE.BoxGeometry(420, 0.4, 200), water, 0, 0.35, -130));
  g.add(mesh(new THREE.BoxGeometry(30, 26, 14), stone, 30, 13, -10));
  archSlot(g, dark, 30, 0, -2.9, 11, 18);
  for (const s of [-1, 1]) {
    g.add(mesh(CYL(2.4, 2.6, 30, 8), stone, 30 + s * 15, 15, -3)); g.add(domeMesh(2.6, stone, 30 + s * 15, 30, -3, 1.4));
    archSlot(g, dark, 30 + s * 9.5, 3, -2.9, 3, 7);
  }
  g.add(domeMesh(5, stone, 30, 26, -10, 0.8));
  // the Taj Mahal Palace: grey and cream stone, many floors of arched windows, and red domes
  const taj = lam(0xd8ccb4), red = lam(0xb0402e), win = lam(0x5a5048);
  g.add(mesh(new THREE.BoxGeometry(90, 30, 26), taj, -40, 15, -30));
  for (let y = 4; y < 28; y += 5) for (let x = -82; x <= 2; x += 6) g.add(mesh(new THREE.BoxGeometry(2.2, 2.8, 0.3), win, x, y, -16.8));
  g.add(mesh(CYL(9, 9, 6, 16), taj, -40, 33, -30)); g.add(domeMesh(9, red, -40, 36, -30, 1.25));
  for (const x of [-80, -60, -20, 0]) { g.add(mesh(CYL(3.6, 3.6, 3, 10), taj, x, 31.5, -22)); g.add(domeMesh(3.6, red, x, 33, -22, 1.2)); }
};
LB.csmt = (g) => {
  // Chhatrapati Shivaji Maharaj Terminus: the great Gothic station, a ribbed stone dome over the middle and turrets on every corner
  const stone = lam(0xd8bc8e), band = lam(0x9a5a3a), dark = lam(0x5a4638), dome = lam(0xc0a888);
  g.add(mesh(new THREE.BoxGeometry(40, 30, 30), stone, 0, 15, -6));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(46, 20, 18), stone, s * 43, 10, -2));
    g.add(mesh(new THREE.BoxGeometry(16, 24, 22), stone, s * 70, 12, 6));
    for (const y of [7, 14]) g.add(mesh(new THREE.BoxGeometry(46.4, 0.8, 18.4), band, s * 43, y, -2));
    for (let x = 4; x < 44; x += 5) { archSlot(g, dark, s * (20 + x), 2, 7.1, 2.2, 3.6); archSlot(g, dark, s * (20 + x), 9.5, 7.1, 1.8, 2.6); }
    for (const dx of [-7, 7]) { g.add(mesh(CYL(1.4, 1.4, 30, 8), stone, s * 70 + dx, 15, 17)); g.add(mesh(new THREE.ConeGeometry(1.6, 5, 8), dome, s * 70 + dx, 32.5, 17)); }
    const hip = mesh(new THREE.ConeGeometry(9, 9, 4), band, s * 70, 28.5, 6); hip.rotation.y = Math.PI / 4; g.add(hip);
  }
  for (const y of [10, 20]) g.add(mesh(new THREE.BoxGeometry(40.4, 0.8, 30.4), band, 0, y, -6));
  archSlot(g, dark, 0, 2, 9.1, 8, 10); archSlot(g, dark, 0, 21, 9.1, 6, 5);
  g.add(mesh(CYL(9, 10, 10, 8), stone, 0, 35, -6));
  g.add(domeMesh(9, dome, 0, 40, -6, 1.35));
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rib = mesh(new THREE.BoxGeometry(0.5, 12, 0.5), band, Math.sin(a) * 8.2, 44, -6 + Math.cos(a) * 8.2); rib.rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); g.add(rib); }
  g.add(mesh(CYL(0.6, 0.9, 6, 8), lam(0x8a7a60), 0, 55, -6));
  for (const [x, z] of [[-20, 9], [20, 9], [-20, -21], [20, -21]]) { g.add(mesh(CYL(1.6, 1.6, 36, 8), stone, x, 18, z)); g.add(mesh(new THREE.ConeGeometry(1.8, 6, 8), dome, x, 39, z)); }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.rajabai = (g) => {
  // Rajabai Clock Tower: a slim Gothic tower over the university gardens, with a lantern and spire on top
  const stone = lam(0xd8c8a0), band = lam(0xa88a5a), dark = lam(0x5a4c3c);
  g.add(mesh(new THREE.BoxGeometry(110, 0.5, 60), lam(0x5f8a3a), 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(70, 14, 16), stone, -20, 7, -14));
  for (let x = -52; x <= 12; x += 6) archSlot(g, dark, x, 2, -5.9, 2, 4);
  g.add(mesh(new THREE.BoxGeometry(12, 50, 12), stone, 30, 25, -6));
  for (const y of [14, 28, 42]) g.add(mesh(new THREE.BoxGeometry(12.6, 0.8, 12.6), band, 30, y, -6));
  clockFaces(g, 30, 46, -6, 12);
  g.add(mesh(new THREE.BoxGeometry(9, 12, 9), stone, 30, 56, -6));
  for (let k = 0; k < 4; k++) { const f = new THREE.Group(); f.position.set(30, 0, -6); f.rotation.y = k * Math.PI / 2; g.add(f); archSlot(f, dark, 0, 51, 4.6, 3, 6); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(new THREE.ConeGeometry(0.9, 7, 6), stone, 30 + a * 5.5, 65, -6 + b * 5.5));
  const sp = mesh(new THREE.ConeGeometry(5.8, 20, 8), band, 30, 72, -6); g.add(sp);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.wankhede = (g) => {
  // Wankhede Stadium: the cricket ground by Marine Drive, its white sail roofs over the stands and tall floodlights
  const stand = lam(0xd8d4cc), seat = lam(0x1f5fa8), field = lam(0x4f8f3a), roof = lam(0xf4f4f0);
  const og = new THREE.Group(); og.scale.set(1.1, 1, 1); g.add(og);
  og.add(mesh(CYL(62, 62, 0.4, 40), field, 0, 0.3, 0));
  og.add(mesh(new THREE.BoxGeometry(4, 0.5, 22), lam(0xc8b48a), 0, 0.5, 0));
  const st = new THREE.Mesh(new THREE.CylinderGeometry(84, 64, 22, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0x1f5fa8, side: THREE.DoubleSide })); st.position.y = 11; og.add(st);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(85, 85, 24, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0xd8d4cc, side: THREE.DoubleSide })); outer.position.y = 12; og.add(outer);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = mesh(new THREE.ConeGeometry(14, 8, 3), roof, Math.sin(a) * 80, 27, Math.cos(a) * 80); r.rotation.y = a; r.rotation.x = Math.PI / 2.4; og.add(r); }
  for (const [x, z] of [[-90, -60], [90, -60], [-90, 60], [90, 60]]) { g.add(mesh(CYL(0.9, 1.3, 55, 8), stand, x, 27.5, z)); g.add(mesh(new THREE.BoxGeometry(10, 5, 1), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), x, 56, z)); }
  void seat;
};
LB.chowpatty = (g) => {
  // Girgaum Chowpatty: the city beach at the end of Marine Drive, bhel puri stalls, kites, and families at the water
  const sand = lam(0xd8c49a), wet = lam(0xb8a47a);
  g.add(mesh(new THREE.BoxGeometry(260, 1, 110), sand, 0, 0.5, -25));
  g.add(mesh(new THREE.BoxGeometry(260, 1.1, 24), wet, 0, 0.5, -86));
  const cols = [0xc8102e, 0xf2c400, 0x1f6b3a, 0x1f4e9c, 0xff9933, 0xe83e8c];
  for (let k = 0; k < 9; k++) {
    const x = -88 + k * 22, c = cols[k % cols.length];
    g.add(mesh(new THREE.BoxGeometry(6, 2.4, 4), lam(0xe8e2d6), x, 1.2, 10));
    g.add(mesh(new THREE.BoxGeometry(7, 0.3, 5.2), lam(c), x, 3.0, 10.4));
    g.add(mesh(new THREE.ConeGeometry(2.4, 1.2, 8), lam(cols[(k + 2) % cols.length]), x + 8, 2.6, -20)); g.add(mesh(CYL(0.06, 0.06, 2.4, 4), lam(0x5a4632), x + 8, 1.2, -20));
  }
  // kites up over the sand
  for (const [x, y, z, c] of [[-40, 34, -40, 0xc8102e], [10, 42, -55, 0xf2c400], [50, 30, -35, 0x1f6b3a]]) { const kt = mesh(new THREE.BoxGeometry(2.4, 2.4, 0.1), lam(c), x, y, z); kt.rotation.z = Math.PI / 4; g.add(kt); }
  for (const x of [-120, -100, 105, 125]) palmTree(g, x, 18, 10);
};
LB.antilia = (g) => {
  // Antilia: the odd tower on Altamount Road, floors stacked out of line with gardens hanging off the terraces
  const conc = lam(0xb8b0a0), glass = windowMaterial(C.look.windows, true), green = lam(0x4f7f32);
  glass.color.set(0x8a9aa6);
  let y = 0;
  for (let k = 0; k < 9; k++) {
    const h = 12 + (k % 3) * 4, w = 30 - (k % 2) * 6, dx = ((k * 7) % 5 - 2) * 2.4, dz = ((k * 3) % 4 - 1.5) * 2.4;
    g.add(mesh(new THREE.BoxGeometry(w, h, 24), glass, dx, y + h / 2, dz));
    g.add(mesh(new THREE.BoxGeometry(w + 6, 1.2, 28), conc, dx, y + h + 0.6, dz));
    if (k % 2) g.add(mesh(new THREE.BoxGeometry(w + 4, 1.6, 4), green, dx, y + h + 1.8, dz + 12));
    y += h + 1.2;
  }
  g.add(mesh(new THREE.BoxGeometry(8, 22, 8), conc, 18, y / 2, -10));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.hajiAli = (g) => {
  // Haji Ali Dargah: the white shrine with its domes and minaret on a rock in the sea, reached by a long low causeway
  const white = lam(0xf4f2ea), rock = lam(0x6b6560), path = lam(0xb8b0a0);
  g.add(mesh(CYL(34, 40, 4, 16), rock, 0, 0.5, 0));
  g.add(mesh(new THREE.BoxGeometry(5, 1.2, 420), path, 0, 0.4, 230));
  g.add(mesh(new THREE.BoxGeometry(40, 10, 28), white, 0, 7, 0));
  g.add(mesh(CYL(7, 7, 5, 16), white, 0, 14.5, 0)); g.add(domeMesh(7, white, 0, 17, 0, 1.35));
  for (const [x, z] of [[-14, -8], [14, -8], [-14, 8], [14, 8]]) g.add(domeMesh(3, white, x, 12, z, 1.3));
  g.add(mesh(CYL(1.6, 2, 34, 10), white, 18, 17, -10)); g.add(mesh(CYL(2.4, 2.4, 1.2, 10), white, 18, 28, -10)); g.add(mesh(new THREE.ConeGeometry(1.6, 5, 10), white, 18, 36.5, -10));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.seaLink = (g) => {
  // the Bandra Worli Sea Link: a long road bridge over the bay, its cables fanning out from tall concrete towers
  const conc = lam(0xd8d4cc), cable = lam(0xe8e4dc);
  g.add(mesh(new THREE.BoxGeometry(1400, 2.4, 24), conc, 0, 22, 0));
  for (let x = -680; x <= 680; x += 50) g.add(mesh(CYL(1.6, 2, 22, 8), conc, x, 11, 0));
  for (const px of [-160, 160]) {
    // an upside down Y: two legs that meet above the deck and carry on up as one
    for (const s of [-1, 1]) { const leg = mesh(new THREE.BoxGeometry(3, 70, 3), conc, px, 35, s * 9); leg.rotation.x = -s * 0.14; g.add(leg); }
    g.add(mesh(new THREE.BoxGeometry(4, 60, 4), conc, px, 98, 0));
    for (let k = 1; k <= 9; k++) for (const d of [-1, 1]) {
      const bx = px + d * k * 15, top = 120 - k * 3, dx = bx - px, dy = 23.5 - top;
      const c = mesh(new THREE.BoxGeometry(Math.hypot(dx, dy), 0.3, 0.3), cable, (px + bx) / 2, (top + 23.5) / 2, 0);
      c.rotation.z = Math.atan2(dy, dx); g.add(c);
    }
  }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.worliTowers = (g) => {
  // Worli: the new supertall apartment towers, white and glass, standing over the old mill district
  const cols = [0xf2f0ea, 0xa9bccb, 0xe8e4dc, 0x8fa9bf];
  [[0, 0, 30, 280], [44, -24, 26, 230], [-40, -18, 26, 190], [20, 40, 22, 150]].forEach(([x, z, w, h], i) => {
    const m = windowMaterial(C.look.windows, i % 2 === 1); m.color.set(cols[i]);
    g.add(mesh(new THREE.BoxGeometry(w, h, w * 0.8), m, x, h / 2, z));
    g.add(mesh(new THREE.BoxGeometry(w * 0.6, 14, w * 0.5), lam(0xd8d4cc), x, h + 7, z));
  });
  g.add(mesh(new THREE.BoxGeometry(120, 12, 80), lam(0xd8d0c0), 0, 6, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};

// ---------- Dhaka ----------
LB.sangsad = (g) => {
  // the National Parliament: Louis Kahn's great concrete blocks with huge round and triangle holes, standing in a lake
  const conc = lam(0xc8c0b0), dark = lam(0x2e2a26), water = lam(0x3f6a70, { emissive: 0x0a1c20 }), brick = lam(0xa8583c);
  g.add(mesh(new THREE.BoxGeometry(240, 0.5, 150), lam(0x6f9a3e), 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(200, 0.6, 50), water, 0, 0.4, 30));
  const holes = (x, z, w, ry, kind) => {
    const blk = new THREE.Group(); blk.position.set(x, 0, z); blk.rotation.y = ry; g.add(blk);
    blk.add(mesh(new THREE.BoxGeometry(w, 34, 12), conc, 0, 17, 0));
    for (let k = -1; k <= 1; k += 2) {
      if (kind === 'round') { const c = mesh(CYL(5, 5, 12.4, 20), dark, k * w * 0.25, 18, 0); c.rotation.x = Math.PI / 2; blk.add(c); }
      else { const tr = mesh(new THREE.CylinderGeometry(6, 6, 12.4, 3), dark, k * w * 0.25, 17, 0); tr.rotation.x = Math.PI / 2; blk.add(tr); }
    }
    for (let y = 6; y < 34; y += 9) blk.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.5, 12.2), lam(0xe8e2d4), 0, y, 0));
  };
  holes(-34, 0, 30, 0, 'round'); holes(34, 0, 30, 0, 'tri'); holes(0, 4, 26, 0, 'tri');
  holes(-50, -26, 26, Math.PI / 4, 'tri'); holes(50, -26, 26, -Math.PI / 4, 'round');
  g.add(mesh(new THREE.CylinderGeometry(28, 28, 44, 8), conc, 0, 22, -26));
  for (let k = 0; k < 8; k++) { const r = new THREE.Group(); r.position.set(0, 0, -26); r.rotation.y = k * Math.PI / 4; g.add(r); const c = mesh(CYL(3.5, 3.5, 4, 12), dark, 0, 30, 27); c.rotation.x = Math.PI / 2; r.add(c); }
  for (const x of [-110, 110]) g.add(mesh(new THREE.BoxGeometry(18, 8, 30), brick, x, 4, -20));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.shaheedMinar = (g) => {
  // the Shaheed Minar: white columns, the middle ones bent forward at the top, in front of a big red disc, on a raised platform
  const white = lam(0xf4f4f0), red = lam(0xd42a3a), step = lam(0xd8d4cc);
  g.add(mesh(new THREE.BoxGeometry(60, 1.6, 40), step, 0, 0.8, 0));
  g.add(mesh(new THREE.BoxGeometry(46, 1.4, 26), step, 0, 2.3, -4));
  const disc = mesh(CYL(9, 9, 0.6, 32), red, 0, 14, -10); disc.rotation.x = Math.PI / 2; g.add(disc);
  const col = (x, h, w, bend) => {
    for (const dx of [-w / 2, w / 2]) g.add(mesh(new THREE.BoxGeometry(0.8, h, 0.8), white, x + dx, 3 + h / 2, -6));
    for (let y = 3 + h * 0.3; y < 3 + h; y += h * 0.22) g.add(mesh(new THREE.BoxGeometry(w, 0.5, 0.6), white, x, y, -6));
    if (bend) { const top = new THREE.Group(); top.position.set(x, 3 + h, -6); top.rotation.x = 0.7; g.add(top);
      for (const dx of [-w / 2, w / 2]) top.add(mesh(new THREE.BoxGeometry(0.8, 6, 0.8), white, dx, 3, 0)); top.add(mesh(new THREE.BoxGeometry(w + 0.8, 0.8, 0.8), white, 0, 6, 0)); }
    else g.add(mesh(new THREE.BoxGeometry(w + 0.8, 0.8, 0.8), white, x, 3 + h, -6));
  };
  col(0, 18, 7, true); col(-8, 13, 4, false); col(8, 13, 4, false); col(-14, 10, 3, false); col(14, 10, 3, false);
};
LB.curzonHall = (g) => {
  // Curzon Hall: the red brick university hall, Mughal arches and little domed kiosks over a European front
  const brick = lam(0xb05a3c), trim = lam(0xf0e6d0), dark = lam(0x3a2a22);
  g.add(mesh(new THREE.BoxGeometry(110, 0.5, 70), lam(0x6f9a3e), 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(70, 14, 18), brick, 0, 7, -10));
  for (const y of [6.5, 14]) g.add(mesh(new THREE.BoxGeometry(70.4, 0.7, 18.4), trim, 0, y, -10));
  for (let x = -32; x <= 32; x += 6) archSlot(g, dark, x, 1, -0.9, 2.6, 4);
  for (let x = -32; x <= 32; x += 6) archSlot(g, dark, x, 8, -0.9, 2, 3);
  g.add(mesh(new THREE.BoxGeometry(16, 20, 20), brick, 0, 10, -8)); archSlot(g, dark, 0, 1, 2.1, 6, 10);
  g.add(domeMesh(5, trim, 0, 20, -8, 1.2));
  for (const x of [-34, -8, 8, 34]) chhatri(g, trim, x, 14, -2, 2.2);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.hatirjheel = (g) => {
  // Hatirjheel: the long lake through the city, with curved white bridges and a dancing fountain
  const water = lam(0x3f7a8a, { emissive: 0x0d2630 }), white = lam(0xf2f2ee), bank = lam(0x6f9a3e);
  g.add(mesh(new THREE.BoxGeometry(420, 0.5, 120), bank, 0, 0.25, -60));
  g.add(mesh(new THREE.BoxGeometry(400, 0.6, 80), water, 0, 0.4, -60));
  for (const [x, w] of [[-110, 90], [80, 110]]) {
    for (let k = 0; k <= 12; k++) { const f = k / 12, a = (f - 0.5) * Math.PI; g.add(mesh(new THREE.BoxGeometry(w / 12 + 0.4, 1, 10), white, x - w / 2 + f * w, 1 + Math.cos(a) * 9, -60)); }
    for (const s of [-1, 1]) { const arc = mesh(new THREE.TorusGeometry(w * 0.45, 0.6, 6, 24, Math.PI), white, x, 1, -60 + s * 5); g.add(arc); }
  }
  for (let k = 0; k < 7; k++) g.add(mesh(CYL(0.4, 0.8, 6 + (k % 3) * 4, 6), lam(0xd8f0f4, { emissive: 0x405860 }), -20 + k * 6, 3 + (k % 3) * 2, -60));
  for (const x of [-190, -150, 150, 190]) palmTree(g, x, -10, 10);
};
LB.gulshan = (g) => {
  // Gulshan: glass towers of the banks and new offices over Gulshan Lake
  const cols = [0x8fa9bf, 0xe8e4dc, 0x6d8ba3, 0xf2f0ea];
  [[0, -10, 26, 150], [40, -30, 22, 120], [-36, -26, 22, 100], [70, 0, 18, 80], [-66, 4, 18, 70]].forEach(([x, z, w, h], i) => {
    const m = windowMaterial(C.look.windows, i % 2 === 0); m.color.set(cols[i % cols.length]);
    g.add(mesh(new THREE.BoxGeometry(w, h, w * 0.85), m, x, h / 2, z));
    g.add(mesh(new THREE.BoxGeometry(w + 1, 2, w * 0.85 + 1), lam(0xd8d4cc), x, h + 1, z));
  });
  g.add(mesh(new THREE.BoxGeometry(200, 0.6, 40), lam(0x3f6a70, { emissive: 0x0a1c20 }), 0, 0.4, -70));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.baitulMukarram = (g) => {
  // Baitul Mukarram: the national mosque, a plain white cube like the Kaaba, with wide terraces in front
  const white = lam(0xf4f2ea), shade = lam(0x5a6470), step = lam(0xd8d0c0);
  g.add(mesh(new THREE.BoxGeometry(90, 2, 60), step, 0, 1, 0));
  g.add(mesh(new THREE.BoxGeometry(38, 34, 38), white, 0, 19, -8));
  for (let y = 8; y < 34; y += 8) for (let x = -14; x <= 14; x += 7) g.add(mesh(new THREE.BoxGeometry(3, 4.5, 0.3), shade, x, y, 11.2));
  g.add(mesh(new THREE.BoxGeometry(39, 1.2, 39), lam(0xc8c0b0), 0, 36.5, -8));
  g.add(mesh(new THREE.BoxGeometry(60, 10, 10), white, 0, 7, 18)); for (let x = -26; x <= 26; x += 6.5) archSlot(g, shade, x, 2, 23.1, 3, 5);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.ahsanManzil = (g) => {
  // Ahsan Manzil: the Pink Palace of the Nawabs on the river, its tall dome over a wide double stair
  const pink = lam(0xe0a0b0), trim = lam(0xf4eee6), dark = lam(0x4a3438), dome = lam(0xd0909e), water = lam(0x5a7a70, { emissive: 0x101c18 });
  g.add(mesh(new THREE.BoxGeometry(300, 0.6, 120), water, 0, 0.35, -110));
  g.add(mesh(new THREE.BoxGeometry(84, 18, 22), pink, 0, 9, -12));
  for (const y of [8.5, 17.5]) g.add(mesh(new THREE.BoxGeometry(84.4, 0.8, 22.4), trim, 0, y, -12));
  for (let x = -38; x <= 38; x += 5) { archSlot(g, dark, x, 1.5, -0.9, 2.4, 5); archSlot(g, dark, x, 10, -0.9, 2.2, 5); }
  g.add(mesh(new THREE.BoxGeometry(22, 4, 14), trim, 0, 2, 4));
  g.add(mesh(CYL(7, 7, 8, 8), pink, 0, 22, -12)); g.add(domeMesh(7, dome, 0, 26, -12, 1.5));
  g.add(mesh(CYL(0.5, 0.5, 4, 6), trim, 0, 38, -12));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.lalbagh = (g) => {
  // Lalbagh Fort: the unfinished Mughal fort of red brick, the tomb of Pari Bibi with its dome, a gate and a mosque
  const brick = lam(0xa8503a), stone = lam(0xe8dcc0), dark = lam(0x3a2622), grass = lam(0x6f9a3e);
  g.add(mesh(new THREE.BoxGeometry(160, 0.5, 120), grass, 0, 0.25, -30));
  g.add(mesh(new THREE.BoxGeometry(160, 9, 2.5), brick, 0, 4.5, 30));
  g.add(mesh(new THREE.BoxGeometry(18, 16, 6), brick, 0, 8, 30)); archSlot(g, dark, 0, 0, 33.1, 6, 8);
  for (const x of [-9, 9]) { g.add(mesh(CYL(1.6, 1.6, 20, 8), brick, x, 10, 30)); chhatri(g, stone, x, 20, 30, 1.8); }
  g.add(mesh(new THREE.BoxGeometry(22, 10, 22), stone, 0, 5, -30));
  for (let k = 0; k < 4; k++) { const f = new THREE.Group(); f.position.set(0, 0, -30); f.rotation.y = k * Math.PI / 2; g.add(f); archSlot(f, dark, 0, 1, 11.1, 4, 6); }
  g.add(mesh(CYL(6, 6, 3, 8), stone, 0, 11.5, -30)); g.add(domeMesh(6, lam(0xb8a070), 0, 13, -30, 1.2));
  for (const [x, z] of [[-11, -19], [11, -19], [-11, -41], [11, -41]]) chhatri(g, stone, x, 10, z, 1.6);
  g.add(mesh(new THREE.BoxGeometry(30, 8, 12), brick, 50, 4, -40)); for (const x of [40, 50, 60]) g.add(domeMesh(3.5, brick, x, 8, -40, 1.1));
};
LB.shapla = (g) => {
  // Shapla Chattar: the great white water lily of Motijheel, a fountain in the middle of a roundabout
  const white = lam(0xf6f4ee), water = lam(0x5aa0b0, { emissive: 0x10282e }), grass = lam(0x6f9a3e);
  g.add(mesh(CYL(26, 26, 0.6, 32), grass, 0, 0.3, 0));
  g.add(mesh(CYL(18, 18, 1.4, 32), lam(0xd8d0c0), 0, 0.7, 0)); g.add(mesh(CYL(16.5, 16.5, 1.5, 32), water, 0, 0.8, 0));
  g.add(mesh(CYL(1.6, 2, 8, 10), white, 0, 4, 0));
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 10; k++) {
    const a = (k + ring * 0.5) / 10 * Math.PI * 2, p = new THREE.Group(); p.position.set(0, 8 + ring * 1.2, 0); p.rotation.y = a; g.add(p);
    const leaf = mesh(new THREE.SphereGeometry(1, 10, 8), white, 0, 2.6, 3.6 - ring); leaf.scale.set(1.6, 4.2, 0.5); leaf.rotation.x = 0.7 - ring * 0.35; p.add(leaf);
  }
  g.add(mesh(new THREE.SphereGeometry(1.6, 10, 8), lam(0xf2d060), 0, 10.5, 0));
};

// ---------- Tehran ----------
LB.azadi = (g) => {
  // the Azadi Tower: white marble legs that sweep up into one, a tall pointed arch through the middle, in a great square
  const marble = lam(0xeeeae0), shade = lam(0xb8b4aa), blue = lam(0x3a7ab0), plaza = lam(0xd0ccc0), grass = lam(0x6f9a3e);
  g.add(mesh(CYL(110, 110, 0.5, 40), grass, 0, 0.25, 0)); g.add(mesh(CYL(70, 70, 0.6, 40), plaza, 0, 0.35, 0));
  // each side is a stack of slabs leaning in, so the outline curves like the real tower
  for (const s of [-1, 1]) {
    for (let k = 0; k < 10; k++) {
      const y = 2 + k * 4.2, f = k / 9, x = s * (19 - f * f * 10), w = 12 - f * 5;
      g.add(mesh(new THREE.BoxGeometry(w, 4.4, 24 - f * 8), marble, x, y, 0)); g.add(mesh(new THREE.BoxGeometry(w + 0.2, 0.3, 24.2 - f * 8), shade, x, y + 2.1, 0));
    }
  }
  // the pointed arch between the legs, and the solid block on top
  for (let k = 0; k < 6; k++) { const f = k / 5, y = 26 + k * 3, hw = 9 - f * 8; g.add(mesh(new THREE.BoxGeometry(2 * (16 - hw), 3.2, 18), marble, 0, y, 0)); void hw; }
  g.add(mesh(new THREE.BoxGeometry(22, 8, 16), marble, 0, 46, 0));
  g.add(mesh(new THREE.BoxGeometry(14, 5, 12), shade, 0, 52.5, 0));
  for (const [x, z] of [[-4, 6.1], [4, 6.1]]) g.add(mesh(new THREE.BoxGeometry(5, 3, 0.3), blue, x, 46, z));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.milad = (g) => {
  // the Milad Tower: a tall concrete shaft with a big pod near the top and a long mast above
  const conc = lam(0xd8d4cc), glass = lam(0x6f8fa8, { emissive: 0x101a22 }), white = lam(0xf2f2ee);
  g.add(mesh(CYL(46, 46, 0.5, 8), lam(0xc8c4b8), 0, 0.25, 0));
  g.add(mesh(CYL(30, 34, 14, 8), conc, 0, 7, 0));
  g.add(mesh(CYL(7, 9, 300, 8), conc, 0, 150, 0));
  g.add(mesh(CYL(20, 16, 10, 16), glass, 0, 255, 0)); g.add(mesh(CYL(24, 20, 14, 16), white, 0, 267, 0)); g.add(mesh(CYL(18, 24, 10, 16), glass, 0, 279, 0));
  g.add(mesh(CYL(14, 18, 4, 16), white, 0, 286, 0));
  g.add(mesh(CYL(1.6, 3, 120, 8), white, 0, 348, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.tabiat = (g) => {
  // the Tabiat Bridge: a long walking bridge over the highway between two parks, on branching steel legs like trees
  const steel = lam(0xd8d4cc), wood = lam(0x9a7a56), green = lam(0x4f7f32);
  const deck = (y) => g.add(mesh(new THREE.BoxGeometry(10, 1.2, 230), wood, 0, y, 45));
  deck(14); deck(8);
  for (const s of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(0.3, 1.4, 230), steel, s * 5, 15.3, 45)); g.add(mesh(new THREE.BoxGeometry(0.3, 6, 230), steel, s * 5, 11, 45)); }
  for (const z of [-50, -20, 10, 30, 120, 150]) {
    g.add(mesh(CYL(0.8, 1.2, 8, 8), steel, 0, 4, z));
    for (const [dx, dz] of [[-4, -6], [4, -6], [-4, 6], [4, 6]]) { const b = mesh(CYL(0.4, 0.6, 9, 6), steel, dx / 2, 10.5, z + dz / 2); b.rotation.set(dz * 0.07, 0, -dx * 0.09); g.add(b); }
  }
  for (const z of [-70, 160]) { g.add(mesh(new THREE.BoxGeometry(80, 1, 40), green, 0, 0.5, z)); }
  for (const [x, z] of [[-24, -70], [20, -60], [-18, 160], [22, 168]]) { g.add(mesh(CYL(0.4, 0.6, 5, 6), lam(0x5a4632), x, 2.5, z)); g.add(mesh(new THREE.ConeGeometry(3, 10, 8), green, x, 9, z)); }
};
LB.golestan = (g) => {
  // Golestan Palace: the Qajar palace round a long garden pool, tiled walls in blue and yellow, the Shams-ol-Emareh tower
  const tile = lam(0x3a7ab0), yellow = lam(0xe0c070), white = lam(0xf0ebe0), dark = lam(0x2a2a3a), water = lam(0x5aa0c0, { emissive: 0x10283a });
  g.add(mesh(new THREE.BoxGeometry(100, 0.5, 70), lam(0x6f9a3e), 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(8, 0.7, 50), water, 0, 0.45, 4));
  g.add(mesh(new THREE.BoxGeometry(70, 12, 14), tile, 0, 6, -28));
  for (let x = -32; x <= 32; x += 4) g.add(mesh(new THREE.BoxGeometry(1.6, 9, 0.3), yellow, x, 6, -20.8));
  g.add(mesh(new THREE.BoxGeometry(16, 18, 16), white, 0, 9, -26)); archSlot(g, dark, 0, 2, -17.7, 8, 10);
  // Shams-ol-Emareh: the tall building with two little towers on top
  g.add(mesh(new THREE.BoxGeometry(14, 34, 12), white, 40, 17, -16));
  for (let y = 6; y < 30; y += 6) g.add(mesh(new THREE.BoxGeometry(9, 3.5, 0.3), tile, 40, y, -9.8));
  for (const dx of [-5, 5]) { g.add(mesh(new THREE.BoxGeometry(3.5, 8, 3.5), white, 40 + dx, 38, -16)); g.add(mesh(new THREE.ConeGeometry(2.6, 3, 4), tile, 40 + dx, 43.5, -16)); }
  for (const x of [-45, 45]) { g.add(mesh(CYL(0.5, 0.7, 6, 6), lam(0x5a4632), x, 3, 20)); g.add(mesh(new THREE.ConeGeometry(2.4, 10, 8), lam(0x2f5a2a), x, 10, 20)); }
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.bazaar = (g) => {
  // the Grand Bazaar: long brick halls under rows of little domes, an arched gate and a blue tiled front
  const brick = lam(0xc8a478), dome = lam(0xb8946a), tile = lam(0x2f6fb0), dark = lam(0x2a2a2a);
  for (const z of [-10, -40]) {
    g.add(mesh(new THREE.BoxGeometry(110, 9, 16), brick, 0, 4.5, z));
    for (let x = -50; x <= 50; x += 8) { g.add(domeMesh(3.6, dome, x, 9, z, 0.8)); g.add(mesh(CYL(0.6, 0.6, 1.2, 6), lam(0xf2f0ea), x, 12, z)); }
  }
  g.add(mesh(new THREE.BoxGeometry(22, 16, 4), tile, 0, 8, -1)); archSlot(g, dark, 0, 0, 1.1, 8, 9);
  for (let x = -8; x <= 8; x += 4) g.add(mesh(new THREE.BoxGeometry(1.4, 1.4, 0.3), lam(0xe0c070), x, 14, 1.2));
  for (let x = -46; x <= 46; x += 10) if (Math.abs(x) > 12) archSlot(g, dark, x, 0, -1.9, 4, 5);
};
LB.bagheMelli = (g) => {
  // the Bagh-e Melli gate: the old parade ground gate, tiled in blue with tall pillars and a crown of arches
  const tile = lam(0x2f6fb0), light = lam(0x8ac0e0), stone = lam(0xe8dcc0), dark = lam(0x1a2a3a);
  g.add(mesh(new THREE.BoxGeometry(80, 0.5, 40), lam(0xd0c8b8), 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(24, 20, 6), tile, 0, 10, -4)); archSlot(g, dark, 0, 0, -0.9, 10, 12);
  for (const s of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(4, 26, 6.4), light, s * 13, 13, -4)); g.add(mesh(new THREE.BoxGeometry(5, 2, 7), stone, s * 13, 26.5, -4)); }
  for (let x = -9; x <= 9; x += 6) { g.add(mesh(new THREE.BoxGeometry(4, 5, 6.2), tile, x, 22.5, -4)); archSlot(g, light, x, 21, -0.85, 2.4, 2.2); }
  for (let y = 4; y < 20; y += 5) for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(2.2, 2.2, 0.3), stone, s * 13, y, -0.7));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(24, 6, 2), stone, s * 28, 3, -4));
};
LB.cityTheatre = (g) => {
  // the City Theatre: a round brick drum with a ring of tall tiled columns and a tiled band under the roof, in Daneshjoo Park
  const brick = lam(0xa86a48), tile = lam(0x2f8a9a), col = lam(0xe8e0d0);
  g.add(mesh(new THREE.BoxGeometry(110, 0.5, 90), lam(0x6f9a3e), 0, 0.25, -10));
  g.add(mesh(CYL(22, 22, 20, 24), brick, 0, 10, -12));
  g.add(mesh(CYL(22.6, 22.6, 4, 24), tile, 0, 18, -12));
  g.add(mesh(CYL(23.5, 23.5, 1.2, 24), col, 0, 20.6, -12));
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; g.add(mesh(CYL(0.9, 0.9, 17, 8), col, Math.sin(a) * 25, 8.5, -12 + Math.cos(a) * 25)); }
  g.add(mesh(CYL(25.5, 25.5, 1.2, 24), col, 0, 17.4, -12));
  for (const [x, z] of [[-40, 10], [40, 10], [-44, -40], [44, -40]]) { g.add(mesh(CYL(0.4, 0.6, 5, 6), lam(0x5a4632), x, 2.5, z)); g.add(mesh(new THREE.SphereGeometry(4.5, 8, 6), lam(0x3f6b2f), x, 8, z)); }
};
LB.alborz = (g) => {
  // the Alborz mountains: the long wall of peaks right behind the city, snow on top, Damavand standing apart in the east
  const rock = lam(0x8a8078), dark = lam(0x6a625a), snow = lam(0xf4f6f8, { emissive: 0x303438 });
  const peak = (x, z, r, h, cap) => {
    g.add(mesh(new THREE.ConeGeometry(r, h, 7), (x / 100 | 0) % 2 ? rock : dark, x, h / 2, z));
    if (cap) g.add(mesh(new THREE.ConeGeometry(r * cap, h * cap, 7), snow, x, h * (1 - cap / 2) + 0.5, z));
  };
  for (let k = -9; k <= 9; k++) peak(k * 260, -1700 - (k * 137 % 3) * 120, 420, 700 + ((k * 7919) % 5) * 90, 0.32);
  for (let k = -8; k <= 8; k++) peak(k * 300 + 130, -1300, 300, 380 + ((k * 104729) % 4) * 60, 0);
  peak(3600, -2600, 900, 1600, 0.4);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};

// ---------- Havana ----------
LB.capitolio = (g) => {
  // El Capitolio: the long white stone capitol with a tall dome on a drum of columns, and a wide stair up to the portico
  const stone = lam(0xe8e2d2), shade = lam(0xb8b0a0), dome = lam(0xd8d0c0), gold = lam(0xc8a040), dark = lam(0x4a4440);
  g.add(mesh(new THREE.BoxGeometry(190, 0.6, 80), lam(0xc8c4b8), 0, 0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(180, 22, 34), stone, 0, 11, -14));
  for (let x = -84; x <= 84; x += 6) if (Math.abs(x) > 20) g.add(mesh(new THREE.BoxGeometry(2.4, 10, 0.3), dark, x, 13, 3.2));
  g.add(mesh(new THREE.BoxGeometry(180.4, 1.2, 34.4), shade, 0, 22.6, -14));
  // the portico: twelve columns under a pediment, and the stair
  for (let x = -18; x <= 18; x += 3.3) g.add(mesh(CYL(1, 1.1, 16, 10), stone, x, 14, 6));
  g.add(mesh(new THREE.BoxGeometry(42, 3, 10), stone, 0, 23.5, 6));
  const ped = mesh(new THREE.CylinderGeometry(22, 22, 3, 3, 1), stone, 0, 26.5, 6); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(0.35, 1, 1); g.add(ped);
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.BoxGeometry(34 - k * 2, 1, 2.2), shade, 0, 0.5 + k, 13 + k * -1.8 + 8));
  // the drum and the dome, with a lantern on top
  g.add(mesh(CYL(16, 16, 14, 24), stone, 0, 29, -14));
  for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; g.add(mesh(CYL(0.7, 0.7, 12, 6), shade, Math.sin(a) * 16.6, 29, -14 + Math.cos(a) * 16.6)); }
  g.add(mesh(CYL(15, 16, 4, 24), shade, 0, 38, -14));
  g.add(domeMesh(15, dome, 0, 40, -14, 1.7));
  g.add(mesh(CYL(3, 3, 6, 10), stone, 0, 68, -14)); g.add(domeMesh(3, dome, 0, 71, -14, 1.2)); g.add(mesh(CYL(0.4, 0.4, 4, 6), gold, 0, 76, -14));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.cathedral = (g) => {
  // the Cathedral of Havana: a wavy baroque front of coral stone between two uneven bell towers, on its cobbled square
  const coral = lam(0xc8b490), shade = lam(0x9a8a6a), dark = lam(0x3a342c), cobble = lam(0xa89c88);
  g.add(mesh(new THREE.BoxGeometry(70, 0.5, 50), cobble, 0, 0.25, 10));
  g.add(mesh(new THREE.BoxGeometry(30, 22, 20), coral, 0, 11, -10));
  for (let k = 0; k < 5; k++) { const x = -12 + k * 6, h = 4 + Math.sin(k / 4 * Math.PI) * 5; g.add(mesh(CYL(2.6, 2.6, h, 12, 1, false, 0, Math.PI), coral, x, 22 + h / 2, 0)); }
  for (const x of [-6, 6]) for (const y of [3, 12]) g.add(mesh(CYL(0.7, 0.8, 8, 8), shade, x, y + 4, 0.4));
  archSlot(g, dark, 0, 0, 0.1, 4, 6); for (const x of [-10, 10]) archSlot(g, dark, x, 0, 0.1, 3, 5); archSlot(g, dark, 0, 13, 0.1, 3, 4);
  for (const [x, h] of [[-19, 34], [19, 30]]) {
    g.add(mesh(new THREE.BoxGeometry(8, h, 8), coral, x, h / 2, -6));
    g.add(mesh(new THREE.BoxGeometry(6, 6, 6), coral, x, h + 3, -6)); archSlot(g, dark, x, h, -2.9, 2.4, 3.6);
    g.add(domeMesh(3, shade, x, h + 6, -6, 1.2));
  }
  for (const x of [-30, 30]) g.add(mesh(new THREE.BoxGeometry(16, 10, 6), lam(0xe8c86a), x, 5, 30));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.morro = (g) => {
  // El Morro: the old stone castle on the rocks at the harbour mouth, its sloping walls and the white lighthouse
  const stone = lam(0xc8b48c), dark = lam(0x8a7a5a), rock = lam(0x6a6258), white = lam(0xf4f2ea), red = lam(0xa83a2a);
  g.add(mesh(new THREE.CylinderGeometry(110, 130, 10, 9), rock, 0, 1, -20));
  const wall = mesh(new THREE.CylinderGeometry(70, 82, 22, 5), stone, 0, 16, -20); wall.rotation.y = 0.3; g.add(wall);
  g.add(mesh(new THREE.BoxGeometry(60, 10, 40), dark, -10, 31, -26));
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.add(mesh(new THREE.BoxGeometry(5, 3, 3), stone, Math.sin(a) * 74, 28.5, -20 + Math.cos(a) * 74)); }
  // the lighthouse on the point
  g.add(mesh(CYL(4, 5, 34, 12), white, 46, 44, 18)); g.add(mesh(CYL(5.5, 5.5, 2, 12), dark, 46, 62, 18));
  g.add(mesh(CYL(3, 3, 5, 12), lam(0xfff2c0, { emissive: 0x806020 }), 46, 65.5, 18)); g.add(domeMesh(3.2, red, 46, 68, 18, 1));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.hotelNacional = (g) => {
  // the Hotel Nacional: cream walls with two square towers and red tile roofs, on its hill above the Malecón, palms in front
  const cream = lam(0xf0e2c0), red = lam(0xb05a3a), dark = lam(0x4a4440), grass = lam(0x6f9a3e);
  g.add(mesh(new THREE.BoxGeometry(130, 3, 80), grass, 0, 1.5, -10));
  g.add(mesh(new THREE.BoxGeometry(80, 30, 18), cream, 0, 18, -20));
  for (const x of [-40, 40]) g.add(mesh(new THREE.BoxGeometry(16, 30, 40), cream, x, 18, -10));
  for (let y = 7; y < 32; y += 4) for (let x = -34; x <= 34; x += 4) g.add(mesh(new THREE.BoxGeometry(1.6, 2.4, 0.3), dark, x, y, -10.8));
  for (const x of [-14, 14]) { g.add(mesh(new THREE.BoxGeometry(12, 46, 12), cream, x, 26, -22)); const r = mesh(new THREE.ConeGeometry(9.5, 6, 4), red, x, 52, -22); r.rotation.y = Math.PI / 4; g.add(r); }
  for (const x of [-40, 40]) { const r = mesh(new THREE.ConeGeometry(14, 6, 4), red, x, 36, -10); r.rotation.y = Math.PI / 4; r.scale.z = 2; g.add(r); }
  for (const x of [-30, -15, 0, 15, 30]) palmTree(g, x, 22, 14);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.habanaLibre = (g) => {
  // the Habana Libre: the 1950s hotel tower, a tall slab over a low block with a tiled mural, and Coppelia ice cream park next door
  const white = lam(0xe8e8e2), blue = lam(0x5a8ab0), mural = lam(0xe89a40), dark = lam(0x4a5058);
  const m = windowMaterial(C.look.windows, true); m.color.set(0xd8dce0);
  g.add(mesh(new THREE.BoxGeometry(60, 10, 40), white, 0, 5, -10));
  g.add(mesh(new THREE.BoxGeometry(50, 4, 0.3), mural, 0, 6, 10.2));
  g.add(mesh(new THREE.BoxGeometry(34, 110, 18), m, 0, 65, -16));
  for (let y = 14; y < 120; y += 4) g.add(mesh(new THREE.BoxGeometry(34.2, 0.6, 18.2), blue, 0, y, -16));
  g.add(mesh(new THREE.BoxGeometry(20, 8, 14), dark, 0, 124, -16));
  // Coppelia: the round concrete ice cream hall on its stalk, like a flying saucer in the trees
  g.add(mesh(CYL(3, 4, 8, 10), white, 50, 4, 14)); g.add(mesh(CYL(16, 12, 3, 20), white, 50, 9.5, 14));
  for (const [x, z] of [[34, 30], [66, 28], [70, 0]]) g.add(mesh(new THREE.SphereGeometry(5, 8, 6), lam(0x3f6b2f), x, 6, z));
};
LB.plazaRevolucion = (g) => {
  // the Plaza de la Revolución: the tall grey star-shaped tower of the José Martí memorial and the big steel face of Che on a ministry wall
  const stone = lam(0xc8c4b8), grey = lam(0x9a968c), wall = lam(0xd8d4ca), steel = lam(0x2a2a2a), plaza = lam(0x8a8a86);
  g.add(mesh(new THREE.BoxGeometry(240, 0.5, 200), plaza, 0, 0.25, -30));
  g.add(mesh(new THREE.BoxGeometry(40, 6, 40), stone, 0, 3, -60));
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, f = mesh(new THREE.BoxGeometry(5, 110, 10), stone, Math.sin(a) * 3, 61, -60 + Math.cos(a) * 3); f.rotation.y = a; g.add(f); }
  g.add(mesh(CYL(5, 5, 110, 10), grey, 0, 61, -60)); g.add(mesh(CYL(4, 5, 8, 10), stone, 0, 120, -60));
  g.add(mesh(new THREE.BoxGeometry(10, 8, 4), lam(0xf4f2ea), 0, 9, -36));
  // the ministry with the outline of Che in steel lines
  g.add(mesh(new THREE.BoxGeometry(70, 30, 20), wall, 80, 15, -30));
  const face = new THREE.Group(); face.position.set(80, 15, -19.6); face.scale.setScalar(1.6); g.add(face);
  for (const [x, y, w, h] of [[-6, 6, 14, 1], [-8, 5, 1, 6], [6, 3, 1, 8], [-2, -1, 1, 4], [2, -1, 1, 4], [-4, -6, 8, 1], [0, 9, 18, 1.2], [-9, 9, 1, 6]]) face.add(mesh(new THREE.BoxGeometry(w, h, 0.3), steel, x, y, 0));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.focsa = (g) => {
  // the FOCSA building: the 1950s apartment tower in white concrete, two wings in a wide V, the tallest in Cuba for decades
  const m = windowMaterial(C.look.windows, false); m.color.set(0xeceae4);
  for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(46, 120, 14), m, s * 18, 60, -10); w.rotation.y = s * 0.45; g.add(w); }
  g.add(mesh(new THREE.BoxGeometry(18, 124, 18), m, 0, 62, -22));
  g.add(mesh(new THREE.BoxGeometry(14, 10, 14), lam(0xd8d4cc), 0, 129, -22));
  g.add(mesh(new THREE.BoxGeometry(80, 8, 30), lam(0xd8d4cc), 0, 4, -6));
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};
LB.universidad = (g) => {
  // the University of Havana: the great stair up the hill to a columned hall, the bronze Alma Mater seated at the top
  const stone = lam(0xe8e2d2), shade = lam(0xb8b0a0), bronze = lam(0x6a5a3a), grass = lam(0x6f9a3e);
  g.add(mesh(new THREE.BoxGeometry(100, 12, 60), grass, 0, 6, -36));
  for (let k = 0; k < 14; k++) g.add(mesh(new THREE.BoxGeometry(34, 0.86, 2.2), k % 2 ? stone : shade, 0, 0.43 + k * 0.86, 10 - k * 2));
  g.add(mesh(new THREE.BoxGeometry(56, 16, 18), stone, 0, 20, -30));
  for (let x = -12; x <= 12; x += 3) g.add(mesh(CYL(0.9, 1, 13, 10), stone, x, 18.5, -20));
  const ped = mesh(new THREE.CylinderGeometry(16, 16, 3, 3, 1), stone, 0, 27, -20); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(0.35, 1, 1); g.add(ped);
  g.add(mesh(new THREE.BoxGeometry(4, 2.4, 4), shade, 0, 13, -16)); g.add(mesh(new THREE.BoxGeometry(2.4, 4, 2.4), bronze, 0, 16, -16)); g.add(mesh(new THREE.SphereGeometry(0.9, 8, 6), bronze, 0, 18.6, -16));
  for (const x of [-40, 40]) palmTree(g, x, -10, 14);
  g.traverse((o) => { if (o.material) o.material.fog = false; });
};

function buildLandmarks() {
  for (const lm of LMS) {
    const g = new THREE.Group(); g.name = 'lm:' + lm.build;
    (LB[lm.build] || LB.fountain)(g, lm);
    let x = lm.x, z = lm.z;
    const minOff = HW + (lm.clear || 60);
    if (lm.dist < minOff) {
      const o = {}; curveAt(lm.s, lm.side * (minOff + 10), o); x = o.x; z = o.z;
    } else if (!lm.sea && lm.dist > 650) {
      // pull ultra-distant landmarks (e.g. Ponte City) closer so they remain legible in the skyline
      const o = {}; curveAt(lm.s, lm.side * 540, o);
      if (nearestRoad(o.x, o.z).d > minOff) { x = o.x; z = o.z; }
    } else if (lm.sea && lm.dist > 950) {
      const o = {}; curveAt(lm.s, lm.side * 780, o);
      if (!coast || seaDist(o.x, o.z) < -80) { x = o.x; z = o.z; }
    }
    const y = lm.sea ? -0.5 : groundH(x, z) - 0.5;
    g.position.set(x, y, z);
    const o = {}; curveAt(lm.s, 0, o);
    g.rotation.y = Math.atan2(o.x - x, o.z - z); // face the road
    scene.add(g);
  }
}

// ---------- traffic ----------
const SAME = [], ONC = [];
let trafficLevel = 1;
const trafficBrakeMat = new THREE.MeshBasicMaterial({ color: 0xff2818, toneMapped: false });
const trafficBrakeGeo = new THREE.BoxGeometry(0.42, 0.13, 0.04);
function makeTrafficCar(onc) {
  const m = new THREE.Mesh(BOX, carMat); m.castShadow = true;
  const lm = new THREE.Mesh(BOX, lightMat); m.add(lm); m.userData.lights = lm;
  let brk = null;
  if (!onc) {
    brk = new THREE.Group(); brk.visible = false;
    for (const s of [-1, 1]) { const b = new THREE.Mesh(trafficBrakeGeo, trafficBrakeMat); b.position.set(s * 0.62, 0.72, 2.35); brk.add(b); }
    m.add(brk);
  }
  scene.add(m);
  return { mesh: m, brk, t: 0, d: 0, lane: 0, tl: 0, v: 0, vt: 0, len: 4.6, wid: 1.8, onc, kind: '', honked: 0, passed: false, braking: false, dy: 0 };
}
function assignType(car) {
  const ty = mpick(C.traffic);
  const body = mpick(ty.colors);
  const cg = carGeo(ty.kind, body, ty.extra);
  car.cg = cg; car.mesh.geometry = cg.g; car.mesh.userData.lights.geometry = cg.lg; car.len = cg.len; car.wid = cg.wid;
  if (car.brk) {
    const bz = ty.kind === 'van' ? cg.len / 2 + 0.115 : cg.len / 2 + 0.04;
    car.brk.children[0].position.set(-cg.wid * 0.34, cg.tailY, bz);
    car.brk.children[1].position.set(cg.wid * 0.34, cg.tailY, bz);
  }
  car.kind = ty.kind; car.wild = ty.wild || 0;
  car.vt = mr(ty.speed[0], ty.speed[1]) / 3.6 * (trafficLevel === 2 ? 0.7 : 1);
  car.v = car.vt;
}
function laneClear(t, lane, except, back, front, len) {
  const d = laneD(lane), hl = (len || (except && except.len) || 4.6) / 2;
  if (except !== player) {
    const pPad = player.len / 2 + hl;
    if (Math.abs(player.d - d) < (player.wid + 1.9) * 0.65 && player.t - t > -(back + pPad) && player.t - t < front + pPad) return false;
  }
  for (const c of SAME) {
    if (c === except) continue;
    const cPad = c.len / 2 + hl;
    if ((Math.abs(c.d - d) < (c.wid + 2.0) * 0.65 || c.tl === lane) && c.t - t > -(back + cPad) && c.t - t < front + cPad) return false;
  }
  return true;
}
function spawnSame(car, ahead) {
  assignType(car);
  const heavy = car.kind === 'truck' || car.kind === 'bus' || car.kind === 'coaster';
  for (let tries = 0; tries < 12; tries++) {
    // heavy vehicles bias toward the slower outer lanes (higher lane index)
    const lane = heavy && LANES > 2 && Math.random() < 0.8 ? LANES - 1 - (Math.random() < 0.35 ? 1 : 0) : Math.floor(Math.random() * LANES);
    const t = ahead ? player.t + mr(250, 950) : player.t - mr(120, 260);
    if (laneClear(t, lane, car, 16, 16, car.len)) { car.t = t; car.lane = car.tl = lane; car.d = laneD(lane); car.passed = car.t < player.t; return; }
  }
  car.t = player.t + 2000; car.lane = car.tl = heavy ? LANES - 1 : 0; car.d = laneD(car.lane);
}
function resetTraffic() {
  for (const c of SAME) scene.remove(c.mesh); for (const c of ONC) scene.remove(c.mesh);
  SAME.length = 0; ONC.length = 0;
  const n = [Math.round(14 * LANES / 3), Math.round(26 * LANES / 3), Math.round(42 * LANES / 3)][trafficLevel];
  for (let i = 0; i < n; i++) { const c = makeTrafficCar(false); SAME.push(c); assignType(c); spawnSame(c, true); c.t = player.t + mr(30, 950); if (!laneClear(c.t, c.lane, c, 12, 12, c.len)) c.t += 1500; }
  for (let i = 0; i < Math.round(n * 0.6); i++) { const c = makeTrafficCar(true); ONC.push(c); assignType(c); c.t = player.t + mr(-150, 1100); c.lane = Math.floor(Math.random() * LANES); c.d = -laneD(c.lane); }
}
function updateTraffic(dt, honk) {
  const all = SAME;
  for (const c of all) {
    // width-aware leader search so wide buses/trucks never clip adjacent cars
    let gap = 1e9, lv = 0;
    for (const o of all) { if (o === c) continue; if (Math.abs(o.d - c.d) < (o.wid + c.wid) * 0.6) { const g = o.t - c.t - (o.len + c.len) / 2; if (g > -1 && g < gap) { gap = g; lv = o.v; } } }
    if (Math.abs(player.d - c.d) < (player.wid + c.wid) * 0.6) {
      const g = player.t - c.t - (player.len + c.len) / 2; if (g > -1 && g < gap) { gap = g; lv = player.v; }
      // a car stuck behind you lets you know
      if (game.mode === 'drive' && !game.tour && !game.kids && g > -1 && g < 14 && c.vt > player.v + 4 && game.time > (c.honkT || 0)) { c.honkT = game.time + mr(5, 9); SND.otherHorn((c.d - player.d) * HAND, g + 4, C.horn); }
    }
    let target = c.vt;
    const safe = c.close ? 5 + c.v * 0.18 : 8 + c.v * 0.9; // a tailgater sits much closer than other drivers
    if (gap < safe) target = Math.min(target, lv * (gap < safe * 0.5 ? 0.85 : 1));
    if (gap < 3) target = 0;
    c.braking = target < c.v - 1.2 || gap < safe * 0.52;
    const acc = target > c.v ? 2.2 : 6.5;
    c.v += clamp(target - c.v, -acc * dt, acc * dt * 1.0); c.v = Math.max(0, c.v);
    // lane changes (VIP role cars get earlier yielding on honk; heavy trucks drift back to slow lanes)
    if (c.tl === c.lane) {
      const heavy = c.kind === 'truck' || c.kind === 'bus' || c.kind === 'coaster';
      const driftSlow = heavy && c.lane < LANES - 1 && Math.random() < dt * 0.08;
      const want = (gap < safe * 1.4 && c.vt > lv + 2) || Math.random() < dt * (0.01 + c.wild * 0.08) || driftSlow;
      const honkRange = player.role === 'vip' ? 80 : 55;
      const honked = honk && c.t > player.t && c.t - player.t < honkRange && Math.abs(c.d - player.d) < 2.6;
      if ((want || honked) && !c.fixed) {
        const opts = [c.lane - 1, c.lane + 1].filter((l) => l >= 0 && l < LANES);
        if (driftSlow && opts.includes(c.lane + 1)) opts.sort((a, b) => b - a);
        else opts.sort(() => Math.random() - 0.5);
        for (const l of opts) if (laneClear(c.t, l, c, c.wild ? 6 : 12, c.wild ? 8 : 14, c.len)) {
          c.tl = l;
          if (honked) {
            c.honked = 1;
            if (C.barks && C.barks.honk && game.time > (c.barkT || 0)) { c.barkT = game.time + 4; spawnBark(c, mpick(C.barks.honk)); }
          }
          break;
        }
      }
    } else {
      const td = laneD(c.tl); const step = (2.0 + c.wild * 1.5) * dt;
      if (Math.abs(td - c.d) <= step) { c.d = td; c.lane = c.tl; } else c.d += Math.sign(td - c.d) * step;
    }
    if (c.tl === c.lane) c.d += (laneD(c.lane) - c.d) * Math.min(1, dt * 3);
    c.t += c.v * dt;
    const rel = c.t - player.t;
    if (rel < -320 || rel > 1250) { if (c.special) c.gone = true; else spawnSame(c, rel < 0); }
  }
  for (const c of ONC) {
    c.t -= c.vt * dt;
    if (c.t - player.t < -250) { assignType(c); c.t = player.t + mr(900, 1300); c.lane = Math.floor(Math.random() * LANES); c.d = -laneD(c.lane); }
  }
}

// ---------- road events: an ambulance, a wedding convoy, a car flashing its lights ----------
// one at a time, every minute or so; each pays points when you do the right thing
const NITRO_SWEET = [0.7, 0.86];
const ev = { kind: null, cars: [], t: 0, scored: false, warned: false, blockT: 0, flashT: 0, honkT: 0, last: '' };
const GLOW = new Map(); // shared, so road events don't make new materials each time
const glowMat = (color) => { let m = GLOW.get(color); if (!m) { m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); GLOW.set(color, m); } return m; };
function evCar(kind, body, extra, lane, t, v) {
  const c = makeTrafficCar(false), cg = carGeo(kind, body, extra);
  c.mesh.geometry = cg.g; c.mesh.userData.lights.geometry = cg.lg;
  Object.assign(c, { len: cg.len, wid: cg.wid, kind, wild: 0, special: true, t, lane, tl: lane, d: laneD(lane), v, vt: v, passed: t < player.t, top: cg.tailY + 0.16 });
  SAME.push(c); ev.cars.push(c);
  return c;
}
function evAdd(c, color, x, y, z, w, h, l, ry) { const m = new THREE.Mesh(BOX, glowMat(color)); m.position.set(x, y, z); m.scale.set(w, h, l); if (ry) m.rotation.y = ry; c.mesh.add(m); return m; }
function evStart(kind) {
  evEnd(); ev.kind = kind; ev.t = 0; ev.scored = false; ev.warned = false; ev.blockT = 0; ev.flashT = 0; ev.honkT = 2; ev.last = kind;
  const lane = player.laneT;
  if (kind === 'amb') {
    const c = evCar('coaster', 0xf6f6f2, { stripe: 0xd3202a }, lane, player.t - 120, Math.min(240 / 3.6, Math.max(player.v + 12, 95 / 3.6)));
    c.bar = [evAdd(c, 0xff2020, -0.45, 2.55, -c.len / 2 + 0.6, 0.7, 0.18, 0.32), evAdd(c, 0x2a6bff, 0.45, 2.55, -c.len / 2 + 0.6, 0.7, 0.18, 0.32)];
  } else if (kind === 'wed') {
    // the convoy keeps to a clear lane next to yours, a little slower than you
    const wl = lane + 1 < LANES ? lane + 1 : lane - 1 >= 0 ? lane - 1 : lane, v = clamp(player.v * 0.72, 45 / 3.6, 70 / 3.6);
    let baseT = player.t + 240;
    for (let tries = 0; tries < 8 && !laneClear(baseT + 11, wl, null, 24, 24, 28); tries++) baseT += 35;
    for (let i = 0; i < 3; i++) {
      const c = evCar('sedan', 0xf7f7f2, null, wl, baseT + i * 11, v); c.fixed = true;
      for (const s of [-1, 1]) evAdd(c, 0xff6fa8, 0, c.top + 0.03, -c.len / 2 + 1.0, 0.07, 0.03, 1.9, s * 0.42);
      [0xff4f8b, 0xffffff, 0xff9ec4, 0xe8233f].forEach((col, k) => evAdd(c, col, (k - 1.5) * 0.22, c.top + 0.09, -c.len / 2 + 0.45, 0.17, 0.15, 0.17));
    }
  } else {
    const c = evCar('sedan', 0x16181c, null, lane, player.t - 80, Math.min(230 / 3.6, Math.max(player.v + 7, 75 / 3.6))); c.close = true;
    c.beams = [-1, 1].map((s) => evAdd(c, 0xffffff, s * c.wid * 0.35, c.top - 0.14, -c.len / 2 - 0.05, 0.42, 0.16, 0.06));
  }
}
function evEnd() {
  for (const c of ev.cars) { scene.remove(c.mesh); const i = SAME.indexOf(c); if (i >= 0) SAME.splice(i, 1); }
  ev.cars = []; ev.kind = null; SND.siren(null); hud.beam.dataset.c = '';
}
function evPoints(n, msg) { game.extraPts += n; toast(msg, 'good'); SND.cue('bonus'); vibrate([20, 30, 20]); }
function roadEvent(dt, hornTap, hornHeld) {
  if (!ev.kind) {
    if (game.tour || player.v < 12) return '';
    game.evT -= dt; if (game.evT > 0) return '';
    game.evT = mr(70, 120);
    evStart('amb');
  }
  ev.t += dt;
  let txt = '', beam = '';
  if (ev.cars.some((c) => c.gone) || ev.t > 75) { evEnd(); return ''; }
  if (ev.kind === 'amb') {
    const c = ev.cars[0], behind = player.t - c.t, same = Math.abs(c.d - player.d) < 2.2;
    c.vt = Math.min(240 / 3.6, Math.max(c.vt, player.v + 12));
    // from far back it heads for your lane, so you have to let it through
    if (behind > 45 && c.tl === c.lane && Math.abs(laneD(player.laneT) - c.d) > 1 && laneClear(c.t, player.laneT, c, 8, 12, c.len)) c.tl = player.laneT;
    // cars ahead of it move over when they can
    for (const o of SAME) {
      if (o.special || o.tl !== o.lane || Math.abs(o.d - c.d) > 2 || o.t < c.t || o.t - c.t > 80) continue;
      for (const l of [o.lane - 1, o.lane + 1]) if (l >= 0 && l < LANES && laneClear(o.t, l, o, 10, 12, o.len)) { o.tl = l; break; }
    }
    if (behind > 0 && behind < 45 && same) ev.blockT += dt;
    // it waits behind you a few seconds before it goes round
    c.fixed = behind > 0 && behind < 60 && same && ev.blockT < 4;
    if (ev.blockT > 2.5 && !ev.warned) { ev.warned = true; toast(T.ambBlock, 'bad'); SND.cue('bad'); }
    if (!ev.scored && c.t > player.t + 6) { ev.scored = true; if (ev.blockT <= 2.5) evPoints(250, T.ambThanks); }
    const on = Math.floor(ev.t * 6) % 2;
    c.bar[0].visible = !!on; c.bar[1].visible = !on;
    if (behind > -10 && behind < 160) txt = T.ambBehind;
    if (behind > 0 && behind < 70) beam = on ? 'red' : 'blue';
    SND.siren((c.d - player.d) * HAND, Math.hypot(c.t - player.t, c.d - player.d), (c.v - player.v) * Math.sign(player.t - c.t));
    if (c.t - player.t > 350) evEnd();
  } else if (ev.kind === 'wed') {
    const left = ev.cars.filter((c) => !c.cheered);
    // the convoy honks in its own rhythm
    ev.honkT -= dt;
    const near = ev.cars.reduce((m, c) => (Math.abs(c.t - player.t) < Math.abs(m.t - player.t) ? c : m), ev.cars[0]);
    if (ev.honkT <= 0 && Math.abs(near.t - player.t) < 220) { ev.honkT = mr(2.5, 4.5); SND.otherHorn((near.d - player.d) * HAND, Math.abs(near.t - player.t) + 3, C.horn, [[0, 0.1], [0.16, 0.1], [0.32, 0.1], [0.52, 0.35]]); }
    if (hornTap || hornHeld) {
      const c = left.find((o) => Math.abs(o.t - player.t) < 14 && Math.abs(o.d - player.d) < 6.5);
      if (c) { c.cheered = true; evPoints(100, T.mabrook); SND.otherHorn((c.d - player.d) * HAND, 4, C.horn, [[0.2, 0.1], [0.36, 0.1], [0.52, 0.3]]); }
    }
    const ahead = ev.cars[ev.cars.length - 1].t - player.t;
    if (left.length && ahead > -10 && ahead < 320) txt = T.wedAhead;
    // keep the wedding convoy visible until it drops behind the player
    if (ev.cars[ev.cars.length - 1].t < player.t - (left.length ? 150 : 80)) evEnd();
  } else {
    const c = ev.cars[0], gap = player.t - c.t - (c.len + player.len) / 2, same = Math.abs(c.d - player.d) < 2.2;
    if (!ev.scored) c.vt = Math.min(230 / 3.6, Math.max(c.vt, player.v + 9));
    // right behind you it holds your lane; further back it may go round other cars to reach you
    c.fixed = !ev.scored && same && gap > 0 && gap < 25;
    // close behind you in your lane it flashes its high beams: two quick flashes, then a pause
    const flashing = c.fixed && gap < 18;
    if (flashing) ev.flashT += dt;
    const ph = ev.flashT % 1.2, lit = flashing && (ph < 0.12 || (ph > 0.24 && ph < 0.36));
    c.beams.forEach((b) => { b.visible = lit; });
    if (lit) beam = 'white';
    if (!ev.scored && ev.flashT > 0.3) txt = T.tailBehind;
    if (!ev.scored && ev.flashT > 0.3 && !same && gap > -2 && gap < 35) { ev.scored = true; c.vt = Math.min(240 / 3.6, player.v + 12); evPoints(120, T.tailOk); }
    else if (!ev.scored && ev.flashT > 10) { ev.scored = true; c.vt = Math.min(240 / 3.6, player.v + 12); }
    if (!ev.scored && c.tl === c.lane && Math.abs(laneD(player.laneT) - c.d) > 1 && gap > 25 && laneClear(c.t, player.laneT, c, 8, 12, c.len)) c.tl = player.laneT;
    if (c.t - player.t > 300) evEnd();
  }
  if (hud.beam.dataset.c !== beam) hud.beam.dataset.c = beam;
  return txt;
}

// ---------- player ----------
const LED_COLS = [0x000000, 0x38d996, 0x38bdf8, 0xfbbf24, 0xf43f5e, 0xa855f7];
const ledTex = canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 14, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.92)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const beamTex = canvasTex(128, 256, (g) => {
  const gr = g.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0, 'rgba(255,244,214,0.42)'); gr.addColorStop(0.45, 'rgba(255,244,214,0.16)'); gr.addColorStop(1, 'rgba(255,244,214,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(52, 256); g.lineTo(76, 256); g.lineTo(126, 0); g.lineTo(2, 0); g.closePath(); g.fill();
});
const flameGeo = new THREE.ConeGeometry(0.11, 0.95, 8); flameGeo.rotateX(Math.PI / 2); flameGeo.translate(0, 0, 0.48);
const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const player = { t: 0, d: laneD(0), v: 0, cruise: 0, lat: 0, steer: 0, laneT: 0, len: 4.6, wid: 1.85, dmg: 0, group: null, bodyGrp: null, wheels: [], flames: null, beams: null, brakeMat: null, charmMesh: null, ledMesh: null, paxCap: 0, role: 'car', input: {}, slip: 0, rollS: 0, pitchS: 0, heaveS: 0, heaveV: 0, prevV: 0, wheelRot: 0 };
const brakeMat = new THREE.MeshBasicMaterial({ color: 0x660a08, toneMapped: false });
let plateTex = null, stickerTex = null;
function drawPlate() {
  if (!plateTex) { plateTex = canvasTex(512, 128, () => {}); }
  const cv = plateTex.image; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  C.drawPlate(g, cv.width, cv.height, settings.plate || C.defaultPlate); plateTex.needsUpdate = true;
}
function drawSticker() {
  const txt = (C.stickers && C.stickers[settings.sticker || 0]) || '';
  if (!stickerTex) { stickerTex = canvasTex(512, 128, () => {}); }
  const cv = stickerTex.image; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  if (txt) {
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); rrect(g, 24, 22, cv.width - 48, cv.height - 44, 24); g.fill();
    const isAr = /[\u0600-\u06FF]/.test(txt);
    g.direction = isAr ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let sz = isAr ? 72 : 58;
    const fam = isAr ? FONT_AR : FONT_BODY;
    g.font = `${isAr ? '' : '700 '}${sz}px ${fam}`;
    while (sz > 24 && g.measureText(txt).width > cv.width - 76) { sz -= 3; g.font = `${isAr ? '' : '700 '}${sz}px ${fam}`; }
    g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 6; g.strokeText(txt, cv.width / 2, cv.height / 2 + 4);
    g.fillStyle = '#fde68a'; g.fillText(txt, cv.width / 2, cv.height / 2 + 4);
  }
  stickerTex.needsUpdate = true;
}
function buildPlayer() {
  if (player.group) {
    player.group.traverse((o) => { if (o.userData.own) { o.geometry.dispose(); if (o.material !== brakeMat && o.material !== flameMat) o.material.dispose(); } });
    scene.remove(player.group);
  }
  const car = CARS[curCar()] || CARS[0];
  const kind = car.kind;
  const cg = carGeo(kind, car.fixedColor || settings.color, car.extra, true);
  const g = new THREE.Group();
  // sprung chassis group (receives 3-DOF suspension pitch/roll/heave while wheels stay planted on the asphalt)
  const bg = new THREE.Group(); g.add(bg); player.bodyGrp = bg;
  const m = new THREE.Mesh(cg.g, carMat); m.castShadow = true; bg.add(m);
  bg.add(new THREE.Mesh(cg.lg, lightMat));
  // 4 independent spinning & front-steering hero wheels
  player.wheels = [];
  for (const wp of (cg.wheelPos || [])) {
    const piv = new THREE.Group(); piv.position.set(wp.x, wp.y, wp.z);
    const wm = new THREE.Mesh(singleWheelGeo(wp.r, wp.xx, wp.zx), carMat); wm.castShadow = true;
    piv.add(wm); g.add(piv);
    player.wheels.push({ piv, mesh: wm, front: wp.zx < 0, r: wp.r });
  }
  player.len = cg.len; player.wid = cg.wid;
  // brake lights: van rear door sits at len/2 + 0.09, so push van brake lights to len/2 + 0.115; add 3rd CHMSL center brake light
  const f1 = kind === 'f1';
  const brakeZ = f1 ? 2.02 : (kind === 'van' ? cg.len / 2 + 0.115 : cg.len / 2 + 0.045);
  for (const s of f1 ? [0] : [-1, 1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(f1 ? 0.16 : cg.wid * 0.24, f1 ? 0.1 : 0.135, 0.032), brakeMat);
    b.userData.own = true; b.position.set(s * cg.wid * 0.35, cg.tailY, brakeZ); bg.add(b);
  }
  if (!f1 && cg.roofY && cg.chmslZ != null) {
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(cg.wid * 0.24, 0.042, 0.03), brakeMat);
    c3.userData.own = true; c3.position.set(0, cg.roofY - 0.02, cg.chmslZ); bg.add(c3);
  }
  player.brakeMat = brakeMat;
  if (!plateTex) drawPlate();
  if (!f1) {
    const plateZ = kind === 'van' ? cg.len / 2 + 0.12 : cg.len / 2 + 0.1;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshBasicMaterial({ map: plateTex })); plate.userData.own = true;
    plate.position.set(0, Math.max(0.42, cg.tailY - 0.25), plateZ); bg.add(plate);
  }

  // Feathered radial additive underglow
  const ledCol = LED_COLS[settings.led || 0] || 0;
  if (ledCol) {
    const ledGeo = new THREE.PlaneGeometry(cg.wid * 1.65, cg.len * 1.24); ledGeo.rotateX(-Math.PI / 2);
    const ledMat = new THREE.MeshBasicMaterial({ color: ledCol, map: ledTex, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const ledM = new THREE.Mesh(ledGeo, ledMat); ledM.userData.own = true; ledM.position.y = 0.05; g.add(ledM);
    player.ledMesh = ledM;
  } else player.ledMesh = null;

  // Twin volumetric additive ground headlight cones (visible at dusk/night)
  const bGrp = new THREE.Group();
  const bMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  for (const s of [-1, 1]) {
    const cone = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 26), bMat);
    cone.rotation.x = -Math.PI / 2; cone.position.set(s * cg.wid * 0.32, 0.06, -cg.len / 2 - 13);
    cone.userData.own = true; bGrp.add(cone);
  }
  bGrp.visible = headlight.visible; g.add(bGrp); player.beams = bGrp;

  // Twin rear exhaust nitro flame cones (car-local so they align on every road heading)
  const fGrp = new THREE.Group(); fGrp.visible = false;
  const exOff = f1 ? [0] : [-cg.wid * 0.30, cg.wid * 0.30];
  for (const ex of exOff) {
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(ex, 0.34, cg.len / 2 + 0.06);
    fGrp.add(fl);
  }
  bg.add(fGrp); player.flames = fGrp;

  // Rear-Window Arabic Calligraphy Sticker
  drawSticker();
  if (!f1 && settings.sticker > 0 && C.stickers && C.stickers[settings.sticker]) {
    const stM = new THREE.Mesh(new THREE.PlaneGeometry(cg.wid * 0.62, 0.18), new THREE.MeshBasicMaterial({ map: stickerTex, transparent: true, depthWrite: false }));
    stM.userData.own = true;
    stM.position.set(0, cg.tailY + (kind === 'coaster' || kind === 'van' ? 0.92 : 0.46), kind === 'van' ? cg.len / 2 + 0.12 : cg.len / 2 + 0.06);
    bg.add(stM);
  }

  // Swinging 3D Rear/Mirror Charm (سبحة / خمسة وعين / ميدالية) — visible through translucent windshield glass
  player.charmMesh = null;
  if (!f1 && settings.charm > 0) {
    const chGrp = new THREE.Group();
    const cord = new THREE.Mesh(CYL(0.012, 0.012, 0.22, 4), new THREE.MeshBasicMaterial({ color: 0xd4af37 }));
    cord.userData.own = true; cord.position.y = -0.11; chGrp.add(cord);
    if (settings.charm === 1) {
      const beads = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.026, 6, 12), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
      beads.userData.own = true; beads.position.y = -0.24; chGrp.add(beads);
    } else if (settings.charm === 2) {
      const eye = new THREE.Mesh(CYL(0.11, 0.11, 0.03, 12), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
      eye.userData.own = true; eye.rotation.x = Math.PI / 2; eye.position.y = -0.24; chGrp.add(eye);
    } else {
      const med = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      med.userData.own = true; med.position.y = -0.24; chGrp.add(med);
    }
    chGrp.position.set(0, cg.tailY + (kind === 'coaster' || kind === 'van' ? 1.05 : 0.68), -cg.len * 0.06);
    bg.add(chGrp);
    player.charmMesh = chGrp;
  }

  player.group = g; scene.add(g);
  const vm = car.vmax / 3.6; player.vmax = vm; player.accel = car.accel; player.grip = car.grip; player.tough = car.tough || 1;
  player.paxCap = car.paxCap || 0; player.role = car.role || 'car'; player.kind = kind; player.fuelRate = car.fuel || 1;
}
function plateTexture(text) { return canvasTex(512, 128, (g, w, h) => C.drawPlate(g, w, h, text || C.defaultPlate)); }

// ---------- state ----------
const CARS = C.cars;
// a phone or computer set to reduce motion starts with speed effects and screen shake off
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = Object.assign({ car: 0, color: C.colors[0], plate: C.defaultPlate, cam: 1, hornSide: 'right', hornSize: 'normal', sound: 1, volEngine: 70, volFx: 80, dir: 1, traffic: 1, trip: 0, quality: (matchMedia('(pointer: coarse)').matches ? 'low' : 'high'),
  control: 'stick', steerFeel: 50, brakeFeel: 50, fx: calmMotion ? 0 : 1, shake: calmMotion ? 0 : 1, mini: 1, volHorn: 80, volMusic: 60, music: 1, vib: 2, station: 0, autoQ: 1, time: 'auto', weather: 0, hornStyle: 'city', led: 0, sticker: 1, charm: 1, look: 'normal', kids: 0, kidsCar: -1, kidsPlace: -1, kidsSteer: 'arrows' }, store.get('settings', {}));
// sanitize persisted settings against corrupted/out-of-range storage values
settings.car = clamp(Math.floor(+settings.car || 0), 0, Math.max(0, CARS.length - 1));
settings.dir = settings.dir === -1 ? -1 : 1;
settings.traffic = clamp(Math.floor(+settings.traffic || 0), 0, 2);
settings.cam = clamp(Math.floor(+settings.cam || 0), 0, 2);
settings.trip = Math.max(0, Math.floor(+settings.trip || 0));
if (!['low', 'high'].includes(settings.quality)) settings.quality = 'low';
if (!['stick', 'onehand', 'tilt', 'lanes', 'wheel'].includes(settings.control)) settings.control = 'stick';
if (!['normal', 'pixel'].includes(settings.look)) settings.look = 'normal';
if (!['auto', 'morning', 'noon', 'sunset', 'night'].includes(settings.time)) settings.time = 'auto';
for (const k of ['steerFeel', 'brakeFeel', 'volEngine', 'volFx', 'volHorn', 'volMusic']) settings[k] = clamp(Number.isFinite(+settings[k]) ? +settings[k] : 70, 0, 100);
if (typeof settings.plate !== 'string') settings.plate = C.defaultPlate;
settings.led = clamp(Math.floor(+settings.led || 0), 0, LED_COLS.length - 1);
settings.charm = clamp(Math.floor(+settings.charm || 0), 0, 3);
settings.sticker = clamp(Math.floor(+settings.sticker || 0), 0, Math.max(0, (C.stickers || []).length - 1));
// inside the iOS and Android apps: no web-only switches, test hooks or debug lines
const APP = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
// each launch starts on the normal menu; Kids Mode is one tap away and stays on only until the app closes
settings.kids = 0;
// ?look=pixel or ?look=normal in the address picks the look (web only)
if (!APP) try { const lk = new URLSearchParams(location.search).get('look'); if (lk === 'pixel' || lk === 'normal') settings.look = lk; } catch (e) { /* no query */ }
applyLook();
function saveSettings() { store.set('settings', settings); }
const album = Object.assign({}, store.get('album', {}));
function saveAlbum() { store.set('album', album); }

// kids mode keeps its own car, so the grown-up's pick stays as it was
const curCar = () => game.kids ? settings.kidsCar : settings.car;
const game = { mode: 'menu', time: 0, dist: 0, startT: 0, tripLen: 0, dest: null, weaves: 0, combo: 0, comboT: 0, weavePts: 0, radar: 0, crashes: 0, fines: 0, tolls: 0, bumps: 0, bonus: 0, nextBonus: 10000, nextShop: 25000, crashCool: 0, shake: 0, lastS: 0, paused: false, free: false, lap: false, count: 0, nitro: 0, boost: 0, boostCap: 1, boostK: 1, extraPts: 0, nitroReq: false, evT: 40, hornWas: false, pax: 0, fares: 0, fuel: 100, fuelWarned: false, photos: 0, blurs: 0, photoPts: 0, photoTotal: 0, comfort: 100, comfortCool: 0 };

// ---------- input ----------
const keys = {};
const touch = { left: false, right: false, gas: false, brake: false, horn: false };
// analog stick: x to the right, y up, both -1..1
const stick = { on: false, x: 0, y: 0, sx: 0, sy: 0, id: null, ox: 0, oy: 0, zone: '' };
const tilt = { x: 0, ok: false };
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const activeDrive = game.mode === 'drive' && !game.paused && !document.querySelector('.screen:not([hidden])');
  if (activeDrive) keys[e.code] = true;
  if (e.repeat && ['KeyC', 'KeyP', 'Escape'].includes(e.code)) return;
  if (activeDrive && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (activeDrive && game.kids && !e.repeat && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) kidsLane(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1);
  if (activeDrive && !game.kids && (e.code === 'KeyN' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) game.nitroReq = true;
  if (activeDrive && !game.kids && (e.code === 'KeyR' || e.code === 'KeyM') && !e.repeat) radioKey(e.code);
  if (activeDrive && !game.kids && e.code === 'KeyC') { settings.cam = (settings.cam + 1) % 3; saveSettings(); syncSettingsUI(); }
  if (activeDrive && !game.kids && e.code === 'KeyV' && !e.repeat) { settings.look = settings.look === 'pixel' ? 'normal' : 'pixel'; saveSettings(); applyLook(); syncSettingsUI(); }
  if (e.code === 'Escape') goBack();
  else if (e.code === 'KeyP' && game.mode === 'drive' && (!document.querySelector('.screen:not([hidden])') || !$('#pause').hidden)) togglePause();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
function resetInputs() {
  for (const k of Object.keys(keys)) keys[k] = false;
  for (const k of Object.keys(touch)) touch[k] = false;
  stickRelease(); if (typeof wheelRelease === 'function') wheelRelease();
  if (typeof kWheelUp === 'function') kWheelUp();
  if (typeof kStickUp === 'function') kStickUp();
  peek.id = null; orbitDrag = false; game.nitroReq = false;
  document.querySelectorAll('[data-hold]').forEach((el) => el.classList.remove('on'));
}
addEventListener('blur', () => { resetInputs(); if (game.mode === 'drive' && !game.paused && !tourEndShown()) togglePause(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resetInputs(); if (game.mode === 'drive' && !game.paused && !tourEndShown()) togglePause(); }
});
function bindHold(el, key) {
  let activeId = null;
  const on = (e) => {
    e.preventDefault();
    activeId = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    touch[key] = true; el.classList.add('on'); audioInit();
  };
  const off = (e) => {
    if (e && activeId !== null && e.pointerId !== activeId) return;
    if (e) e.preventDefault();
    activeId = null; touch[key] = false; el.classList.remove('on');
  };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('lostpointercapture', () => off());
}
document.querySelectorAll('[data-hold]').forEach((el) => bindHold(el, el.dataset.hold));
$('#btnNitro').addEventListener('pointerdown', (e) => { e.preventDefault(); if (game.mode === 'drive' && !game.paused) game.nitroReq = true; audioInit(); });

// Interactive 3D Showroom Turntable on #gl when in menu/garage
let orbitDrag = false, orbitLastX = 0, orbitVel = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (game.mode !== 'menu') return;
  orbitDrag = true; orbitLastX = e.clientX;
});
addEventListener('pointermove', (e) => {
  if (!orbitDrag || game.mode !== 'menu') return;
  const dx = e.clientX - orbitLastX; orbitLastX = e.clientX;
  orbit -= dx * 0.008; orbitVel = -dx * 0.04;
});
addEventListener('pointerup', () => { orbitDrag = false; });
addEventListener('pointercancel', () => { orbitDrag = false; });

// look around while driving: drag the open screen or tap the eye button; the camera swings round the car or Haitham
const peek = { yaw: 0, want: 0, view: 0, id: null, x: 0, hold: 0 };
const PEEK_VIEWS = [0, -1.25, 1.25, Math.PI]; // behind, left side, right side, looking back
const PEEK_TEXT = ['viewBehind', 'viewLeft', 'viewRight', 'viewBack'];
const peekOK = () => (game.mode === 'drive' || game.mode === 'done') && !game.kids;
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
canvas.addEventListener('pointerdown', (e) => {
  if (!peekOK() || game.paused) return;
  // a new finger takes over, so a lift iOS missed can't leave the camera stuck
  peek.id = e.pointerId; peek.x = e.clientX; peek.want = peek.yaw;
});
addEventListener('pointermove', (e) => {
  if (e.pointerId !== peek.id) return;
  const dx = e.clientX - peek.x; peek.x = e.clientX;
  peek.want -= dx / Math.max(320, innerWidth) * Math.PI * 0.7; // a full screen swipe turns about a third of the way round
});
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (e.pointerId === peek.id) { peek.id = null; peek.hold = 0.45; } });
// two fingers at once (stick plus a look drag) read as a pinch on iPhone and zoomed the whole page; block page zoom
for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.scale !== undefined && e.scale !== 1) e.preventDefault(); }, { passive: false });
const camBtn = $('#btnCam');
function peekView(i) {
  peek.view = i; peek.id = null; peek.hold = 0;
  camBtn.classList.toggle('on', i > 0); camBtn.dataset.v = i;
}
camBtn.addEventListener('click', () => { if (!peekOK()) return; peekView((peek.view + 1) % PEEK_VIEWS.length); toast(T[PEEK_TEXT[peek.view]]); vibrate(8); });
function peekStep(dt) {
  if (!peekOK()) { if (peek.view || peek.yaw) peekView(0); peek.yaw = peek.want = 0; return; }
  const key = keys.KeyB ? Math.PI : keys.KeyQ ? -1.25 : keys.KeyE ? 1.25 : null;
  if (peek.id === null) {
    if (key !== null) { peek.want = key; peek.hold = 0.2; }
    else if (peek.hold > 0) peek.hold -= dt;
    else peek.want = PEEK_VIEWS[peek.view];
  }
  peek.yaw += angDiff(peek.want, peek.yaw) * (1 - Math.exp(-dt * (peek.id !== null ? 7 : 3.5)));
  peek.yaw = angDiff(peek.yaw, 0);
}
// turn the smoothed camera round the point it follows; returns where to look
const peekLook = new THREE.Vector3(), peekAt = new THREE.Vector3();
function peekApply(cx, cy, cz) {
  const a = peek.yaw;
  if (Math.abs(a) < 0.002) return camLook;
  const dx = camera.position.x - cx, dz = camera.position.z - cz, c = Math.cos(a), s = Math.sin(a);
  const grow = 1 + 0.3 * Math.abs(Math.sin(a)); // a little further out at the sides, so the whole car fits
  camera.position.x = cx + (dx * c + dz * s) * grow; camera.position.z = cz + (-dx * s + dz * c) * grow;
  return peekLook.copy(camLook).lerp(peekAt.set(cx, cy, cz), Math.min(1, Math.abs(a) / 0.9));
}

// the stick: fixed at the bottom ("stick"), or it jumps under your thumb ("onehand", "tilt")
const stickEl = $('#stick'), knobEl = $('#knob');
const fills = { up: stickEl.querySelectorAll('.fil.up'), dn: stickEl.querySelectorAll('.fil.dn') };
// how far into the gas or brake zone the thumb is, 0..1, past a small dead zone
const pushAmt = (v) => clamp((v - 0.25) / 0.55, 0, 1);
function stickMove(px, py) {
  const r = stickEl.offsetWidth * 0.42 || 60;
  let dx = px - stick.ox, dy = py - stick.oy; const len = Math.hypot(dx, dy);
  if (len > r) { dx *= r / len; dy *= r / len; }
  stick.x = dx / r; stick.y = -dy / r;
  knobEl.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
  const g = pushAmt(stick.y), b = pushAmt(-stick.y);
  fills.up.forEach((el) => { el.style.strokeDasharray = `${g * 100} 200`; });
  fills.dn.forEach((el) => { el.style.strokeDasharray = `${b * 100} 200`; });
  const zone = g > 0 ? 'gas' : b > 0 ? 'brake' : '';
  if (zone && zone !== stick.zone) vibrate(8);
  stick.zone = zone;
  stickEl.classList.toggle('gas', zone === 'gas'); stickEl.classList.toggle('brake', zone === 'brake');
  stickEl.classList.toggle('left', stick.x < -0.3); stickEl.classList.toggle('right', stick.x > 0.3);
}
function stickPress(e) {
  if (game.mode !== 'drive' || (stick.on && e.pointerId === stick.id)) return;
  // a lost lift (iOS can drop it) left the stick held; a new touch takes it over instead of being ignored
  if (stick.on) stickRelease();
  e.preventDefault(); audioInit();
  const floating = settings.control === 'onehand' || settings.control === 'tilt';
  if (floating) { stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; stickEl.style.bottom = 'auto'; stickEl.style.transform = 'translate(-50%, -50%)'; stick.ox = e.clientX; stick.oy = e.clientY; }
  else { const b = stickEl.getBoundingClientRect(); stick.ox = b.left + b.width / 2; stick.oy = b.top + b.height / 2; }
  stick.on = true; stick.id = e.pointerId; $('#touch').classList.add('held');
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  stickMove(e.clientX, e.clientY);
}
function stickRelease() {
  stick.on = false; stick.id = null; stick.x = 0; stick.y = 0; stick.sx = 0; stick.sy = 0; stick.zone = '';
  knobEl.style.transform = ''; stickEl.classList.remove('gas', 'brake', 'left', 'right');
  for (const el of [...fills.up, ...fills.dn]) el.style.strokeDasharray = '0 200';
  stickEl.style.left = stickEl.style.top = stickEl.style.bottom = stickEl.style.transform = '';
  $('#touch').classList.remove('held');
}
for (const el of [stickEl, $('#ctl')]) {
  el.addEventListener('pointerdown', stickPress);
  el.addEventListener('pointermove', (e) => { if (stick.on && e.pointerId === stick.id) { e.preventDefault(); stickMove(e.clientX, e.clientY); } });
  for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, (e) => { if (e.pointerId === stick.id) stickRelease(); });
}
// the finger can come up outside the stick, so watch the whole page too
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (stick.on && e.pointerId === stick.id) stickRelease(); });
// tilt: turn the phone like a wheel; works upright and sideways, with gravity fallback via devicemotion
function screenAngle() { try { return screen.orientation ? screen.orientation.angle : (window.orientation || 0); } catch (e) { return 0; } }
const tiltApplyDeg = (deg) => {
  tilt.ok = true;
  tilt.x = clamp(Math.abs(deg) < 3 ? 0 : (deg - Math.sign(deg) * 3) / 22, -1, 1);
};
addEventListener('deviceorientation', (e) => {
  if (e.gamma == null) return;
  const a = screenAngle();
  const deg = a === 90 ? e.beta : a === -90 || a === 270 ? -e.beta : a === 180 ? -e.gamma : e.gamma;
  tiltApplyDeg(deg);
});
addEventListener('devicemotion', (e) => {
  if (tilt.ok) return;
  const ag = e.accelerationIncludingGravity;
  if (!ag || ag.x == null || ag.y == null) return;
  const a = screenAngle();
  const gx = a === 90 ? -ag.y : a === -90 || a === 270 ? ag.y : a === 180 ? -ag.x : ag.x;
  tiltApplyDeg(clamp(-gx * 5.8, -45, 45));
});
// the wheel: drag around its middle to turn it, up to about a third of a turn each way; let go and it springs back
const wheelEl = $('#wheel'), wheelSvg = wheelEl.querySelector('svg');
const wheelIn = { on: false, x: 0, ang: 0, last: 0, id: null };
const wheelCenter = (e) => { const b = wheelEl.getBoundingClientRect(); const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2); return { dx, dy, r: Math.hypot(dx, dy), minR: b.width * 0.14 }; };
const angAt = (e) => { const c = wheelCenter(e); return Math.atan2(c.dy, c.dx); };
wheelEl.addEventListener('pointerdown', (e) => {
  if (game.mode !== 'drive' || (wheelIn.on && e.pointerId === wheelIn.id)) return;
  e.preventDefault(); audioInit(); wheelIn.on = true; wheelIn.id = e.pointerId; wheelIn.last = angAt(e); wheelEl.classList.add('held');
  try { wheelEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
});
wheelEl.addEventListener('pointermove', (e) => {
  if (!wheelIn.on || e.pointerId !== wheelIn.id) return;
  e.preventDefault();
  const c = wheelCenter(e);
  if (c.r < c.minR) return; // hub dead-zone prevents 180-degree snap when thumb crosses center
  const a = Math.atan2(c.dy, c.dx); let da = a - wheelIn.last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; wheelIn.last = a;
  const before = Math.abs(wheelIn.ang) > 1.9;
  wheelIn.ang = clamp(wheelIn.ang + da, -2.27, 2.27);
  if (!before && Math.abs(wheelIn.ang) > 1.9) vibrate(10);
  // a little dead zone in the middle, then a gentle curve so small turns stay small
  const r = Math.max(0, Math.abs(wheelIn.ang) - 0.08) / 1.75;
  wheelIn.x = Math.sign(wheelIn.ang) * Math.min(1, Math.pow(r, 1.3));
  wheelSvg.style.transform = `rotate(${wheelIn.ang}rad)`;
});
for (const ev of ['pointerup', 'pointercancel']) wheelEl.addEventListener(ev, (e) => { if (e.pointerId === wheelIn.id) wheelRelease(); });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (wheelIn.on && e.pointerId === wheelIn.id) wheelRelease(); });
function wheelRelease() { wheelIn.on = false; wheelIn.id = null; wheelIn.x = 0; wheelIn.ang = 0; wheelSvg.style.transform = ''; wheelEl.classList.remove('held'); }
function askTilt() {
  try {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then((res) => {
        if (res === 'granted') tilt.ok = true;
        else tilt.ok = false;
        if (typeof syncSettingsUI === 'function') syncSettingsUI();
      }).catch(() => {});
    }
  } catch (e) { /* ignore */ }
}
function applyControls() {
  const t = $('#touch'), h = $('#hud');
  t.dataset.mode = settings.control;
  t.classList.toggle('horn-left', settings.hornSide === 'left');
  t.classList.toggle('horn-small', settings.hornSize === 'small');
  if (h) h.classList.toggle('ctrl-left', settings.hornSide === 'left');
  $('#fx').hidden = !settings.fx;
  if ($('#fxCanvas')) $('#fxCanvas').hidden = !settings.fx;
  $('#mini').hidden = !settings.mini;
}

// ---------- sound (see audio.js) ----------
function audioInit() { SND.unlock(); SND.apply(settings); }
const vibrate = (p) => SND.vibrate(p);
SND.radio.setStations(C.radio || []);
SND.apply(settings);

// ---------- 2D FX Canvas Overlay (Particles, Nitro Plume, Sparks, Traffic Barks, Floating Fare/Score Popups) ----------
const fxCanvas = $('#fxCanvas');
const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
const fxSparks = [], fxBarks = [], fxTexts = [];
const projVec = new THREE.Vector3();
const projOut = { x: 0, y: 0 };
function project3D(x, y, z) {
  projVec.set(x, y, z).project(camera);
  if (projVec.z > 1) return null;
  projOut.x = (projVec.x * 0.5 + 0.5) * innerWidth; projOut.y = (-projVec.y * 0.5 + 0.5) * innerHeight;
  return projOut;
}
function clearFx() { fxSparks.length = fxBarks.length = fxTexts.length = 0; if (fxCtx) fxCtx.clearRect(0, 0, innerWidth, innerHeight); fxDrawn = false; }
let fxDrawn = false;
function spawnBark(car, text) {
  if (!text || fxBarks.length > 5) return;
  fxBarks.push({ car, text, ttl: 2.1 });
}
function spawnFxText(x, y, z, text, col) {
  if (!text || fxTexts.length > 8) return;
  fxTexts.push({ x, y, z, text, col: col || '#fde68a', ttl: 1.35, maxTtl: 1.35 });
}
function spawnSparks(x, y, z, count, col) {
  if (!settings.fx || fxSparks.length > 200) return;
  for (let i = 0; i < count; i++) {
    fxSparks.push({
      x, y, z,
      vx: (Math.random() - 0.5) * 9,
      vy: 1.5 + Math.random() * 5.5,
      vz: (Math.random() - 0.5) * 9,
      ttl: 0.25 + Math.random() * 0.35,
      col: col || (Math.random() < 0.5 ? '#fbbf24' : '#38bdf8')
    });
  }
}
function updateFxCanvas(dt) {
  if (!fxCtx || !settings.fx) return;
  const w = innerWidth, h = innerHeight;
  // nothing on screen last frame and nothing new: skip the clear
  if (!fxDrawn && !fxSparks.length && !fxBarks.length && !fxTexts.length && !(game.mode === 'drive' && game.boost > 0)) return;
  fxCtx.clearRect(0, 0, w, h);
  fxDrawn = fxSparks.length + fxBarks.length + fxTexts.length > 0;
  if (game.mode === 'drive' && !game.walk && game.boost > 0 && Math.random() < dt * 60) {
    // transform tailpipe positions in car-local frame so sparks emit cleanly on any heading
    const rx = -P.fz, rz = P.fx, bx = P.x - P.fx * (player.len * 0.52), bz = P.z - P.fz * (player.len * 0.52);
    for (const side of [-0.45, 0.45]) {
      spawnSparks(bx + rx * side, P.y + 0.34, bz + rz * side, 2, game.boostK > 1.1 ? '#38bdf8' : '#a855f7');
    }
  }
  for (let i = fxSparks.length - 1; i >= 0; i--) {
    const sp = fxSparks[i];
    sp.ttl -= dt;
    if (sp.ttl <= 0) { fxSparks.splice(i, 1); continue; }
    sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.z += sp.vz * dt;
    sp.vy -= 9.8 * dt;
    const sc = project3D(sp.x, sp.y, sp.z);
    if (sc) {
      fxCtx.fillStyle = sp.col;
      fxCtx.beginPath(); fxCtx.arc(sc.x, sc.y, clamp(sp.ttl * 10, 2, 5.5), 0, Math.PI * 2); fxCtx.fill();
    }
  }
  for (let i = fxBarks.length - 1; i >= 0; i--) {
    const b = fxBarks[i];
    b.ttl -= dt;
    if (b.ttl <= 0 || !b.car || !b.car.mesh || !b.car.mesh.visible) { fxBarks.splice(i, 1); continue; }
    const pos = b.car.mesh.position;
    const sc = project3D(pos.x, pos.y + 2.4, pos.z);
    if (!sc || sc.x < 30 || sc.x > w - 30 || sc.y < 30 || sc.y > h - 30) continue;
    fxCtx.save();
    fxCtx.direction = /[\u0600-\u06FF]/.test(b.text) ? 'rtl' : 'ltr';
    fxCtx.font = `700 15px ${FONT_BODY}`;
    const padX = 12, tw = b.tw || (b.tw = fxCtx.measureText(b.text).width + padX * 2), th = 30;
    fxCtx.globalAlpha = clamp(b.ttl * 2, 0, 1);
    fxCtx.fillStyle = 'rgba(15, 20, 28, 0.9)';
    fxCtx.strokeStyle = '#fbbf24'; fxCtx.lineWidth = 1.8;
    fxCtx.beginPath(); rrect(fxCtx, sc.x - tw / 2, sc.y - th / 2, tw, th, th / 2); fxCtx.fill(); fxCtx.stroke();
    fxCtx.fillStyle = '#fff'; fxCtx.textAlign = 'center'; fxCtx.textBaseline = 'middle';
    fxCtx.fillText(b.text, sc.x, sc.y + 1);
    fxCtx.restore();
  }
  for (let i = fxTexts.length - 1; i >= 0; i--) {
    const ft = fxTexts[i];
    ft.ttl -= dt;
    if (ft.ttl <= 0) { fxTexts.splice(i, 1); continue; }
    ft.y += dt * 2.2;
    const sc = project3D(ft.x, ft.y, ft.z);
    if (!sc) continue;
    fxCtx.save();
    fxCtx.direction = /[\u0600-\u06FF]/.test(ft.text) ? 'rtl' : 'ltr';
    fxCtx.globalAlpha = clamp(ft.ttl / ft.maxTtl * 1.4, 0, 1);
    fxCtx.font = `800 18px ${FONT_BODY}`;
    fxCtx.textAlign = 'center'; fxCtx.textBaseline = 'middle';
    fxCtx.strokeStyle = 'rgba(0,0,0,0.85)'; fxCtx.lineWidth = 4;
    fxCtx.strokeText(ft.text, sc.x, sc.y);
    fxCtx.fillStyle = ft.col;
    fxCtx.fillText(ft.text, sc.x, sc.y);
    fxCtx.restore();
  }
}

// ---------- HUD ----------
const hud = {
  speed: $('#hSpeed'), limit: $('#hLimit'), time: $('#hTime'), score: $('#hScore'), viol: $('#hViol'), dmg: $('#hDmgBar'),
  next: $('#hNext'), remain: $('#hRemain'), toast: $('#toast'), warn: $('#warn'), weave: $('#hWeave'), gear: $('#hGear'), rpm: $('#hRpm'), nitro: $('#hNitro'), nitroBtn: $('#btnNitro'), beam: $('#beam'),
  pax: $('#hPax'), fuel: $('#hFuelBar'), chipPax: $('#chipPax'), chipFuel: $('#chipFuel'), walkFill: $('#walkFill'), walkPct: $('#walkPct'), comfort: $('#hComfort')
};
let toastTimer = 0;
// a pixel postcard of the landmark slides down from the top for a few seconds
let postcardTimer = 0;
function showPostcard(lm, photo) {
  const box = $('#postcard'); if (!box) { toast(`${T.cardUnlocked} ${lm.name}`, 'good'); return; }
  box.querySelector('img').src = POSTCARD.url(C.id, lm.idx);
  box.querySelector('small').textContent = photo ? T.photoTaken : T.cardUnlocked.replace(/[:：]\s*$/, '');
  box.querySelector('b').textContent = lm.name;
  box.classList.add('show'); clearTimeout(postcardTimer);
  postcardTimer = setTimeout(() => box.classList.remove('show'), 4000);
}
function toast(msg, kind) { hud.toast.textContent = msg; hud.toast.className = 'toast show ' + (kind || ''); toastTimer = 2.4; }
const mini = $('#mini'); const mctx = mini.getContext('2d');
let miniPath = null, miniScale = 1, miniOff = [0, 0];
function prepMini() {
  const w = maxX - minX, d = maxZ - minZ; const size = 300; miniScale = (size - 30) / Math.max(w, d);
  miniOff = [(size - w * miniScale) / 2 - minX * miniScale, (size - d * miniScale) / 2 - minZ * miniScale];
  miniPath = new Path2D();
  for (let i = 0; i <= N; i += 4) { const x = PX[i] * miniScale + miniOff[0], y = PZ[i] * miniScale + miniOff[1]; if (i === 0) miniPath.moveTo(x, y); else miniPath.lineTo(x, y); }
  miniPath.closePath();
  miniBase = null;
}
// the road and landmarks only change when the destination does, so keep them in a second canvas
let miniBase = null, miniDest;
function drawMini(px, pz) {
  if (!miniBase || miniDest !== game.dest) {
    miniDest = game.dest; miniBase = miniBase || document.createElement('canvas'); miniBase.width = miniBase.height = 300;
    const b = miniBase.getContext('2d'); b.clearRect(0, 0, 300, 300);
    b.lineJoin = 'round'; b.strokeStyle = 'rgba(0,0,0,0.35)'; b.lineWidth = 11; b.stroke(miniPath);
    b.strokeStyle = C.look.miniRoad; b.lineWidth = 6; b.stroke(miniPath);
    drawMiniDots(b);
  }
  const g = mctx; g.imageSmoothingEnabled = settings.look !== 'pixel'; g.clearRect(0, 0, 300, 300); g.drawImage(miniBase, 0, 0);
  g.fillStyle = C.look.miniMe; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(px * miniScale + miniOff[0], pz * miniScale + miniOff[1], 9, 0, 7); g.fill(); g.stroke();
}
function drawMiniDots(g) {
  for (const lm of LMS) { g.fillStyle = (game.dest && game.dest === lm) ? C.look.miniDest : C.look.miniDot; const x = lm.x * miniScale + miniOff[0], y = lm.z * miniScale + miniOff[1]; g.beginPath(); g.arc(x, y, game.dest === lm ? 9 : 5, 0, 7); g.fill(); }
}

// ---------- trips ----------
function orderedLandmarks() {
  // landmarks in travel order for the chosen direction, starting at landmark 0
  const base = LMS[0].s;
  return LMS.slice().sort((a, b) => aheadDist(base, a.s) - aheadDist(base, b.s));
}
function tripList() {
  const ord = orderedLandmarks(); const out = [];
  const minTrip = Math.min(2200, L * 0.2);
  for (let i = 0; i < ord.length; i++) {
    const a = ord[i];
    let hop = C.tripHop || 3, b = ord[(i + hop) % ord.length], len = aheadDist(a.s, b.s);
    while (len < minTrip && hop < ord.length - 1) { hop++; b = ord[(i + hop) % ord.length]; len = aheadDist(a.s, b.s); }
    out.push({ from: a, to: b, len });
  }
  out.push({ lap: true, from: ord[0], to: ord[0], len: L });
  out.push({ free: true, from: ord[0], to: null, len: 0 });
  return out;
}

// ---------- game flow ----------
let startToastMsg = '';
function startTrip(opts) {
  opts = opts || {}; clearFx();
  clearTimeout(postcardTimer); const pc = $('#postcard'); if (pc) pc.classList.remove('show');
  const kConf = $('#kConf'); if (kConf) kConf.innerHTML = '';
  resetInputs();
  audioInit();
  game.kids = !!opts.kids; document.body.classList.toggle('kids', game.kids || !!settings.kids);
  buildPlayer();
  DIR = settings.dir;
  const trips = tripList(); const tr = trips[opts.free ? trips.length - 1 : Math.min(settings.trip, trips.length - 1)];
  trafficLevel = opts.traffic != null ? opts.traffic : settings.traffic;
  player.t = tOfS(tr.from.s) + 30; player.d = laneD(Math.min(1, LANES - 1)); player.v = 0; player.cruise = 40 / 3.6; player.lat = 0; player.steer = 0; player.laneT = Math.min(1, LANES - 1); player.dmg = 0;
  const initPax = player.paxCap > 0 ? Math.min(2, player.paxCap) : 0;
  Object.assign(game, { mode: 'drive', time: 0, dist: 0, startT: player.t, tripLen: tr.free ? 0 : tr.len - 30, dest: tr.free ? null : tr.to, weaves: 0, combo: 0, comboT: 0, weavePts: 0, radar: 0, crashes: 0, fines: 0, tolls: 0, bumps: 0, bonus: 0, nextBonus: 5000, nextShop: 25000, crashCool: 0, scrapeCool: 0, shake: 0, nitro: 0, boost: 0, boostCap: 1, boostK: 1, extraPts: 0, nitroReq: false, evT: mr(25, 45), paused: false, free: !!tr.free, lap: !!tr.lap, trip: tr, tour: !!opts.tour, lastOpts: opts.tour ? { free: true } : opts, pax: initPax, fares: 0, fuel: 100, fuelWarned: false, warnTxt: '', photos: 0, blurs: 0, photoPts: 0, photoTotal: 0, comfort: 100, comfortCool: 0 });
  // the landmarks this trip passes, the destination included: each one is a photo stop
  game.photoSet = tr.free ? null : new Set(LMS.filter((lm) => aheadDist(sOfT(player.t), lm.s) <= game.tripLen + 5).map((lm) => lm.idx));
  game.photoTotal = game.photoSet ? game.photoSet.size : 0;
  game.lastS = sOfT(player.t);
  for (const ev of events) {
    ev.lastT = null; ev.doneT = ev.skipT = null;
    if (ev.type === 'paxStop' && ev.paxMeshes) {
      for (const d of [-1, 1]) if (ev.paxMeshes[d]) ev.paxMeshes[d].visible = true;
    }
  }
  evEnd(); resetTraffic(); resetStops();
  showScreen(null);
  $('#hud').hidden = false; $('#touch').hidden = !isTouch();
  if (hud.chipPax) hud.chipPax.hidden = player.paxCap <= 0;
  if (hud.chipFuel) hud.chipFuel.hidden = false;
  hud.limit.textContent = C.limit;
  setText(hud.next, tr.free ? T.freeDrive : tr.to.name);
  // free drive has no goal, so the 'heading to' label goes and the line says where you are
  hud.next.parentNode.querySelector('.lbl').hidden = !!tr.free;
  startToastMsg = !opts.tour ? (player.paxCap > 0 ? T.serviceMode : (tr.free ? T.freeHint : T.goTo + ' ' + tr.to.name)) : '';
  game.count = opts.tour ? 0 : 3; game.countN = 4; player.cruise = opts.tour ? player.cruise : 0;
  walkClear(); game.walk = null;
  if (opts.walk) {
    walkSetup(); game.free = false; game.dest = null; game.tripLen = WALK_GOAL;
    setText(hud.next, T.walkGoal); hud.next.parentNode.querySelector('.lbl').hidden = false; if (hud.chipFuel) hud.chipFuel.hidden = true; if (hud.chipPax) hud.chipPax.hidden = true;
    if (speedoEl) setClass(speedoEl, 'over', false);
    startToastMsg = isTouch() ? T.walkHowTouch : T.walkHow;
  }
  if (haitham) haitham.g.visible = !!game.walk;
  player.group.visible = !game.walk;
  $('#hud').classList.toggle('walk', !!game.walk); $('#touch').classList.toggle('walk', !!game.walk);
  if (game.kids) {
    // a short trip that ends at the picked place, in the middle lane, on a sunny morning
    const lm = LMS[opts.place] || kidsPlaces()[0];
    player.t = tOfS(lm.s) - KIDS_LEN; player.laneT = Math.min(1, LANES - 1); player.d = laneD(player.laneT); player.paxCap = 0;
    Object.assign(game, { startT: player.t, tripLen: KIDS_LEN, dest: lm, free: false, lap: false, pax: 0 });
    game.lastS = sOfT(player.t); resetTraffic();
    kids.emoji = kidsCarLook(curCar())[0]; $('#kMe').textContent = kids.emoji; $('#kDest').src = POSTCARD.url(C.id, lm.idx);
    $('#kOops').hidden = true; $('#kidsUI .kL').classList.remove('hint'); $('#kidsUI .kR').classList.remove('hint');
    kidsSetup(); applyTime();
    hud.toast.className = 'toast'; toastTimer = 0; startToastMsg = '';
    say(T.kidsGoTo.replace('{place}', lm.name) + ' ' + T.kidsHow);
  }
  $('#kidsUI').hidden = !game.kids;
  radioStart();
}
// 3, 2, 1, go: the car waits at the line, then sets off
function countdown(dt) {
  game.count -= dt;
  const n = Math.ceil(game.count), el = $('#count');
  if (n !== game.countN) {
    game.countN = n; el.hidden = false; el.textContent = n > 0 ? n : T.go;
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    SND.cue(n > 0 ? 'count' : 'go'); vibrate(n > 0 ? 8 : [12, 30, 12]);
    if (n <= 0) {
      player.cruise = 40 / 3.6;
      if (startToastMsg) { toast(startToastMsg); startToastMsg = ''; }
      setTimeout(() => { if (game.count <= 0) el.hidden = true; }, 800);
    }
  }
}
// the car radio: picks up where you left it; the button lists the stations and Off
function radioStart() {
  if (game.kids || !settings.music || !(C.radio || []).length || settings.station < 0) { SND.radio.stop(); radioLabel(); return; }
  if (SND.radio.current !== settings.station) SND.radio.play(settings.station);
  SND.radio.pause(game.paused || game.mode !== 'drive');
  radioLabel();
}
function radioLabel() {
  const i = settings.music ? SND.radio.current : -1, b = $('#btnRadio');
  $('#radioName').textContent = i >= 0 ? T['radio' + i] : T.radioOff; b.classList.toggle('on', i >= 0);
}
// the radio button opens a short list: each station, then Off
const radioMenu = $('#radioMenu');
function radioMenuOpen(open) {
  if (open) {
    const cur = settings.music ? SND.radio.current : -1;
    radioMenu.innerHTML = (C.radio || []).map((_, i) => `<button type="button" role="menuitemradio" aria-checked="${i === cur}" data-i="${i}"><i></i>${T['radio' + i]}</button>`).join('') +
      `<button type="button" class="off" role="menuitemradio" aria-checked="${cur < 0}" data-i="-1"><i></i>${T.radioOff}</button>` +
      (isTouch() ? '' : `<p class="rkeys">${T.radioKeys}</p>`);
  }
  radioMenu.hidden = !open; $('#btnRadio').setAttribute('aria-expanded', open);
}
$('#btnRadio').onclick = () => { audioInit(); radioMenuOpen(radioMenu.hidden); };
// pick a station by number, or -1 for off; the list, the R key and the M key all come here
let radioLast = Math.max(0, settings.station);
function setStation(i) {
  audioInit();
  const prev = SND.radio.current;
  settings.station = i; if (i >= 0) { settings.music = 1; radioLast = i; } saveSettings(); SND.apply(settings);
  if (i >= 0) { if (prev !== i && SND.radio.tune) SND.radio.tune(); SND.radio.play(i); } else SND.radio.stop();
  radioMenuOpen(false); radioLabel();
  toast(i >= 0 ? '\u266A ' + T['radio' + i] : T.radioOff);
}
radioMenu.onclick = (e) => { const b = e.target.closest('button'); if (b) setStation(+b.dataset.i); };
// keyboard: R moves to the next station and then off, M turns the radio on or off
function radioKey(code) {
  const n = (C.radio || []).length; if (!n) return;
  const cur = settings.music ? SND.radio.current : -1;
  if (code === 'KeyR') setStation(cur + 1 >= n ? -1 : cur + 1);
  else setStation(cur >= 0 ? -1 : radioLast);
}
// a tap anywhere else closes the list
document.addEventListener('pointerdown', (e) => { if (!radioMenu.hidden && !e.target.closest('#radioMenu, #btnRadio')) radioMenuOpen(false); });
const sizeOf = (k) => (k === 'truck' || k === 'bus' || k === 'coaster' ? 'truck' : k === 'pickup' || k === 'suv' || k === 'van' ? 'van' : 'car');
// engine, road and wind follow the car every frame; the dashboard shows the gear the engine is in
function soundFrame() {
  const live = game.mode === 'drive' && !game.paused && !game.walk;
  const car = CARS[curCar()] || CARS[0];
  const s = driveIn;
  const isToy = game.kids && /^(f1|sports|bmw)$/.test(car.kind);
  s.live = live; s.idle = !!game.walk && !game.paused;
  s.kind = isToy ? 'toy' : (car.voice || car.kind);
  s.kmh = player.v * 3.6; s.vmax = isToy ? 65 : car.vmax;
  s.gas = (!!player.input.gas && game.count <= 0) || (game.count > 0 && game.count < 0.65);
  s.brake = !!player.input.brake; s.brakeAmt = player.input.brakeAmt || 0; s.cruising = player.input.cruising; s.slip = player.slip; s.boost = game.boost > 0;
  const d = SND.drive(s);
  if (live) { setText(hud.gear, d.gear); setStyle(hud.rpm, 'width', Math.round(d.rpm * 100) + '%'); }
  // release the horn once when driving stops, so the settings preview can still play
  if (!live && wasLive) { SND.horn(false); player.input.brake = false; if (player.brakeMat) player.brakeMat.color.set(0x660a08); }
  wasLive = live;
}
const driveIn = {}; let wasLive = false;
function finishTrip(reason) {
  game.mode = 'done'; evEnd(); resetInputs(); SND.cue(reason === 'arrive' ? 'finish' : 'wreck'); SND.radio.pause(true); $('#count').hidden = true;
  $('#hud').hidden = true; $('#touch').hidden = true;
  if (game.walk) return finishWalk(reason);
  if (game.kids) return kidsFinish();
  const viol = game.radar + game.crashes;
  const baseScore = computeScore();
  const cleanMul = reason === 'arrive' ? (viol === 0 ? 1.25 : viol === 1 ? 1.1 : 1) : 1;
  const cleanBonus = Math.round(baseScore * (cleanMul - 1));
  // a calm ride pays on arrival: 5 points for each point of comfort left
  const calmBonus = reason === 'arrive' ? Math.round(game.comfort) * 5 : 0;
  const score = baseScore + cleanBonus + calmBonus;
  const tripIdx = game.free ? tripList().length - 1 : settings.trip;
  const key = 'best:' + settings.dir + ':' + tripIdx;
  const best = store.get(key, 0);
  if ((reason === 'arrive' || game.free) && score > best) store.set(key, score);
  const comfortOk = Math.round(game.comfort), allPhotos = game.photos >= game.photoTotal, halfPhotos = game.photos * 2 >= game.photoTotal;
  const stars = viol === 0 && allPhotos && comfortOk >= 70 ? 3 : comfortOk >= 40 && halfPhotos ? 2 : 1;
  if (reason === 'arrive' && !game.free) {
    const sKey = 'stars:' + settings.dir + ':' + tripIdx;
    if (stars > store.get(sKey, 0)) store.set(sKey, stars);
  }
  $('#rTitle').textContent = reason === 'arrive' ? T.arrived : T.wrecked;
  $('#rSub').textContent = reason === 'arrive' ? (game.dest ? game.dest.name : '') : T.wreckedSub;
  const rows = [
    [T.rTime, fmtTime(game.time)], [T.rDist, (game.dist / 1000).toFixed(1) + ' ' + T.km], [T.rAvg, fmt(game.time > 0 ? game.dist / game.time * 3.6 : 0) + ' ' + T.kmh],
    [T.rPhotos, game.free ? fmt(game.photos) : ISO(fmt(game.photos) + '/' + fmt(game.photoTotal))], [T.rComfort, Math.round(game.comfort) + '%'], [T.rRadar, fmt(game.radar)], [T.rCrash, fmt(game.crashes)], [T.rFines, fmt(game.fines) + ' ' + C.currency]
  ];
  if (game.fares > 0) rows.push([T.rFares || T.rExtra, ISO('+' + fmt(game.fares * (C.fareMul || 1))) + ' ' + C.currency]);
  if (game.extraPts || cleanBonus) rows.push([T.rExtra, ISO('+' + fmt(game.extraPts + cleanBonus))]);
  if (calmBonus) rows.push([T.rCalm, ISO('+' + fmt(calmBonus))]);
  if (C.tollsAt) rows.push([T.tollName, fmt(game.tolls) + ' ' + C.currency]);
  $('#rStats').innerHTML = rows.map(([k, v]) => `<div class="stat"><span>${k}</span><b dir="auto">${v}</b></div>`).join('');
  $('#rScore').textContent = fmt(score);
  $('#rBest').textContent = (reason === 'arrive' || game.free) ? (score > best ? T.newBest : T.best + ' ' + fmt(best)) : '';
  const starsTxt = reason === 'arrive' ? ['', '★☆☆ · ', '★★☆ · ', '★★★ · '][stars] : '';
  $('#rRate').textContent = starsTxt + (reason !== 'arrive' ? T.rateBad : stars === 3 ? T.rateTop : stars === 2 ? T.rateMid : T.rateBad);
  showScreen('#result');
}
function finishWalk(reason) {
  const W = game.walk, score = walkScore(), ok = reason === 'arrive';
  const best = store.get('best:walk', 0); if (ok && score > best) store.set('best:walk', score);
  $('#rTitle').textContent = ok ? T.walkArrived : T.walkTired;
  $('#rSub').textContent = ok ? T.walkGoal : T.walkTiredSub;
  const rows = [[T.rTime, fmtTime(game.time)], [T.rDist, fmt(game.dist) + ' ' + T.meters], [T.rAvg, (game.time > 0 ? game.dist / game.time * 3.6 : 0).toFixed(1) + ' ' + T.kmh], [T.walkDodges, fmt(W.dodges)], [T.walkBumps, fmt(W.bumps)]];
  $('#rStats').innerHTML = rows.map(([k, v]) => `<div class="stat"><span>${k}</span><b dir="auto">${v}</b></div>`).join('');
  $('#rScore').textContent = fmt(score);
  $('#rBest').textContent = ok ? (score > best ? T.newBest : T.best + ' ' + fmt(best)) : '';
  $('#rRate').textContent = !ok ? T.rateBad : W.bumps === 0 ? T.rateTop : W.bumps <= 2 ? T.rateMid : T.rateBad;
  showScreen('#result');
}
// the camera fine for going this many km/h over the limit: the highest tier you passed
function radarFine(over) {
  const tiers = Array.isArray(C.fines.radar) ? C.fines.radar : [[0, C.fines.radar]];
  let f = tiers[0][1]; for (const [k, v] of tiers) if (over > k) f = v;
  return f;
}
function computeScore() { if (game.walk) return walkScore(); return Math.max(0, Math.round(game.dist / 10 + game.photoPts + game.extraPts + game.bonus + game.fares * 8)); }
// ---------- photo stops and the comfort meter ----------
// the slowest a car must go past a landmark for a sharp photo, and how far ahead the hint shows
const PHOTO_KMH = Math.max(30, Math.round(C.limit * 0.5 / 5) * 5), PHOTO_ZONE = 320;
function comfortHit(n, msg) {
  game.comfort = Math.max(0, game.comfort - n); game.comfortCool = 2.5;
  if (msg) { hud.weave.textContent = msg + '  -' + n; hud.weave.classList.remove('pop'); void hud.weave.offsetWidth; hud.weave.classList.add('pop'); }
}
// braking, speeding and nitro shake the passenger; calm driving wins their comfort back slowly
function comfortStep(dt, brakeAmt) {
  const over = player.v * 3.6 > C.limit + C.tolerance;
  let drop = 0;
  if (brakeAmt > 0 && player.v > 8) drop += 3 * brakeAmt;
  if (over) drop += 4;
  if (game.boost > 0) drop += 8;
  if (drop > 0) { game.comfort = Math.max(0, game.comfort - drop * dt); game.comfortCool = Math.max(game.comfortCool, 1); }
  else if (game.comfortCool > 0) game.comfortCool -= dt;
  else game.comfort = Math.min(100, game.comfort + dt * 1.5);
}
// cameras and crashes cost fines and damage, not points, so the score never drops back to 0
function tourEndShown() { return !$('#guideEnd').hidden; }
function togglePause() {
  if (game.mode !== 'drive' || tourEndShown()) return;
  game.paused = !game.paused; game.nitroReq = false; radioMenuOpen(false);
  SND.radio.pause(game.paused); if (game.paused) { SND.siren(null); hud.beam.dataset.c = ''; if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} }
  showScreen(game.paused ? '#pause' : null);
  if (tour) $('#guide').hidden = game.paused;
}
function toMenu() {
  if (game.mode === 'drive' && game.free && !game.tour && !game.kids && !game.walk) {
    const sc = computeScore(), key = 'best:' + settings.dir + ':' + (tripList().length - 1);
    if (sc > store.get(key, 0)) store.set(key, sc);
  }
  clearTimeout(postcardTimer); const pc = $('#postcard'); if (pc) pc.classList.remove('show');
  const kConf = $('#kConf'); if (kConf) kConf.innerHTML = '';
  if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
  const wasKids = game.kids; game.kids = false; kidsClear(); $('#kidsUI').hidden = true; if (wasKids) { buildPlayer(); applyTime(); } clearFx(); evEnd(); resetStops(); walkClear(); game.walk = null; if (haitham) haitham.g.visible = false; if (player.group) player.group.visible = true; $('#hud').classList.remove('walk'); $('#touch').classList.remove('walk'); SND.radio.stop(); radioMenuOpen(false); $('#count').hidden = true; if (tour) { tour = null; $('#guide').hidden = true; } resetInputs(); renderTrips(); renderBooklet(); game.mode = 'menu'; game.paused = false; $('#hud').hidden = true; $('#touch').hidden = true; if (settings.kids) kidsHome(0); else showScreen('#menu'); placeMenuCar();
}
function zeroChip(el, on) { if (el._zero !== on) { el._zero = on; el.parentNode.classList.toggle('zero', on); } }
let lastFocus = null;
function showScreen(sel) {
  const prev = document.querySelector('.screen:not([hidden])');
  if (sel && !prev && document.activeElement && document.activeElement !== document.body) lastFocus = document.activeElement;
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = ('#' + s.id) !== sel; });
  statusBar(!!sel);
  document.body.classList.toggle('paused', !!sel && game.paused && game.mode === 'drive');
  if (sel) {
    const target = $(sel);
    if (target) {
      const first = target.querySelector('button:not([hidden]):not(:disabled), a[href]:not([hidden]), input:not([hidden]):not(:disabled)');
      if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
    }
  } else if (lastFocus && lastFocus.isConnected && !lastFocus.closest('[hidden]')) {
    try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    lastFocus = null;
  }
}
// in the native apps, show the status bar in menus and keep the screen awake only while actively driving
function statusBar(show) {
  const keepAwake = !show && game.mode === 'drive' && !game.paused;
  try { window.webkit.messageHandlers.statusBar.postMessage(show); } catch (e) { /* not the iPhone app */ }
  try { window.webkit.messageHandlers.keepAwake.postMessage(keepAwake); } catch (e) { /* not the iPhone app */ }
  try { if (window.autostradAndroid && window.autostradAndroid.setKeepAwake) window.autostradAndroid.setKeepAwake(keepAwake); } catch (e) { /* not Android */ }
}
statusBar(!!document.querySelector('.screen:not([hidden])'));
let seenTouchInput = false;
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') seenTouchInput = true;
}, { passive: true });
const isTouch = () => seenTouchInput || (matchMedia('(pointer: coarse)').matches && !matchMedia('(hover: hover) and (pointer: fine)').matches);

// ---------- per-frame ----------
const P = {}, Q = {};
function step(dt) {
  if (game.mode !== 'drive' || game.paused) return;
  if (game.count > 0) { countdown(dt); return; }
  game.time += dt;
  // keyboard, buttons and the stick all feed the same three amounts
  let gasAmt = keys.ArrowUp || keys.KeyW || touch.gas ? 1 : 0;
  let brakeAmt = keys.ArrowDown || keys.KeyS || touch.brake ? 1 : 0;
  let steerIn = (keys.ArrowRight || keys.KeyD || touch.right ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || touch.left ? 1 : 0);
  if (stick.on) {
    // smooth out thumb jitter, and when the push is mostly up or down, ignore a little sideways drift
    const k = Math.min(1, dt * 22); stick.sx += (stick.x - stick.sx) * k; stick.sy += (stick.y - stick.sy) * k;
    const sx = Math.abs(stick.sx) < Math.abs(stick.sy) * 0.55 ? 0 : stick.sx;
    gasAmt = Math.max(gasAmt, pushAmt(stick.sy)); brakeAmt = Math.max(brakeAmt, pushAmt(-stick.sy));
    if ((settings.control !== 'tilt' || !tilt.ok) && Math.abs(sx) > 0.22 && !steerIn) steerIn = Math.sign(sx) * Math.min(1, (Math.abs(sx) - 0.22) / 0.45);
  }
  if (settings.control === 'tilt' && tilt.ok && !steerIn) steerIn = tilt.x;
  if (settings.control === 'wheel' && wheelIn.on && !steerIn) steerIn = wheelIn.x;
  steerIn *= HAND; // right on screen is toward the median when you drive on the left
  // kids never steer or press gas: the arrows pick a lane and the car keeps a gentle speed; STOP holds it back; stick up gives a gentle smile boost
  if (game.kids) { gasAmt = 0; steerIn = 0; brakeAmt = keys.ArrowDown || keys.KeyS || touch.brake || kStick.y > 0.4 ? 1 : 0; game.nitroReq = false; }
  const gas = gasAmt > 0, brake = brakeAmt > 0;
  const horn = keys.Space || keys.KeyH || touch.horn;
  if (game.walk) {
    const hornTap = horn && !game.hornWas; game.hornWas = horn;
    trackAt(player.t, swD(player.t, player.d), P);
    updateTraffic(dt, false);
    const end = walkStep(dt, gas, brake, steerIn, hornTap);
    if (end) { finishTrip(end === 'arrive' ? 'arrive' : 'wreck'); return; }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) hud.toast.className = 'toast'; }
    return;
  }
  // distance-based per-car fuel consumption
  if (!game.tour && !game.kids && player.v > 2) {
    const fBurn = dt * player.v * 0.0068 * (player.fuelRate || 1) * (gas ? 1.25 : 1) * (game.boost > 0 ? 1.6 : 1);
    game.fuel = Math.max(0, game.fuel - fBurn);
    if (game.fuel < 22 && !game.fuelWarned) { game.fuelWarned = true; toast(T.fuelLow, 'bad'); SND.cue('bad'); }
  }
  // speed: the car cruises on its own; gas raises speed up to exact car vmax without double-counting aero drag
  const feel = 1.35 - 0.007 * settings.steerFeel; // light steering reacts faster
  if (game.kids) player.cruise = kStick.y < -0.4 ? KIDS_V * 1.35 : KIDS_V;
  let a = 0;
  const dragMax = 0.25 + 0.0006 * player.vmax * player.vmax;
  if (gas) {
    const vr = clamp(player.v / player.vmax, 0, 1);
    a += gasAmt * (player.accel * (1 - vr * vr) + dragMax * Math.min(1, vr * 1.15));
    if (game.boost <= 0) player.cruise = Math.min(player.vmax, player.v);
  }
  if (brake) {
    a -= player.v > 0.5 ? (5 + 0.09 * settings.brakeFeel) * brakeAmt : 0;
    if (game.boost <= 0) player.cruise = player.v;
  }
  if (gas || brake) a -= 0.25 + 0.0006 * player.v * player.v;
  else a += clamp((player.cruise - player.v) * 1.2, -2.5, player.accel * 0.6);
  // nitro: fire it for a burst; fired with the gauge in the gold part it pushes harder and pays points
  if (game.nitroReq) {
    game.nitroReq = false;
    if (game.boost <= 0 && game.nitro >= 0.25) {
      const perfect = game.nitro >= NITRO_SWEET[0] && game.nitro <= NITRO_SWEET[1];
      game.boost = 1.2 + game.nitro * 3; game.boostCap = perfect ? 1.25 : 1.15; game.boostK = perfect ? 1.3 : 1; game.nitro = 0;
      if (perfect) { game.extraPts += 150; toast(T.nitroPerfect, 'good'); spawnFxText(P.x, P.y + 2.2, P.z, T.nitroPerfect, '#38bdf8'); vibrate([20, 30, 40]); } else vibrate(25);
      SND.nitro(perfect, game.boost);
    }
  }
  // the cruise speed stays where it was, so the car eases back to it once the burst ends
  if (game.boost > 0) { game.boost -= dt; a += player.accel * 0.9 * game.boostK; }
  const dmgSlow = (player.dmg > 60 ? 0.8 : 1) * (game.fuel <= 0 ? 0.55 : 1);
  // past the top speed (after a boost, or once damage slows the car) ease back down instead of stopping dead
  const vCap = player.vmax * dmgSlow * (game.boost > 0 ? game.boostCap : 1);
  let nv = player.v + a * dt; if (nv > vCap) nv = Math.max(vCap, Math.min(nv, player.v) - 3 * dt);
  player.v = Math.max(0, nv);
  if (game.boost <= 0) player.cruise = Math.min(player.cruise, player.vmax * dmgSlow);
  // steering
  trackAt(player.t, player.d, P);
  // keys are on/off, so ease the input in and out to feel like turning a wheel
  const steer = Math.abs(steerIn) > 0.3 ? Math.sign(steerIn) : 0;
  player.steer += clamp(steerIn - player.steer, -dt * (steerIn ? 8 : 10) * feel, dt * (steerIn ? 8 : 10) * feel);
  let tgt = player.steer * (3.2 + Math.min(player.v, 30) * 0.13) * player.grip * feel * clamp(player.v / 6, 0, 1);
  // while steering, aim for the next lane over; let go and the car settles there, so a quick tap is a full lane change
  const lanePos = (player.d - MED - SH) / LW - 0.5;
  if (steer) {
    const lt = clamp(steer > 0 ? Math.ceil(lanePos + 0.05) : Math.floor(lanePos - 0.05), 0, LANES - 1);
    if (lt !== player.laneT && (stick.on || settings.control === 'tilt')) vibrate(10);
    player.laneT = lt;
  }
  if (Math.abs(player.steer) < 0.05 && player.v > 2) tgt += game.kids ? clamp((laneD(player.laneT) - player.d) * 1.7, -KIDS_SIDE(), KIDS_SIDE()) : clamp((laneD(player.laneT) - player.d) * 1.1, -2.2, 2.2);
  player.lat += (tgt - player.lat) * Math.min(1, dt * 5.5);
  // curves only push you outward when you take them faster than the car's grip allows
  const need = Math.abs(P.k) * player.v * player.v, cap = 6.5 * player.grip;
  if (need > cap) player.lat -= Math.sign(P.k) * (need - cap) * 0.6 * dt;
  player.slip = need > cap ? (need - cap) / cap : Math.abs(player.lat) > 2.5 && player.v > 15 ? (Math.abs(player.lat) - 2.5) / 4 : 0;
  player.d += player.lat * dt;
  const dMax = dMaxAt(player.t);
  if (game.scrapeCool > 0) game.scrapeCool -= dt;
  if (player.d < D_MIN || player.d > dMax) {
    player.d = clamp(player.d, D_MIN, dMax); player.lat *= -0.2;
    if (player.v > 8 && !game.kids) {
      player.v *= 1 - 0.8 * dt;
      if (!game.tour) player.dmg += 4 * dt * player.tough;
      if (toastTimer <= 0) toast(T.scrape, 'bad');
      if (game.scrapeCool <= 0) { game.scrapeCool = 0.35; if (SND.scrape) SND.scrape(clamp(player.v / 35, 0.25, 1)); vibrate(30); }
    }
  }
  paxStopStep(dt, gas);
  if (game.kids) kidsStep(dt);
  runStepTimers(dt); updateWalkers(dt);
  const prevT = player.t;
  player.t += player.v * dt;
  game.dist += player.v * dt;
  // traffic & collisions (separate physical resolution from cooldown penalties so cars never ghost-phase)
  updateTraffic(dt, horn);
  if (game.crashCool > 0) game.crashCool -= dt;
  for (const c of SAME) {
    const dt2 = c.t - player.t, dd = c.d - player.d;
    const lenSum = (c.len + player.len) / 2, widSum = (c.wid + player.wid) / 2;
    const penT = lenSum - Math.abs(dt2), penD = widSum - 0.1 - Math.abs(dd);
    if (penT > 0 && penD > 0) {
      const relV = Math.abs(player.v - c.v);
      const sideSwipe = penD < penT;
      if (sideSwipe) {
        player.d = clamp(player.d - Math.sign(dd || 1) * (penD + 0.12), D_MIN, dMax);
        player.lat = -Math.sign(dd || 1) * 3;
      } else {
        if (dt2 > 0) { player.v = Math.min(player.v, c.v) * 0.6; player.t = c.t - lenSum - 0.3; }
        else { c.v = Math.min(c.v, player.v) * 0.6; c.t = player.t - lenSum - 0.3; }
      }
      if (game.crashCool <= 0) {
        game.crashCool = 1.2;
        if (!game.tour && !game.kids) {
          game.crashes++; game.fines += C.fines.crash;
          player.dmg += (sideSwipe ? (4 + relV * 0.24) : (6 + relV * 0.42)) * player.tough;
        }
        game.shake = sideSwipe ? 0.35 : 0.6; game.combo = 0; game.comboT = 0;
        if (!game.tour && !game.kids) comfortHit(sideSwipe ? 12 : 20);
        player.cruise = Math.min(player.cruise, player.v * 0.85);
        if (Math.abs(dd) > 0.8) player.laneT = clamp(Math.round((player.d - MED - SH) / LW - 0.5 - Math.sign(dd) * 0.5), 0, LANES - 1);
        if (game.kids) { kidsOops(); continue; }
        toast(T.crash, 'bad'); SND.crash(relV * 3.6 / 50 + 0.25); vibrate([60, 30, 90]); SND.otherHorn(dd * HAND * 2, Math.abs(dt2) + 3, C.horn);
        if (!sideSwipe && relV > 12) { game.hitstop = 0.045; player.heaveV += 0.9; }
        spawnSparks(P.x, P.y + 0.9, P.z, 16, '#fbbf24');
        if (C.barks && C.barks.cut) spawnBark(c, mpick(C.barks.cut));
      }
    }
    // weaving: passing close
    if (!c.passed && dt2 < -lenSum) {
      c.passed = true;
      if (Math.abs(dd) < 6.5 && player.v > c.v + 3) SND.passBy((Math.sign(dd) || 1) * HAND, sizeOf(c.kind), 1 - Math.abs(dd) / 7.5);
      // a close pass at speed scares the passenger: no points for it, the comfort meter drops
      if (Math.abs(dd) < 3.8 && player.v > c.v + 3 && player.v > 15 && !game.kids && !game.tour) {
        game.weaves++;
        comfortHit(6, T.tooClose);
      }
    } else if (c.passed && dt2 > lenSum) { c.passed = false; if (Math.abs(dd) < 6.5 && c.v > player.v + 3) SND.passBy((Math.sign(dd) || 1) * HAND, sizeOf(c.kind), 1 - Math.abs(dd) / 7.5); }
  }
  if (game.comboT > 0 && !game.stop) game.comboT -= dt;
  for (const c of ONC) {
    const ahead = c.t > player.t;
    if (c.ahead && !ahead) { const gap = Math.abs(c.d - player.d); if (gap < 16) SND.passBy(-HAND, sizeOf(c.kind), 1 - (gap - 3) / 15); }
    c.ahead = ahead;
  }
  // riding close behind a car fills the nitro slowly
  let draft = false;
  if (player.v > 14 && game.boost <= 0) for (const c of SAME) { const g = c.t - player.t - (c.len + player.len) / 2; if (g > 0 && g < 24 && Math.abs(c.d - player.d) < 1.3) { draft = true; break; } }
  if (draft) game.nitro = Math.min(1, game.nitro + dt * 0.06);
  const hornTap = horn && !game.hornWas; game.hornWas = horn;
  const evTxt = game.kids ? '' : roadEvent(dt, hornTap, horn);
  // events & landmark postcards
  const sNow = sOfT(player.t), sPrev = sOfT(prevT); const moved = player.t - prevT;
  let warnTxt = '', radarWarn = false;
  // kids skip cameras, bumps, tolls, stops and fuel: nothing to pay or fail
  if (!game.kids) for (const ev of events) {
    const ahead = aheadDist(sNow, ev.s), prevAhead = aheadDist(sPrev, ev.s);
    if (ev.type === 'radar' && ahead < 350) {
      warnTxt = T.radarAhead + ' ' + Math.round(ahead) + ' ' + T.meters; radarWarn = true;
      if (!game.tour && ahead < 260 && game.time > (game.radarBeepT || 0)) {
        const fast = player.v * 3.6 > C.limit + C.tolerance;
        game.radarBeepT = game.time + (fast ? 0.55 : 1.1);
        SND.cue(fast ? 'radarFast' : 'radar');
      }
    }
    else if (ev.type === 'fuelStop' && game.fuel < 45 && ahead < 250 && !warnTxt) warnTxt = T.refuel + ' · ' + Math.round(ahead) + ' ' + T.meters;
    else if (ev.type === 'paxStop' && player.paxCap > 0 && ahead < 260 && !warnTxt && !game.stop && !(ev.doneT != null && Math.abs(player.t - ev.doneT) < 300)) warnTxt = T.paxAhead + ' ' + Math.round(ahead) + ' ' + T.meters + ' · ' + T.paxHow;
    if (moved > 0 && (prevAhead <= moved || ahead + moved >= L) && !(ev.lastT != null && Math.abs(player.t - ev.lastT) < 40)) { // just passed it
      ev.lastT = player.t;
      const kmh = player.v * 3.6;
      if (ev.type === 'radar') {
        if (kmh > C.limit + C.tolerance && !game.tour) {
          const fine = radarFine(kmh - C.limit);
          game.radar++; game.fines += fine; game.combo = 0; game.comboT = 0; game.nitro = Math.max(0, game.nitro - 0.25); comfortHit(5);
          toast(T.flash + ' ' + Math.round(kmh) + ' ' + T.kmh + ' · ' + fine + ' ' + C.currency, 'bad'); flash(); SND.cue('flash'); vibrate([60, 40, 60]);
        } else {
          if (!game.tour) { game.extraPts += 75; game.nitro = Math.min(1, game.nitro + 0.1); spawnFxText(P.x, P.y + 2.2, P.z, '+75', '#38d996'); }
          toast(T.radarOk, 'good'); SND.cue('ok');
        }
      } else if (ev.type === 'bump') {
        player.heaveV += clamp(kmh / 55, 0.35, 1.4);
        if (kmh > 35) { if (!game.tour) { player.dmg += (kmh - 35) * 0.22 * player.tough; comfortHit(10); } game.shake = 0.5; game.bumps++; toast(T.bumpHit, 'bad'); SND.bump((kmh - 35) / 15); vibrate(80); } else toast(T.bumpOk, 'good');
      } else if (ev.type === 'toll') {
        if (!game.tour) { game.tolls += C.tollFee; toast(T.tollName + ' · ' + C.tollFee + ' ' + C.currency); SND.cue('toll'); }
      } else if (ev.type === 'paxStop' && player.paxCap > 0) {
        // drove past without stopping: the people at the shelter are left waiting
        if (!game.tour && !(game.stop && game.stop.ev === ev) && !(ev.doneT != null && Math.abs(player.t - ev.doneT) < 300)) { toast(T.paxMissed, 'bad'); SND.cue('bad'); }
      } else if (ev.type === 'fuelStop') {
        const nearKerb = player.d >= laneD(LANES - 1) - LW * 0.75;
        if (nearKerb && (game.fuel < 95 || player.dmg > 5)) {
          game.fuel = 100; game.fuelWarned = false;
          player.dmg = Math.max(0, player.dmg - 25);
          if (!game.tour) game.extraPts += 100;
          toast(T.refuel, 'good');
          spawnFxText(P.x, P.y + 2.3, P.z, T.refuel, '#38bdf8');
          SND.cue('refuel'); vibrate([20, 30, 20]);
        }
      }
    }
  }
  // photo stops: slow down past a landmark and the passenger takes its photo, which is also its postcard
  if (!game.tour && !game.kids) {
    for (const lm of LMS) {
      if (game.photoSet && !game.photoSet.has(lm.idx)) continue;
      const ahead = aheadDist(sNow, lm.s);
      if (moved > 0 && aheadDist(sPrev, lm.s) <= moved) {
        const kmh = player.v * 3.6;
        if (kmh <= PHOTO_KMH + 2) {
          game.photos++; const pts = 300 + Math.round(game.comfort * 2); game.photoPts += pts;
          if (!album[lm.idx]) { album[lm.idx] = 1; saveAlbum(); }
          showPostcard(lm, true); flash();
          spawnFxText(P.x, P.y + 2.6, P.z, '+' + pts, '#fbbf24');
          SND.cue('bonus'); vibrate([15, 30, 15]);
        } else { game.blurs++; toast(T.photoBlur.replace('{place}', lm.name), 'bad'); SND.cue('bad'); }
      } else if (ahead < PHOTO_ZONE && !radarWarn) warnTxt = T.photoAhead.replace('{place}', lm.name).replace('{kmh}', PHOTO_KMH) + ' · ' + Math.round(ahead) + ' ' + T.meters;
    }
    comfortStep(dt, brakeAmt);
  }
  if (!warnTxt) warnTxt = evTxt;
  game.warnTxt = warnTxt;
  // distance milestones every 5 km
  if (game.dist >= game.nextBonus && !game.kids) { game.bonus += 250; game.nextBonus += 5000; toast(T.bonus, 'good'); SND.cue('bonus'); vibrate([30, 40, 30, 40, 60]); }
  if (game.free && game.dist >= game.nextShop) { game.nextShop += 25000; player.dmg = 0; game.fuel = 100; toast(T.workshop, 'good'); }
  // horn
  SND.horn(horn, C.horn, (CARS[curCar()] || CARS[0]).kind);
  const pin = player.input; pin.gas = gas; pin.brakeAmt = brakeAmt; pin.cruising = !gas && !brake && player.v > 2;
  if (pin.brake !== brake) { pin.brake = brake; player.brakeMat.color.set(brake ? 0xff2a1a : 0x660a08); }
  // destination
  if (!game.free) {
    const remain = game.tripLen - (player.t - game.startT);
    if (remain <= 0) { finishTrip('arrive'); return; }
  }
  if (player.dmg >= 100) { player.dmg = 100; finishTrip('wreck'); return; }
  if (tour) tourCheck({ gas, brake, horn });
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) hud.toast.className = 'toast'; }
}
// the HUD is drawn once per frame (physics can step several times), and each value is written only when it changes
const hudLast = new Map();
function setText(el, v) { v = String(v); if (hudLast.get(el) !== v) { hudLast.set(el, v); el.textContent = v; } }
function setStyle(el, k, v) { const key = k + '|'; let m = hudLast.get(key); if (!m) hudLast.set(key, m = new Map()); if (m.get(el) !== v) { m.set(el, v); if (k[0] === '-') el.style.setProperty(k, v); else el.style[k] = v; } }
function setClass(el, c, on) { if (el.classList.contains(c) !== on) el.classList.toggle(c, on); }
let speedoEl = null;
function drawHud() {
  if (game.kids) { kidsHud(); return; }
  if (game.walk) {
    setText(hud.speed, Math.round(player.v * 3.6)); speedoEl = speedoEl || hud.speed.closest('.speedo'); setClass(speedoEl, 'over', false);
    setText(hud.time, fmtTime(game.time)); setText(hud.score, fmt(walkScore()));
    setText(hud.viol, game.walk.bumps + '/' + WALK_MAX_BUMPS); zeroChip(hud.score, false); zeroChip(hud.viol, false);
    const pct = clamp(Math.round((game.dist / WALK_GOAL) * 100), 0, 100);
    if (hud.walkFill) setStyle(hud.walkFill, 'width', pct + '%');
    if (hud.walkPct) setText(hud.walkPct, pct + '%');
    const nShow = (game.boost > 0 ? Math.min(1, game.boost / 4) : game.nitro).toFixed(2);
    setStyle(hud.nitro, '--n', nShow); setStyle(hud.nitroBtn, '--n', nShow); setClass(hud.nitro, 'on', game.boost > 0); setClass(hud.nitroBtn, 'on', game.boost > 0); setClass(hud.nitroBtn, 'ready', game.boost <= 0 && game.nitro >= 0.25);
    const w = toastTimer > 0 ? '' : game.warnTxt || ''; setText(hud.warn, w); if (hud.warn.hidden !== !w) hud.warn.hidden = !w;
    setText(hud.remain, Math.max(0, Math.ceil(WALK_GOAL - game.dist)) + ' ' + T.meters);
    return;
  }
  const kmh = Math.round(player.v * 3.6);
  setText(hud.speed, kmh); speedoEl = speedoEl || hud.speed.closest('.speedo'); setClass(speedoEl, 'over', kmh > C.limit + C.tolerance);
  const pts = computeScore(), viol = game.radar + game.crashes;
  setText(hud.time, fmtTime(game.time)); setText(hud.score, fmt(pts)); setText(hud.viol, viol);
  // points and fines show once there is something to show
  zeroChip(hud.score, !pts); zeroChip(hud.viol, !viol);
  if (hud.comfort) { const cf = Math.round(game.comfort); setText(hud.comfort, cf + '%'); setClass(hud.comfort.parentNode, 'low', cf < 40); }
  if (hud.pax && player.paxCap > 0) setText(hud.pax, `${game.pax}/${player.paxCap}`);
  if (hud.fuel) setStyle(hud.fuel, 'width', Math.round(game.fuel) + '%');
  setStyle(hud.dmg, 'width', Math.round(player.dmg) + '%');
  const sweet = game.boost <= 0 && game.nitro >= NITRO_SWEET[0] && game.nitro <= NITRO_SWEET[1];
  const nShow = (game.boost > 0 ? Math.min(1, game.boost / 4) : game.nitro).toFixed(2);
  setStyle(hud.nitro, '--n', nShow); setStyle(hud.nitroBtn, '--n', nShow);
  setClass(hud.nitro, 'sweet', sweet); setClass(hud.nitro, 'on', game.boost > 0);
  setClass(hud.nitroBtn, 'sweet', sweet); setClass(hud.nitroBtn, 'on', game.boost > 0); setClass(hud.nitroBtn, 'ready', game.boost <= 0 && game.nitro >= 0.25);
  // the hint and the toast share one spot on phones, so the toast wins while it shows
  const w = toastTimer > 0 ? '' : game.warnTxt || ''; setText(hud.warn, w); if (hud.warn.hidden !== !w) hud.warn.hidden = !w;
  // free drive has no goal, so the top line says which landmark you are passing
  if (game.free) setText(hud.next, nearName());
  const km = game.free ? game.dist : Math.max(0, game.tripLen - (player.t - game.startT));
  setText(hud.remain, (km / 1000).toFixed(1) + ' ' + T.km);
}
function nearName() {
  const s = sOfT(player.t); let best = null, bd = 1500;
  for (const lm of LMS) { const d = Math.min(aheadDist(s, lm.s), aheadDist(lm.s, s)); if (d < bd) { bd = d; best = lm; } }
  return best ? T.near.replace('{place}', best.name) : T.freeDrive;
}
function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

const fxEl = document.querySelector('#fx'), garageEl = document.querySelector('#garage');
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
let walkCamBack = 0;
let camInit = false, orbit = 0, camRoll = 0, nitroFov = 0;
const tmpEuler = new THREE.Euler();
let miniTick = 0, lastSpd = '';
function render(dt) {
  // player
  if (game.walk) walkRender();
  if (game.kids) kidsRender();
  trackAt(player.t, game.walk ? swD(player.t, player.d) : player.d, P);
  const yaw = yawOf(P.fx, P.fz) - Math.atan2(player.lat * HAND, Math.max(player.v, 4)) * 0.8;
  player.group.position.set(P.x, P.y, P.z);
  // pitch from slope + 3-DOF spring suspension (body roll, acceleration squat / brake dive, speed-bump heave)
  trackAt(player.t + 3, player.d, Q); const pitch = Math.atan2(Q.y - P.y, 3);
  player.group.rotation.set(0, 0, 0); player.group.rotateY(yaw); player.group.rotateX(pitch);
  if (!game.paused && dt > 0) {
    const dv = clamp((player.v - (player.prevV || 0)) / Math.max(dt, 0.004), -14, 14);
    player.prevV = player.v;
    const tgtRoll = clamp(-player.lat * HAND * 0.028, -0.075, 0.075);
    const tgtPitch = clamp(-dv * 0.0045 - (game.boost > 0 ? 0.025 : 0), -0.055, 0.065);
    const kS = 1 - Math.exp(-dt * 11);
    player.rollS += (tgtRoll - player.rollS) * kS;
    player.pitchS += (tgtPitch - player.pitchS) * kS;
    player.heaveV += (-player.heaveS * 58 - player.heaveV * 9.5) * dt;
    player.heaveS = clamp(player.heaveS + player.heaveV * dt, -0.14, 0.24);
    player.wheelRot -= player.v * dt;
  }
  if (player.bodyGrp) {
    player.bodyGrp.position.y = player.heaveS;
    player.bodyGrp.rotation.set(player.pitchS, 0, player.rollS);
  }
  // spin all 4 hero wheels proportionally to speed and turn front wheels with steering
  for (const w of player.wheels) {
    w.mesh.rotation.x = player.wheelRot / Math.max(0.25, w.r);
    if (w.front) w.piv.rotation.y = clamp(-player.steer * HAND * 0.38, -0.42, 0.42);
  }
  // twin rear tailpipe nitro flame cones
  if (player.flames) {
    const lit = game.mode === 'drive' && !game.walk && game.boost > 0;
    player.flames.visible = lit;
    if (lit) {
      flameMat.color.setHex(game.boostK > 1.1 ? 0x38bdf8 : 0xfbbf24);
      const flick = 0.85 + Math.sin(performance.now() * 0.045) * 0.3;
      player.flames.scale.set(1, 1, flick * (game.boostK > 1.1 ? 1.35 : 1.0));
    }
  }
  if (player.charmMesh) {
    player.charmMesh.rotation.z = clamp(-player.lat * HAND * 0.14 + Math.sin(game.time * 5.5) * 0.04, -0.45, 0.45);
  }
  if (headlight.intensity > 0) { trackAt(player.t + 1.8, player.d, Q); headlight.position.set(Q.x, Q.y + 0.75, Q.z); trackAt(player.t + 26, player.d, Q); headlight.target.position.set(Q.x, Q.y, Q.z); }
  if (!game.paused) drawWeather(dt);
  // centre the shadow box a little ahead of the car, where the camera looks
  const sunX = P.x + P.fx * 30, sunZ = P.z + P.fz * 30;
  sun.target.position.set(sunX, P.y, sunZ); sun.position.set(sunX + SUN_DIR.x * 400, P.y + SUN_DIR.y * 400, sunZ + SUN_DIR.z * 400);
  let si = 0; const setShadow = (x, y, z, yw, w, l) => { if (si >= MAXS) return; tmpQ.setFromAxisAngle(UP, yw); tmpM.compose(tmpV.set(x, y + 0.04, z), tmpQ, tmpS.set(w * 1.3, 1, l * 1.15)); shadows.setMatrixAt(si++, tmpM); };
  if (game.walk) setShadow(P.x, P.y + SW_Y, P.z, yaw, 0.45, 0.4); else setShadow(P.x, P.y, P.z, yaw, player.wid, player.len);
  // cars further than this are a few pixels; skip drawing them
  const far = settings.quality === 'high' ? 900 : 560;
  const Q2 = {};
  for (const c of SAME) {
    const rel = c.t - player.t;
    const vis = rel > -65 && rel < far;
    c.mesh.visible = vis;
    if (!vis) continue;
    c.mesh.castShadow = Math.abs(rel) < 75;
    if (c.cg) { const g = Math.abs(rel) > 140 ? c.cg.gl : c.cg.g; if (c.mesh.geometry !== g) c.mesh.geometry = g; } // simpler model when far
    trackAt(c.t, c.d, Q);
    c.mesh.position.set(Q.x, Q.y, Q.z);
    const wantDy = c.tl !== c.lane ? Math.sign(laneD(c.tl) - c.d) * HAND * 0.085 : 0;
    c.dy = (c.dy || 0) + (wantDy - (c.dy || 0)) * Math.min(1, dt * 8);
    let cPitch = 0;
    if (C.hills && Math.abs(rel) < 200) { trackAt(c.t + 3, c.d, Q2); cPitch = Math.atan2(Q2.y - Q.y, 3); }
    c.mesh.rotation.set(0, 0, 0); c.mesh.rotateY(yawOf(Q.fx, Q.fz) - c.dy); if (cPitch) c.mesh.rotateX(cPitch);
    if (c.brk) c.brk.visible = !!c.braking && Math.abs(rel) < 240;
    setShadow(Q.x, Q.y, Q.z, yawOf(Q.fx, Q.fz) - c.dy, c.wid, c.len);
  }
  for (const c of ONC) {
    const rel = c.t - player.t;
    const vis = rel > -65 && rel < far;
    c.mesh.visible = vis;
    if (!vis) continue;
    c.mesh.castShadow = Math.abs(rel) < 75;
    if (c.cg) { const g = Math.abs(rel) > 140 ? c.cg.gl : c.cg.g; if (c.mesh.geometry !== g) c.mesh.geometry = g; } // simpler model when far
    trackAt(c.t, c.d, Q); c.mesh.position.set(Q.x, Q.y, Q.z);
    const yw = yawOf(-Q.fx, -Q.fz);
    let cPitch = 0;
    if (C.hills && Math.abs(rel) < 200) { trackAt(c.t - 3, c.d, Q2); cPitch = Math.atan2(Q2.y - Q.y, 3); }
    c.mesh.rotation.set(0, 0, 0); c.mesh.rotateY(yw); if (cPitch) c.mesh.rotateX(cPitch);
    if (Math.abs(rel) < 160) setShadow(Q.x, Q.y, Q.z, yw, c.wid, c.len);
  }
  if (!game.paused) updateMetro(dt);
  shadows.count = si; shadows.instanceMatrix.needsUpdate = true;
  // camera with frame-rate-independent exponential smoothing
  if (game.walk && (game.mode === 'drive' || game.mode === 'done')) {
    // just behind and above Haitham's shoulder, looking down the sidewalk
    const tall = camera.aspect < 0.8 ? 1.35 : 1; // an upright phone sits a step further back
    // with the dog on his heels the camera pulls back, so you see both of them
    walkCamBack += ((dog && dog.on && !dog.leave ? 3.2 : 0) - walkCamBack) * (1 - Math.exp(-dt * 2.5));
    const dist = [2.6, 3.6, 5.4][settings.cam] * tall + walkCamBack, hgt = [1.85, 2.3, 3.3][settings.cam] * tall + walkCamBack * 0.3;
    trackAt(player.t - dist, swD(player.t - dist, player.d - 0.35), Q); wantPos.set(Q.x, Q.y + SW_Y + hgt, Q.z);
    trackAt(player.t + 7, swD(player.t + 7, player.d - 0.2), Q); wantLook.set(Q.x, Q.y + SW_Y + 1.15, Q.z);
    if (!camInit || camPos.distanceTo(wantPos) > 30) { camPos.copy(wantPos); camLook.copy(wantLook); camInit = true; }
    camPos.lerp(wantPos, 1 - Math.exp(-dt * 8)); camLook.lerp(wantLook, 1 - Math.exp(-dt * 10));
    camera.position.copy(camPos);
    peekStep(dt); trackAt(player.t, swD(player.t, player.d - 0.3), Q); const lookAt = peekApply(Q.x, Q.y + SW_Y + 1.1, Q.z);
    if (game.shake > 0) { game.shake -= dt; if (settings.shake) { camera.position.x += (Math.random() - 0.5) * game.shake; camera.position.y += (Math.random() - 0.5) * game.shake; } }
    camera.lookAt(lookAt);
    camera.fov = 60 * (camera.aspect < 0.8 ? 0.85 : 1); camera.updateProjectionMatrix();
  } else if (game.mode === 'drive' || game.mode === 'done') {
    const dist = [6.5, 9, 13][settings.cam], hgt = [2.4, 3.4, 5.2][settings.cam];
    trackAt(player.t - dist, player.d * 0.85 + laneD(0) * 0.15, Q);
    wantPos.set(Q.x, Q.y + hgt, Q.z);
    trackAt(player.t + 14, player.d, Q); wantLook.set(Q.x, Q.y + 1.2, Q.z);
    if (!camInit || camPos.distanceTo(wantPos) > 60) { camPos.copy(wantPos); camLook.copy(wantLook); camInit = true; }
    const kPos = 1 - Math.exp(-dt * 10), kLook = 1 - Math.exp(-dt * 12);
    camPos.lerp(wantPos, kPos); camLook.lerp(wantLook, kLook);
    camera.position.copy(camPos);
    peekStep(dt); trackAt(player.t, player.d, Q); const lookAt = peekApply(Q.x, Q.y + 1.0, Q.z);
    if (game.shake > 0) { game.shake -= dt; if (settings.shake) { camera.position.x += (Math.random() - 0.5) * game.shake; camera.position.y += (Math.random() - 0.5) * game.shake; } }
    camera.lookAt(lookAt);
    camRoll += (calmMotion ? 0 : clamp(player.lat * HAND * 0.006, -0.03, 0.03) - camRoll) * (1 - Math.exp(-dt * 6));
    camera.rotateZ(camRoll);
    nitroFov += (((!calmMotion && game.boost > 0) ? 9 : 0) - nitroFov) * (1 - Math.exp(-dt * (game.boost > 0 ? 7 : 2.5)));
    camera.fov = (62 + (calmMotion ? 0 : Math.min(14, player.v * 0.18)) + nitroFov) * (camera.aspect < 0.8 ? 0.8 : 1);
    if (innerHeight > innerWidth * 1.2 && isTouch()) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.11, innerWidth, innerHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  } else {
    peekStep(dt);
    if (!orbitDrag) {
      orbit += (0.14 + orbitVel) * dt;
      orbitVel *= Math.exp(-dt * 5);
    }
    const inGarage = !garageEl.hidden;
    const r = inGarage ? 8.2 : 11, h = inGarage ? 2.35 : 3.2;
    camera.position.set(P.x + Math.sin(orbit) * r, P.y + h, P.z + Math.cos(orbit) * r);
    camera.lookAt(P.x, P.y + (inGarage ? 0.72 : 0.9), P.z);
    camera.fov = inGarage ? 44 : 50;
    // frame hero car cleanly above the bottom garage drawer so the sheet never clips the car's nose
    if (inGarage && innerWidth >= 600) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.16, innerWidth, innerHeight);
    else if (innerHeight > innerWidth * 1.2 && isTouch()) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.11, innerWidth, innerHeight);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix(); camInit = false;
  }
  if (window.__cam) { camera.position.fromArray(window.__cam[0]); camera.lookAt(new THREE.Vector3().fromArray(window.__cam[1])); camera.fov = 55; camera.updateProjectionMatrix(); }
  // scenery cells: hide what the fog hides, and swap far buildings for plain boxes; after the camera moves, so a jump never shows a plain frame
  const fogFar = scene.fog.far * (GPU.soft ? 1 : 1.3), cp = camera.position; // fog works on depth, so leave room at the screen edges
  for (const im of CHUNKS) {
    const b = im.boundingSphere, r = fogFar + b.radius, d2 = b.center.distanceToSquared(cp), u = im.userData;
    let vis = d2 < r * r;
    if (vis && (u.near || u.far)) { const near = Math.sqrt(d2) - b.radius < (u.near || u.far); vis = u.near ? near : !near; }
    im.visible = vis;
  }
  scene.userData.sky.position.copy(camera.position);
  // flag wave
  if (!game.paused && flagMesh && flagMesh.getWorldPosition(tmpV).distanceToSquared(camera.position) < 2500 * 2500) {
    const pa = flagMesh.geometry.attributes.position; const base = flagMesh.userData.base; const tt = performance.now() / 1000;
    for (let i = 0; i < pa.count; i++) { const x = base[i * 3]; pa.setZ(i, Math.sin(x * 0.12 - tt * 2.4) * x * 0.06 + Math.sin(base[i * 3 + 1] * 0.2 + tt) * 0.4); }
    pa.needsUpdate = true;
  }
  if (!game.paused && wheel) wheel.rotation.z += dt * 0.02;
  if (game.mode === 'drive') { drawHud(); if (settings.mini && (++miniTick & 1) === 0) drawMini(P.x, P.z); }
  const spd = game.mode === 'drive' ? clamp(Math.max((player.v * 3.6 - 90) / 90, game.boost > 0 ? 0.8 : 0), 0, 1).toFixed(2) : '0.00';
  if (spd !== lastSpd) { lastSpd = spd; fxEl.style.setProperty('--spd', spd); setClass(fxEl, 'fast', spd !== '0.00'); }
  if (!game.paused) updateFxCanvas(dt);
  if (!glLost) drawFrame();
}

function placeMenuCar() {
  DIR = settings.dir;
  const tr = tripList()[Math.min(settings.trip, tripList().length - 1)];
  player.t = tOfS(tr.from.s) + 30; player.d = laneD(Math.min(1, LANES - 1)); player.v = 0; player.lat = 0;
  trafficLevel = settings.traffic; resetTraffic();
}

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(pixelRatio()); renderer.setSize(w, h, false); camera.aspect = w / h; wxW = w; wxH = h;
  // sparks and text: no sharper than the 3D view under them
  if (fxCanvas) { const dpr = Math.max(1, renderer.getPixelRatio()); fxCanvas.width = w * dpr; fxCanvas.height = h * dpr; fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  // upright phone: lift the picture so the car sits above the stick
  if (h > w * 1.2 && isTouch()) camera.setViewOffset(w, h, 0, h * 0.11, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

let last = performance.now();
const STEP = 1 / 120; let stepAcc = 0; let pauseTick = 0;
function watchSpeed(ms) {
  const q = autoQ.ms;
  // a gap over 2.5 s is a tab switch or a pause, not slow drawing
  if (!settings.autoQ || game.mode !== 'drive' || game.paused || document.hidden || ms > 2500) { q.length = 0; return; }
  q.push(ms); let t = 0, best = 1e9; for (const m of q) { t += m; if (m < best) best = m; }
  if (t < 3000) return;
  // catch both choppy frames (above 1.3x best) AND steadily slow GPUs (avg > 38 ms, ~26 fps)
  const avg = t / q.length, lim = Math.max(22, best * 1.3); let slow = 0; for (const m of q) if (m > lim) slow++;
  if ((slow / q.length > 0.25 || avg > 38) && autoQ.step < AUTO_SCALE.length - 1) {
    autoQ.step++;
    // on low quality, shadows are already off, so skip the shadow-drop-only step (same scale)
    if (settings.quality !== 'high' && autoQ.step === AUTO_SHADOW && autoQ.step < AUTO_SCALE.length - 1) autoQ.step++;
    applyQuality();
    if (!autoQ.told) { autoQ.told = true; toast(T.autoLow); }
  }
  q.length = 0;
}
function loop(now) {
  watchSpeed(now - last);
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  // split the frame into equal steps of at most STEP, so 60, 90, 120 and 144 Hz screens all move evenly
  if (game.hitstop > 0) {
    game.hitstop = Math.max(0, game.hitstop - dt);
  } else {
    stepAcc += dt;
    if (stepAcc > 1e-5) { const n = Math.max(1, Math.ceil(stepAcc / STEP - 1e-3)), h = stepAcc / n; for (let i = 0; i < n; i++) step(h); stepAcc = 0; }
  }
  soundFrame();
  if (game.mode === 'menu' && !game.paused) { updateTrafficIdle(dt); }
  // behind the pause screen the picture is still, so save the battery
  if (game.paused && camInit && (pauseTick = (pauseTick + 1) % 15)) { requestAnimationFrame(loop); return; }
  render(dt);
  requestAnimationFrame(loop);
}
function updateTrafficIdle(dt) {
  // traffic keeps flowing behind the menu
  for (const c of SAME) { c.t += c.v * dt; if (c.t - player.t > 1200) { c.t = player.t - mr(200, 300); c.passed = true; if (Math.abs(c.d - player.d) < 2.6) { c.lane = c.tl = (c.lane + 1) % LANES; if (Math.abs(laneD(c.lane) - player.d) < 2.6) c.lane = c.tl = (c.lane + 1) % LANES; c.d = laneD(c.lane); } } }
  for (const c of ONC) { c.t -= c.vt * dt; if (c.t - player.t < -250) c.t = player.t + mr(900, 1300); }
}

// ---------- menu UI ----------
function renderTrips() {
  DIR = settings.dir;
  const trips = tripList();
  const i = Math.min(settings.trip, trips.length - 1), tr = trips[i];
  const title = tr.free ? T.freeDrive : tr.lap ? T.fullLap : `${tr.from.name} <i>${T.to}</i> ${tr.to.name}`;
  const sub = tr.free ? T.freeSub : (tr.len / 1000).toFixed(1) + ' ' + T.km;
  const best = store.get('best:' + settings.dir + ':' + i, 0);
  const stars = tr.free ? 0 : store.get('stars:' + settings.dir + ':' + i, 0);
  const starStr = stars > 0 ? ' · ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  // one trip at a time with arrows either side, so the menu stays short
  const arrow = (cls, label) => `<button class="tArrow ${cls}" type="button" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const el = $('#trips');
  el.innerHTML = arrow('prev', T.prevTrip) + `<div class="trip sel" aria-live="polite"><span class="tt">${title}</span><span class="ts">${sub}${best ? ' · ' + T.best + ' ' + fmt(best) : ''}${starStr}</span><span class="tn" dir="ltr">${i + 1} / ${trips.length}</span></div>` + arrow('next', T.nextTrip);
  const go = (d) => { settings.trip = (i + d + trips.length) % trips.length; saveSettings(); renderTrips(); placeMenuCar(); };
  el.querySelector('.prev').onclick = () => go(-1);
  el.querySelector('.next').onclick = () => go(1);
}
function segmented(sel, key, after) {
  const el = $(sel);
  el.querySelectorAll('button').forEach((b) => {
    const on = String(settings[key]) === b.dataset.v;
    b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on);
    b.onclick = () => { const v = b.dataset.v; settings[key] = isNaN(+v) ? v : +v; saveSettings(); segmented(sel, key, after); if (after) after(); };
  });
}
function syncSettingsUI() {
  segmented('#segDir', 'dir', () => { settings.trip = Math.min(settings.trip, tripList().length - 1); renderTrips(); placeMenuCar(); });
  segmented('#segTraffic', 'traffic', placeMenuCar);
  segmented('#segCam', 'cam');
  segmented('#segTime', 'time', applyTime);
  segmented('#segWx', 'weather', applyTime);
  segmented('#segHorn', 'hornSide', applyControls);
  segmented('#segHornSize', 'hornSize', applyControls);
  segmented('#segQual', 'quality', () => { autoQ.step = 0; autoQ.ms.length = 0; applyQuality(); });
  segmented('#segFx', 'fx', applyControls);
  segmented('#segShake', 'shake');
  segmented('#segMini', 'mini', applyControls);
  segmented('#segLook', 'look', applyLook);
  segmented('#segSound', 'sound', () => { SND.apply(settings); if (!settings.sound && window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} });
  segmented('#segHornStyle', 'hornStyle', () => { SND.apply(settings); clearTimeout(syncSettingsUI.ht); SND.horn(true, C.horn, (CARS[settings.car] || CARS[0]).kind); syncSettingsUI.ht = setTimeout(() => SND.horn(false), 600); });
  segmented('#segMusic', 'music', () => { SND.apply(settings); if (game.mode === 'drive') radioStart(); });
  segmented('#segVib', 'vib', () => { SND.apply(settings); vibrate([20, 40, 20]); });
  segmented('#segAutoQ', 'autoQ', applyQuality);
  $('#buzzRow').hidden = !SND.canVibrate;
  for (const [id, key] of [['#rSteer', 'steerFeel'], ['#rBrake', 'brakeFeel'], ['#rEngine', 'volEngine'], ['#rFx', 'volFx'], ['#rHorn', 'volHorn'], ['#rMusic', 'volMusic']]) {
    const el = $(id); el.value = settings[key];
    el.oninput = () => { settings[key] = +el.value; saveSettings(); SND.apply(settings); };
    el.onchange = () => {
      audioInit();
      if (key === 'volFx') SND.cue('ok');
      else if (key === 'volHorn') SND.otherHorn(0, 4, C.horn, [[0, 0.25]]);
      else if (key === 'volEngine') SND.blip(140, 0.14, 0.08 * (settings.volEngine / 100), 'sawtooth');
      else if (key === 'volMusic') SND.blip(523, 0.14, 0.07 * (settings.volMusic / 100), 'triangle');
    };
  }
  document.querySelectorAll('#ctlModes .mode').forEach((b) => {
    b.classList.toggle('sel', b.dataset.v === settings.control); b.setAttribute('aria-pressed', b.dataset.v === settings.control);
    b.onclick = () => { settings.control = b.dataset.v; saveSettings(); if (settings.control === 'tilt') askTilt(); syncSettingsUI(); };
  });
  const noteKey = { stick: 'T_C_STICK_D', onehand: 'T_C_ONE_D', tilt: 'T_C_TILT_D', lanes: 'T_C_LANES_D', wheel: 'T_C_WHEEL_D' }[settings.control];
  $('#modeNote').innerHTML = S['page.' + noteKey] + (settings.control === 'tilt' && !tilt.ok && isTouch() ? '<br>' + (window.DeviceOrientationEvent ? S['page.T_TILTPERM'] : S['page.T_NOTILT']) : '');
  $('#langList').innerHTML = Object.entries(LANGS).map(([k, l]) => `<button type="button" lang="${k}" dir="${l.dir}" data-v="${k}" class="${k === LANG ? 'sel' : ''}">${l.name}</button>`).join('');
  $('#langList').querySelectorAll('button').forEach((b) => b.onclick = () => switchLang(b.dataset.v));
  applyControls();
}
// settings screen: opened from the menu or the pause screen, and goes back to where it came from
let setFrom = '#menu';
function openSettings(from) {
  setFrom = from; syncSettingsUI(); showScreen('#settings');
  // changing the language reloads the page, so it is not offered mid drive
  const mid = from === '#pause', lng = $('#settings [data-tab="lng"]'), tab = store.get('tab', 'ctl');
  if (lng) lng.hidden = mid;
  showTab(mid && tab === 'lng' ? 'ctl' : tab);
}
function showTab(k) {
  document.querySelectorAll('#settings .tabs button').forEach((b) => { b.classList.toggle('sel', b.dataset.tab === k); b.setAttribute('aria-selected', b.dataset.tab === k); });
  document.querySelectorAll('#settings .panel').forEach((p) => { p.hidden = p.dataset.panel !== k; });
  store.set('tab', k);
}
document.querySelectorAll('#settings .tabs button').forEach((b) => b.onclick = () => showTab(b.dataset.tab));
$('#setClose').onclick = () => { showScreen(setFrom); if (tour) placeTour(); };
// stat bars on a fixed scale so the two cities compare fairly
const bar = (v, lo, hi) => clamp(Math.round(1 + 4 * (v - lo) / (hi - lo)), 1, 5);
function carStats(c) {
  return [[T.stSpeed, bar(c.vmax, 140, 320)], [T.stAccel, bar(c.accel, 3.5, 9.5)], [T.stGrip, bar(c.grip, 0.8, 1.45)], [T.stTough, bar(1 / (c.tough || 1), 1 / 1.5, 1 / 0.42)]];
}
function renderGarage() {
  if (settings.car >= CARS.length) settings.car = 0;
  $('#carPick').innerHTML = CARS.map((c, i) => `<button type="button" class="pick${i === settings.car ? ' sel' : ''}" data-i="${i}" aria-pressed="${i === settings.car}">
    <b>${c.name}</b><span class="en">${c.sub}</span>
    <span class="bars">${carStats(c).map(([k, n]) => `<span class="st"><span>${k}</span><i style="--n:${n}"></i></span>`).join('')}</span></button>`).join('');
  $('#carPick').querySelectorAll('.pick').forEach((b) => b.onclick = () => { settings.car = +b.dataset.i; saveSettings(); renderGarage(); buildPlayer(); });
  const cur = CARS[settings.car];
  // phones hide the bars on the car cards, so the chosen car's bars sit under More options
  $('#carStats').innerHTML = `<b>${cur.name}</b><span></span>` + carStats(cur).map(([k, n]) => `<span class="st"><span>${k}</span><i style="--n:${n}"></i></span>`).join('');
  // a car with no real downside shows no red line
  $('#carPros').innerHTML = `<span class="pro">+ ${cur.pros}</span>` + (cur.cons ? `<span class="con">− ${cur.cons}</span>` : '');
  const fixed = CARS[settings.car].fixedColor;
  $('#colors').innerHTML = C.colors.map((c) => {
    const hex = '#' + c.toString(16).padStart(6, '0');
    const sel = c === settings.color;
    return `<button type="button" class="sw${sel ? ' sel' : ''}" style="--sw:${hex}" data-c="${c}" aria-label="${S['page.T_COLOR'] || 'Color'} ${hex}" aria-pressed="${sel}"${fixed ? ' disabled' : ''}></button>`;
  }).join('');
  $('#colors').querySelectorAll('.sw').forEach((b) => b.onclick = () => { settings.color = +b.dataset.c; saveSettings(); renderGarage(); buildPlayer(); });
  $('#colorNote').hidden = !fixed;
  $('#plate').value = settings.plate;
  if ($('#leds')) {
    $('#leds').innerHTML = LED_COLS.map((c, i) => {
      const hex = c ? '#' + c.toString(16).padStart(6, '0') : '';
      const sel = i === (settings.led || 0);
      return `<button type="button" class="sw${sel ? ' sel' : ''}" style="--sw:${hex || '#1c2430'}" data-i="${i}" aria-label="${(S['page.T_LED'] || 'LED')} ${hex || (S['page.T_NONE'] || 'Off')}" aria-pressed="${sel}"></button>`;
    }).join('');
    $('#leds').querySelectorAll('.sw').forEach((b) => b.onclick = () => { settings.led = +b.dataset.i; saveSettings(); renderGarage(); buildPlayer(); });
  }
  if ($('#stickers') && C.stickers) {
    $('#stickers').innerHTML = C.stickers.map((st, i) => {
      const sel = i === (settings.sticker || 0);
      return `<button type="button" class="chip-btn${sel ? ' sel' : ''}" data-i="${i}" aria-pressed="${sel}">${st || S['page.T_NONE'] || 'None'}</button>`;
    }).join('');
    $('#stickers').querySelectorAll('button').forEach((b) => b.onclick = () => { settings.sticker = +b.dataset.i; saveSettings(); renderGarage(); buildPlayer(); });
  }
  if ($('#charms')) {
    const charmLabels = [S['page.T_NONE'] || 'None', S['page.T_CHARM_1'] || 'سبحة', S['page.T_CHARM_2'] || 'خمسة', S['page.T_CHARM_3'] || 'ميدالية'];
    $('#charms').innerHTML = charmLabels.map((lbl, i) => {
      const sel = i === (settings.charm || 0);
      return `<button type="button" class="chip-btn${sel ? ' sel' : ''}" data-i="${i}" aria-pressed="${sel}">${lbl}</button>`;
    }).join('');
    $('#charms').querySelectorAll('button').forEach((b) => b.onclick = () => { settings.charm = +b.dataset.i; saveSettings(); renderGarage(); buildPlayer(); });
  }
}
function renderBooklet() {
  const grid = $('#albumGrid') || $('#bookletGrid'), prog = $('#bookletProg');
  if (!grid) return;
  const unlockedCount = LMS.filter((lm) => album[lm.idx]).length;
  if (prog) prog.textContent = `${unlockedCount} / ${LMS.length}`;
  grid.innerHTML = LMS.map((lm) => {
    const ok = !!album[lm.idx];
    // under each name, the name on the road signs: the local one, or English when the menus already use it
    const subEn = LANG === SIGN_CODE || SIGN_CODE === 'en', sub = subEn ? lm.en : lm.ar;
    const showSub = sub && sub !== lm.name;
    const subHtml = showSub ? `<span lang="${subEn ? 'en' : SIGN_CODE}" dir="${subEn ? 'ltr' : SIGN_DIR}">${sub}</span>` : '';
    return `<div class="pcard${ok ? ' unlocked' : ' locked'}">
      <div class="pic"><img class="art" src="${POSTCARD.url(C.id, lm.idx, !ok)}" alt="">${ok ? '' : '<i aria-hidden="true">🔒</i>'}</div>
      <b>${lm.name}</b>
      ${subHtml}
    </div>`;
  }).join('');
}
$('#plate').addEventListener('input', (e) => { settings.plate = e.target.value.slice(0, 12); saveSettings(); drawPlate(); });
$('#btnStart').onclick = () => { if (settings.control === 'tilt') askTilt(); startTrip(); };
$('#btnWalk').onclick = () => { if (settings.control === 'tilt') askTilt(); startTrip({ free: true, walk: true }); };
$('#btnMore').onclick = () => { const box = $('#moreBox'), open = box.hidden; box.hidden = !open; $('#btnMore').setAttribute('aria-expanded', open); if (open) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
$('#btnGarage').onclick = () => { $('#garage').hidden = !$('#garage').hidden; };
if ($('#btnBooklet')) $('#btnBooklet').onclick = () => { $('#garage').hidden = true; renderBooklet(); showScreen('#booklet'); };
if ($('#bookClose')) $('#bookClose').onclick = () => showScreen('#menu');
if ($('#bookletClose')) $('#bookletClose').onclick = () => showScreen('#menu');
$('#btnSettings').onclick = () => { $('#garage').hidden = true; openSettings('#menu'); };
$('#btnPauseSet').onclick = () => openSettings('#pause');
$('#btnPause').onclick = togglePause;
$('#btnResume').onclick = togglePause;
$('#btnQuit').onclick = toMenu;
$('#btnAgain').onclick = () => { if (settings.control === 'tilt') askTilt(); startTrip(game.lastOpts || {}); };
$('#btnMenu').onclick = toMenu;

// ---------- Kids Mode: the car drives itself, two arrows change lanes, stars to catch, bumps only go boing ----------
const KIDS_V = 46 / 3.6, KIDS_LEN = 1500;
// how fast the car slides sideways: a bit quicker with the wheel, so it keeps up with the turn
const KIDS_SIDE = () => settings.kidsSteer === 'arrows' ? 3.2 : 4.8;
const kids = { step: 0, items: [], stars: 0, oopsT: 0, hintT: 0, emoji: '🚕' };
// the three cars on offer: the taxi, the bus, and the most fun of the rest
function kidsCars() {
  const pickRole = (r) => CARS.findIndex((c) => c.role === r);
  const out = [pickRole('taxi'), pickRole('bus')].filter((i) => i >= 0);
  const rest = CARS.map((c, i) => i).filter((i) => !out.includes(i));
  const fun = ['f1', 'sports', 'bmw', 'suv', 'pickup'];
  rest.sort((a, b) => ((fun.indexOf(CARS[a].kind) + 9) % 9) - ((fun.indexOf(CARS[b].kind) + 9) % 9));
  return out.concat(rest).slice(0, 3);
}
function kidsCarLook(i) {
  const c = CARS[i] || CARS[0], k = c.kind;
  if (k === 'rickshaw') return ['🛺', T.kidsRickshaw || T.kidsSmall];
  if (c.role === 'taxi') return ['🚕', T.kidsTaxi];
  if (c.role === 'bus') return ['🚌', T.kidsBus];
  if (k === 'f1') return ['🏎️', T.kidsF1];
  if (k === 'sports' || k === 'bmw') return ['🚗', T.kidsFast];
  if (k === 'suv') return ['🚙', T.kidsBig];
  if (k === 'pickup') return ['🛻', T.kidsPickup];
  return ['🚗', T.kidsSmall];
}
function kidsPlaces() {
  const out = (C.kids || []).map((b) => LMS.find((lm) => lm.build === b)).filter(Boolean);
  for (const lm of LMS) if (out.length < 3 && !out.includes(lm)) out.push(lm);
  return out;
}
// preload speech voices so Chrome/Safari have them ready before the first Kids prompt
let ttsVoices = [], ttsTimer = 0;
try {
  const ss = window.speechSynthesis;
  if (ss) {
    const loadV = () => { ttsVoices = ss.getVoices() || []; };
    loadV(); ss.addEventListener('voiceschanged', loadV);
  }
} catch (e) { /* no voice */ }
// a friendly voice reads the question out loud, when the phone has a voice for this language
function say(text) {
  try {
    const ss = window.speechSynthesis; if (!ss || !text || !settings.sound) return;
    const list = ttsVoices.length ? ttsVoices : (ss.getVoices() || []);
    const v = list.find((x) => (x.lang || '').toLowerCase().startsWith(LANG));
    if (!v && LANG !== 'en') return;
    clearTimeout(ttsTimer);
    ss.cancel();
    // 40ms post-cancel delay avoids the Chrome/WebKit bug where immediate speak() after cancel() is dropped
    ttsTimer = setTimeout(() => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        if (v) u.voice = v; u.lang = v ? v.lang : LANG === 'en' ? 'en-US' : LANG; u.rate = 0.92; u.pitch = 1.15;
        ss.speak(u);
      } catch (e2) { /* ignore */ }
    }, 40);
  } catch (e) { /* no voice */ }
}
function kidsHome(stepN) {
  kids.step = stepN || 0;
  document.body.classList.add('kids');
  const carStep = kids.step === 0;
  const q = carStep ? T.kidsCar : T.kidsPlace;
  $('#kQ').textContent = q; $('#kBack').hidden = carStep;
  $('#kDot0').className = carStep ? 'on' : ''; $('#kDot1').className = carStep ? '' : 'on';
  if (!kidsCars().includes(settings.kidsCar)) settings.kidsCar = kidsCars()[0];
  const places = kidsPlaces();
  if (!places.some((lm) => lm.idx === settings.kidsPlace)) settings.kidsPlace = places[0].idx;
  const done = store.get('kids:done', {});
  const card = (sel, pic, name, extra, v) => `<button type="button" class="kCard${sel ? ' sel' : ''}" data-v="${v}" aria-pressed="${sel}">${pic}<span class="kTxt"><b>${name}</b>${extra}</span></button>`;
  $('#kCards').innerHTML = carStep
    ? kidsCars().map((i) => { const [e, n] = kidsCarLook(i); return card(i === settings.kidsCar, `<span class="kPic" aria-hidden="true">${e}</span>`, n, '', i); }).join('')
    : places.map((lm) => { const n = Math.min(3, done[lm.idx] || 0); return card(lm.idx === settings.kidsPlace, `<img class="kPic" alt="" src="${POSTCARD.url(C.id, lm.idx)}">`, lm.name, `<span class="kSt" aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`, lm.idx); }).join('');
  $('#kCards').querySelectorAll('.kCard').forEach((b) => b.onclick = () => {
    audioInit(); SND.cue('click');
    if (carStep) { settings.kidsCar = +b.dataset.v; say(kidsCarLook(settings.kidsCar)[1]); } else { settings.kidsPlace = +b.dataset.v; say(LMS[settings.kidsPlace].name); }
    saveSettings();
    $('#kCards').querySelectorAll('.kCard').forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); });
  });
  showScreen('#kids');
  // grown-ups see how to leave for a few seconds each time
  if (carStep) { const h = $('#kLockHint'); h.hidden = false; clearTimeout(kidsHome.t); kidsHome.t = setTimeout(() => { h.hidden = true; }, 5000); }
  say(q);
}
function kidsSwitch(on) {
  settings.kids = on ? 1 : 0; saveSettings();
  document.body.classList.toggle('kids', !!on);
  if (on) kidsHome(0); else { if (window.speechSynthesis) speechSynthesis.cancel(); showScreen('#menu'); }
}
function kidsStart() {
  startTrip({ kids: true, place: settings.kidsPlace, traffic: 0 });
}
// one tap moves exactly one lane
function kidsLane(k) {
  if (!game.kids || game.mode !== 'drive' || game.paused || game.count > 0) return;
  const lt = clamp(Math.round(player.laneT) + k * HAND, 0, LANES - 1);
  if (lt === player.laneT) { vibrate(25); return; }
  player.laneT = lt; vibrate(10); SND.cue('click');
  kidsHintOff();
}
function kidsHintOff() { kids.hintT = 0; for (const el of document.querySelectorAll('#kidsUI .hint')) el.classList.remove('hint'); }
// arrows, a steering wheel or the grown-up stick: the switch sits on the picker, top right,
// and the round button by pause swaps to the next one while driving
const KSTEER = ['arrows', 'wheel', 'stick'];
const kidsWheelOn = () => settings.kidsSteer === 'wheel';
function kidsSteerShow() {
  if (!KSTEER.includes(settings.kidsSteer)) settings.kidsSteer = 'arrows';
  const ui = $('#kidsUI'); ui.classList.toggle('wheel', kidsWheelOn()); ui.classList.toggle('stick', settings.kidsSteer === 'stick');
  document.querySelectorAll('#kSteer [data-steer]').forEach((b) => { const on = b.dataset.steer === settings.kidsSteer; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const next = $(`#kSteer [data-steer="${KSTEER[(KSTEER.indexOf(settings.kidsSteer) + 1) % 3]}"] svg`);
  $('#kSwap').innerHTML = next ? next.outerHTML : '';
}
function kidsSteerSet(v) {
  audioInit(); kWheelUp(); kStickUp();
  settings.kidsSteer = v; saveSettings(); kidsSteerShow(); SND.cue('click');
  say({ arrows: T.kidsArrows, wheel: T.kidsWheel, stick: T.kidsStick }[v]);
}
document.querySelectorAll('#kSteer [data-steer]').forEach((b) => b.onclick = () => kidsSteerSet(b.dataset.steer));
$('#kSwap').onclick = () => kidsSteerSet(KSTEER[(KSTEER.indexOf(settings.kidsSteer) + 1) % 3]);
// the wheel turns as the finger slides sideways, and springs back when let go
const kWheel = { on: false, id: null, x0: 0, a: 0 }, kWheelEl = $('#kWheel');
kWheelEl.addEventListener('pointerdown', (e) => {
  e.preventDefault(); audioInit();
  try { kWheelEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  kWheel.on = true; kWheel.id = e.pointerId; kWheel.x0 = e.clientX - kWheel.a * kWheelEl.clientWidth * 0.5; kidsHintOff();
});
kWheelEl.addEventListener('pointermove', (e) => { if (kWheel.on && e.pointerId === kWheel.id) kWheel.a = clamp((e.clientX - kWheel.x0) / (kWheelEl.clientWidth * 0.5), -1, 1); });
const kWheelUp = (e) => { if (!kWheel.on || (e && e.pointerId != null && e.pointerId !== kWheel.id)) return; kWheel.on = false; kWheel.id = null; if (game.kids) player.laneT = clamp(Math.round(player.laneT), 0, LANES - 1); };
kWheelEl.addEventListener('pointerup', kWheelUp); kWheelEl.addEventListener('pointercancel', kWheelUp);
// the stick: sideways slides across the lanes like the wheel, pulled down it brakes, pushed up it smiles faster
const kStick = { on: false, id: null, x: 0, y: 0, ox: 0, oy: 0 }, kStickEl = $('#kStick'), kKnob = kStickEl.querySelector('.knob');
function kStickMove(px, py) {
  const r = kStickEl.offsetWidth * 0.42 || 60;
  let dx = px - kStick.ox, dy = py - kStick.oy; const m = Math.hypot(dx, dy);
  if (m > r) { dx *= r / m; dy *= r / m; }
  kStick.x = dx / r; kStick.y = dy / r;
  kKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  kStickEl.classList.toggle('gas', kStick.y < -0.4); kStickEl.classList.toggle('brake', kStick.y > 0.4);
  kStickEl.classList.toggle('left', kStick.x < -0.3); kStickEl.classList.toggle('right', kStick.x > 0.3);
}
kStickEl.addEventListener('pointerdown', (e) => {
  e.preventDefault(); audioInit();
  try { kStickEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  kidsHintOff();
  const b = kStickEl.getBoundingClientRect(); kStick.ox = b.left + b.width / 2; kStick.oy = b.top + b.height / 2;
  kStick.on = true; kStick.id = e.pointerId; kStickEl.classList.add('held'); kStickMove(e.clientX, e.clientY);
});
kStickEl.addEventListener('pointermove', (e) => { if (kStick.on && e.pointerId === kStick.id) kStickMove(e.clientX, e.clientY); });
function kStickUp(e) {
  if (!kStick.on || (e && e.pointerId != null && e.pointerId !== kStick.id)) return;
  kStick.on = false; kStick.id = null; kStick.x = kStick.y = 0; kKnob.style.transform = '';
  kStickEl.classList.remove('held', 'gas', 'brake', 'left', 'right');
  if (game.kids) player.laneT = clamp(Math.round(player.laneT), 0, LANES - 1);
}
kStickEl.addEventListener('pointerup', kStickUp); kStickEl.addEventListener('pointercancel', kStickUp);
addEventListener('blur', () => { kWheelUp(); kStickUp(); });
kidsSteerShow();
document.querySelectorAll('[data-kid]').forEach((el) => {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); audioInit(); el.classList.add('on'); kidsLane(+el.dataset.kid); });
  const off = () => el.classList.remove('on');
  el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
});
// stars and balloons float over the lanes
let kidsGeo = null;
function kidsMeshes() {
  if (kidsGeo) return kidsGeo;
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.25 : 0.6, a = Math.PI / 2 + i * Math.PI / 5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const star = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }); star.center();
  const ball = new THREE.SphereGeometry(0.45, 18, 14); ball.scale(1, 1.18, 1);
  const knot = new THREE.ConeGeometry(0.08, 0.12, 8); knot.rotateX(Math.PI); knot.translate(0, -0.56, 0);
  const str = new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4); str.translate(0, -1.05, 0);
  kidsGeo = {
    star, ball, knot, str,
    starMat: new THREE.MeshStandardMaterial({ color: 0xffcc22, emissive: 0xffa800, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2 }),
    strMat: new THREE.MeshBasicMaterial({ color: 0xf2f2f2 }),
    ballMats: [0xff3b4e, 0x2f8bff, 0xff6fd0, 0x2fcf6a, 0xffa31a].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.05, emissive: c, emissiveIntensity: 0.12 }))
  };
  return kidsGeo;
}
function kidsClear() { for (const it of kids.items) scene.remove(it.obj); kids.items.length = 0; }
function kidsSetup() {
  kidsClear(); const G = kidsMeshes();
  kids.stars = 0; kids.oopsT = 0; kids.hintT = 0;
  let lane = player.laneT;
  for (let t = 60; t < KIDS_LEN - 50; t += R(30, 46)) {
    // most stars sit one lane over, so catching them means using the arrows
    lane = clamp(lane + (Math.random() < 0.6 ? (Math.random() < 0.5 ? -1 : 1) : 0), 0, LANES - 1);
    const balloon = Math.random() < 0.25;
    let obj;
    if (balloon) { obj = new THREE.Group(); const m = mpick(G.ballMats); obj.add(new THREE.Mesh(G.ball, m), new THREE.Mesh(G.knot, m), new THREE.Mesh(G.str, G.strMat)); }
    else obj = new THREE.Mesh(G.star, G.starMat);
    obj.visible = false; scene.add(obj);
    kids.items.push({ t: player.t + t, lane, obj, balloon, got: false, ph: Math.random() * 6 });
  }
}
function kidsStep(dt) {
  if (kids.oopsT > 0 && (kids.oopsT -= dt) <= 0) $('#kOops').hidden = true;
  if (kids.hintT > 0 && (kids.hintT -= dt) <= 0) kidsHintOff();
  // held over, the wheel slides the car across the lanes; let go, it settles in the nearest one
  if (kWheel.on) { if (Math.abs(kWheel.a) > 0.12) player.laneT = clamp(player.laneT + kWheel.a * HAND * 1.3 * dt, 0, LANES - 1); }
  else kWheel.a *= Math.max(0, 1 - 8 * dt);
  if (kStick.on && Math.abs(kStick.x) > 0.2) player.laneT = clamp(player.laneT + kStick.x * HAND * 1.3 * dt, 0, LANES - 1);
  for (const it of kids.items) {
    if (it.got) continue;
    if (Math.abs(it.t - player.t) < 2.6 && Math.abs(laneD(it.lane) - player.d) < 1.8) {
      it.got = true; it.obj.visible = false;
      const pts = it.balloon ? 2 : 1; kids.stars += pts;
      trackAt(it.t, laneD(it.lane), Q);
      spawnSparks(Q.x, Q.y + 1.3, Q.z, it.balloon ? 20 : 14, it.balloon ? '#ff6fd0' : '#ffd23f');
      spawnFxText(Q.x, Q.y + 2.2, Q.z, it.balloon ? '+2 ★' : '+1 ★', it.balloon ? '#ff8ae0' : '#ffd23f');
      SND.cue('star'); vibrate(it.balloon ? [12, 20, 16] : 12);
      const sc = $('#kScore'); sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop');
    }
  }
}
function kidsRender() {
  const tm = performance.now() / 1000;
  for (const it of kids.items) {
    const rel = it.t - player.t, vis = !it.got && rel > -8 && rel < 320;
    it.obj.visible = vis; if (!vis) continue;
    trackAt(it.t, laneD(it.lane), Q);
    it.obj.position.set(Q.x, Q.y + (it.balloon ? 1.9 : 1.25) + Math.sin(tm * 2.2 + it.ph) * 0.15, Q.z);
    it.obj.rotation.set(0, it.balloon ? Math.sin(tm + it.ph) * 0.3 : tm * 2.4 + it.ph, it.balloon ? Math.sin(tm * 1.3 + it.ph) * 0.12 : 0);
  }
}
// a bump: no damage and no fine, the car slows, and the free lane lights up (mirrored properly for LHT cities)
function kidsOops() {
  SND.cue('boing'); vibrate(40); game.shake = 0.25;
  spawnFxText(P.x, P.y + 2.4, P.z, 'BOING!', '#ffd23f');
  const ln = Math.round(player.laneT), opts = [ln - 1, ln + 1].filter((l) => l >= 0 && l < LANES);
  const free = opts.find((l) => laneClear(player.t, l, player, 6, 30, player.len));
  const k = (free == null ? opts[0] : free) < ln ? -1 : 1;
  const screenDir = k * HAND;
  const btn = kidsWheelOn() ? kWheelEl : settings.kidsSteer === 'stick' ? kStickEl : $(screenDir < 0 ? '#kidsUI .kL' : '#kidsUI .kR');
  kidsHintOff(); btn.classList.add('hint'); kids.hintT = 4;
  $('#kOopsTxt').textContent = T.kidsOops; $('#kOopsArr').textContent = screenDir < 0 ? '⬅' : '➡';
  const box = $('#kOops'); box.hidden = false; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  if (kids.oopsT <= 0) say(T.kidsOops);
  kids.oopsT = 2.8;
}
function kidsHud() {
  setText($('#kStars'), kids.stars);
  setStyle(kWheelEl, '--a', (kWheel.a * 110).toFixed(1) + 'deg');
  const f = clamp((player.t - game.startT) / game.tripLen, 0, 1);
  setStyle($('#kDoneBar'), 'width', (f * 100).toFixed(1) + '%'); setStyle($('#kMe'), 'left', (f * 100).toFixed(1) + '%');
}
function kidsFinish() {
  const lm = game.dest;
  $('#kidsUI').hidden = true; $('#kOops').hidden = true; kidsClear();
  if (lm) {
    if (!album[lm.idx]) { album[lm.idx] = 1; saveAlbum(); }
    const done = store.get('kids:done', {}); done[lm.idx] = (done[lm.idx] || 0) + 1; store.set('kids:done', done);
    $('#kStkImg').src = POSTCARD.url(C.id, lm.idx); $('#kStkName').textContent = lm.name + ' · ' + T.kidsAlbum;
  }
  $('#kGot').textContent = T.kidsGot.replace('{n}', kids.stars) + ' ★';
  const conf = $('#kConf'), cols = ['#ff4d4d', '#ffcc1a', '#20b456', '#1f72e0', '#ff7ad9', '#7a4dff'];
  conf.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[i % 6]};animation-duration:${mr(2.4, 4.6).toFixed(2)}s;animation-delay:-${mr(0, 4).toFixed(2)}s"></i>`).join('');
  showScreen('#kidsDone');
  say(S['page.T_KYAY']);
}
$('#btnKids').onclick = () => { audioInit(); kidsSwitch(true); };
$('#kGo').onclick = () => { audioInit(); SND.cue('click'); if (kids.step === 0) kidsHome(1); else kidsStart(); };
$('#kBack').onclick = () => kidsHome(0);
$('#kSpk').onclick = () => say($('#kQ').textContent);
$('#kPause').onclick = togglePause;
$('#kHome').onclick = () => toMenu();
$('#kAgain').onclick = () => startTrip(game.lastOpts || { kids: true, place: settings.kidsPlace, traffic: 0 });
// grown-ups hold the lock for three seconds to leave (touch/mouse or keyboard Enter/Space)
(() => {
  const lock = $('#kLock'), hint = $('#kLockHint'); let tm = 0, ht = 0, held = false;
  const start = () => {
    if (held) return; held = true;
    clearTimeout(ht); hint.hidden = false; lock.classList.add('hold');
    clearTimeout(tm); tm = setTimeout(() => { stop(); kidsSwitch(false); }, 3000);
  };
  const stop = () => {
    held = false; clearTimeout(tm); lock.classList.remove('hold');
    clearTimeout(ht); ht = setTimeout(() => { hint.hidden = true; }, 1200);
  };
  lock.addEventListener('pointerdown', (e) => { e.preventDefault(); try { lock.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } start(); });
  lock.addEventListener('pointerup', stop); lock.addEventListener('pointercancel', stop);
  lock.addEventListener('keydown', (e) => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); start(); } });
  lock.addEventListener('keyup', (e) => { if (e.code === 'Enter' || e.code === 'Space') stop(); });
  lock.addEventListener('blur', stop);
  lock.addEventListener('click', (e) => e.preventDefault());
})();

// ---------- welcome + guided tour ----------
let tour = null;
const TT = C.tour;
function tourBody(st) {
  if (!isTouch()) return st.keys || st.body;
  // adapt touch tour copy to whichever control mode the player actually selected
  if (st.wait === 'gas' || st.wait === 'steer' || st.wait === 'brake') {
    const modeNote = { onehand: S['page.T_C_ONE_D'], tilt: S['page.T_C_TILT_D'], lanes: S['page.T_C_LANES_D'], wheel: S['page.T_C_WHEEL_D'] }[settings.control];
    if (modeNote) return modeNote;
  }
  return st.touch || st.body;
}
function startTour() {
  if (settings.control === 'tilt') askTilt();
  showScreen(null);
  startTrip({ free: true, traffic: 0, tour: true });
  tour = { i: -1, max: 0 };
  $('#guide').hidden = false;
  nextTourStep();
}
function nextTourStep() { showTourStep(tour.i + 1); }
// steps already seen can be opened again: the Back button, a tap on a dot, or a swipe on the card
function showTourStep(i) {
  if (!tour || i < 0) return;
  tour.i = i;
  if (tour.i >= TT.steps.length) { endTour(); return; }
  tour.max = Math.max(tour.max, i);
  const st = TT.steps[tour.i];
  tour.done = false; tour.v0 = player.v; tour.d0 = player.d; tour.t0 = performance.now();
  $('#guideStep').textContent = (tour.i + 1) + ' / ' + TT.steps.length;
  $('#guideTitle').textContent = st.title;
  $('#guideBody').innerHTML = tourBody(st);
  $('#guideDots').innerHTML = TT.steps.map((_, idx) => `<button type="button" data-i="${idx}" aria-label="${idx + 1} / ${TT.steps.length}" ${idx > tour.max ? 'disabled' : ''} class="${idx < tour.i ? 'past' : idx === tour.i ? 'now' : ''}${idx <= tour.max && idx !== tour.i ? ' seen' : ''}"></button>`).join('');
  $('#guideBack').hidden = tour.i === 0;
  $('#guideNext').hidden = !!st.wait && tour.i >= tour.max;
  $('#guideTry').hidden = !st.wait;
  $('#guideTry').textContent = TT.tryIt;
  $('#guideTry').classList.remove('ok');
  placeTour();
}
function tourTarget() {
  const st = TT.steps[tour.i]; if (!st) return null;
  let sel = isTouch() ? (st.targetTouch || st.target) : st.target;
  // map stick spotlight to the active touch control element for lanes / wheel / floating modes
  if (isTouch() && sel === '#stick') {
    if (settings.control === 'lanes') sel = st.wait === 'steer' ? '.lanesUI .grp:first-child' : '.lanesUI .grp:last-child';
    else if (settings.control === 'wheel') sel = st.wait === 'steer' ? '#wheel' : '.lanesUI .grp:last-child';
    else if (settings.control === 'onehand' || settings.control === 'tilt') sel = null;
  }
  if (!sel) return null;
  const el = document.querySelector(sel);
  return el && el.offsetParent !== null ? el : null;
}
function placeTour() {
  if (!tour) return;
  const hole = $('#guideHole'), card = $('#guideCard');
  const el = tourTarget();
  const vw = innerWidth, vh = innerHeight;
  if (el) {
    const r = el.getBoundingClientRect(); const pad = 8;
    Object.assign(hole.style, { left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
    hole.hidden = false;
    const cw = Math.min(360, vw - 32); card.style.width = cw + 'px';
    const ch = card.offsetHeight || 200;
    let left = clamp(r.left + r.width / 2 - cw / 2, 16, vw - cw - 16);
    let top = r.top + r.height / 2 < vh / 2 ? r.bottom + 18 : r.top - ch - 18;
    top = clamp(top, 16, vh - ch - 16);
    Object.assign(card.style, { left: left + 'px', top: top + 'px' });
  } else {
    hole.hidden = true;
    const cw = Math.min(380, vw - 32); card.style.width = cw + 'px';
    Object.assign(card.style, { left: (vw - cw) / 2 + 'px', top: Math.max(16, vh * 0.5 - (card.offsetHeight || 200) / 2) + 'px' });
  }
}
addEventListener('resize', () => placeTour());
function tourCheck(inp) {
  if (!tour || tour.done || game.paused) return;
  const st = TT.steps[tour.i]; if (!st || !st.wait) return;
  if (performance.now() - tour.t0 < 600) return;
  let ok = false;
  if (st.wait === 'gas') ok = tour.v0 * 3.6 > 40 ? (inp.gas && player.v > tour.v0 + 1.5) : player.v * 3.6 > 45;
  if (st.wait === 'steer') ok = Math.abs(player.d - tour.d0) > 2.6;
  if (st.wait === 'brake') ok = inp.brake && (player.v < tour.v0 - 3 || player.v < 1);
  if (st.wait === 'horn') ok = inp.horn;
  if (ok) {
    tour.done = true; $('#guideTry').textContent = TT.nice; $('#guideTry').classList.add('ok'); SND.cue('ok');
    const cur = tour, ci = tour.i; setTimeout(() => { if (tour === cur && tour.i === ci) nextTourStep(); }, 900);
  }
}
function endTour() {
  tour = null; $('#guide').hidden = true; store.set('toured', 1);
  game.paused = true; SND.radio.pause(true); resetInputs(); $('#touch').hidden = true; showScreen('#guideEnd');
}
function skipTour() {
  tour = null; $('#guide').hidden = true; store.set('toured', 1); game.tour = false; toMenu();
}
$('#guideNext').onclick = nextTourStep;
$('#guideBack').onclick = () => showTourStep(tour.i - 1);
$('#guideDots').onclick = (e) => { const d = e.target.closest('button.seen'); if (d) showTourStep(+d.dataset.i); };
{
  // swipe toward the start of the line to go forward through seen steps, the other way to go back (mirrored in Arabic)
  let sw = null;
  const card = $('#guideCard');
  card.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) sw = { x: e.clientX, y: e.clientY }; });
  // hold on to the finger once it really moves, so a swipe that ends off the card still counts and taps stay taps
  card.addEventListener('pointermove', (e) => { if (sw && !sw.cap && Math.abs(e.clientX - sw.x) > 12) { sw.cap = true; try { card.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ } } });
  card.addEventListener('pointerup', (e) => {
    if (!sw || !tour) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const back = (dx > 0) !== (document.documentElement.dir === 'rtl');
    if (back) showTourStep(tour.i - 1); else if (tour.i < tour.max) showTourStep(tour.i + 1);
  });
  card.addEventListener('pointercancel', () => { sw = null; });
}
$('#guideSkip').onclick = skipTour;
$('#btnTour').onclick = startTour;
$('#wTour').onclick = () => { store.set('welcomed', 1); startTour(); };
$('#wSkip').onclick = () => { store.set('welcomed', 1); showScreen('#menu'); };
$('#teDrive').onclick = () => {
  showScreen(null); game.paused = false; game.tour = false; $('#touch').hidden = !isTouch(); game.lastOpts = { free: true };
  Object.assign(game, { time: 0, dist: 0, startT: player.t, weaves: 0, combo: 0, comboT: 0, weavePts: 0, radar: 0, crashes: 0, fines: 0, tolls: 0, bumps: 0, bonus: 0, nextBonus: 5000, nextShop: 25000, nitro: 0, boost: 0, boostCap: 1, boostK: 1, extraPts: 0, nitroReq: false, evT: mr(25, 45), pax: player.paxCap > 0 ? Math.min(2, player.paxCap) : 0, fares: 0, fuel: 100, fuelWarned: false, warnTxt: '', photos: 0, blurs: 0, photoPts: 0, photoTotal: 0, comfort: 100, comfortCool: 0 });
  player.dmg = 0; radioStart();
};
$('#teMenu').onclick = () => { game.tour = false; toMenu(); };

// Escape and the phone's back button close the top thing on screen, or pause a drive.
// Returns false on the plain menu, so the app can step aside.
function goBack() {
  const open = (sel) => { const el = $(sel); return !!el && !el.hidden; };
  if (!radioMenu.hidden) radioMenuOpen(false);
  else if (document.querySelector('.langpop')) document.querySelectorAll('.langpop').forEach((p) => p.remove());
  else if (open('#settings')) $('#setClose').click();
  else if (open('#booklet')) showScreen('#menu');
  else if (open('#welcome')) $('#wSkip').click();
  else if (open('#kidsDone')) toMenu();
  else if (open('#kids')) { if (kids.step > 0) kidsHome(0); /* lock step 0 against accidental Back exit */ }
  else if (open('#guideEnd')) $('#teMenu').click();
  else if (open('#guide')) skipTour();
  else if (game.mode === 'drive') togglePause();
  else if (open('#result')) $('#btnMenu').click();
  else if (open('#garage')) $('#garage').hidden = true;
  else if (open('#moreBox')) $('#btnMore').click();
  else return false;
  return true;
}
// the app's back button goes one step further: from the plain menu to the list of cities
window.autostradBack = () => goBack() || (location.href = $('[data-home]').href, true);
window.autostradAudioActive = (on) => SND.setAppActive(!!on);
// the list of cities opens in the language this game is in
document.querySelectorAll('[data-home]').forEach((a) => { a.href = a.getAttribute('href').split('?')[0] + '?lang=' + LANG; });

// ---------- boot ----------
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load(`80px Lalezar`), document.fonts.load(`600 40px 'IBM Plex Sans Arabic'`), document.fonts.load(`700 40px 'IBM Plex Sans Arabic'`)]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fonts optional */ }
  const status = $('#loading');
  const stage = (msg) => new Promise((r) => { status.textContent = msg; setTimeout(r, 16); });
  await stage(T.loadRoad); buildRoad(); buildTerrain();
  await stage(T.loadCity); buildScenery(); buildMetro(); buildVerge(); buildSidewalk(); buildLandmarks(); buildSigns(); buildEvents();
  for (const ty of C.traffic) carGeo(ty.kind, ty.colors[0], ty.extra); // build every traffic shape now, not mid-drive
  prepMini(); buildPlayer(); placeMenuCar(); applyQuality(); applyTime();
  renderTrips(); renderGarage(); renderBooklet(); syncSettingsUI();
  resize(); status.hidden = true; $('#menuBody').hidden = false;
  // Windows' fallback driver means no graphics driver at all; the browser's acceleration switch won't help there
  if (GPU.soft) { $('#noGpu').textContent = /basic render/i.test(GPU.name) ? T.noDriver : T.noGpu; $('#noGpu').hidden = false; }
  // Settings shows only the version; a tap shows the build time and graphics chip for bug reports
  const ver = $('#settings .ver'), verShort = ver.textContent;
  ver.onclick = () => { ver.textContent = ver.textContent === verShort ? ver.dataset.full : verShort; };
  if (GPU.name && !APP) ver.dataset.full += ' · ' + GPU.name;
  // say whether this phone or browser could run WebGPU (Vulkan on Android, Metal on Apple), to plan a move to it
  if (navigator.gpu && !APP) navigator.gpu.requestAdapter().then((a) => { if (a) ver.dataset.full += ' · WebGPU'; }).catch(() => {});
  if (settings.kids) kidsHome(0);
  else if (!store.get('welcomed', 0)) showScreen('#welcome');
  requestAnimationFrame(loop);
  if (!APP) window.__game = { events, laneD, LANES, CARS, tOfS, sOfT, HW, D_MAX, BAY_W, bayW, dMaxAt, scene, renderer, trackAt, game, player, L, LMS, settings, album, startTrip, keys, step, SAME, startTour, nextTourStep, touch, evStart, ev, hud, kids };
}
boot();
})();
