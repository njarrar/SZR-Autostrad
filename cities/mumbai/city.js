window.CITY = {
  id: 'mumbai', order: 103, region: 'asia', seed: 79, hills: false, lanes: 3, limit: 80, tolerance: 10,
  // India drives on the left; road signs carry Marathi and Hindi in Devanagari over English
  drive: 'left', signs: 'hi',
  // speeding fines grow with how far over you are: [km/h over, rupees]; a crash is fined as dangerous driving
  fines: { radar: [[10, 1000], [20, 2000], [30, 4000]], crash: 2000 }, tripHop: 3,
  // fares count the same in every city; this turns them into rupees for the screen (an auto ride is about Rs 100)
  fareMul: 12,
  origin: [18.97, 72.82],
  weather: 'rain', // the monsoon
  horn: [466, 587],
  // the car radio: film songs with sitar, bhangra, and the harmonium of a qawwali
  radio: [
    { seed: 4111, bpm: 100, rhythm: 'keherwa', maqam: 'yaman', root: 146.83, lead: 'sitar', swing: 0.05, chord2: 4 },
    { seed: 4222, bpm: 118, rhythm: 'bhangra', maqam: 'kafi', root: 110, lead: 'synth', ghost: 0.15, chord2: 5 },
    { seed: 4333, bpm: 92, rhythm: 'qawwali', maqam: 'bhairav', root: 130.81, lead: 'harmonium', ghost: 0.1, chord2: 3 }
  ],
  defaultPlate: 'MH 01 AB 1234',
  route: [
    [18.9225, 72.8320, 'fort'], [18.9250, 72.8250, 'fort'], [18.9285, 72.8222, 'seaface'], [18.9400, 72.8232, 'seaface'],
    [18.9520, 72.8165, 'seaface'], [18.9640, 72.8105, 'tower'], [18.9790, 72.8110, 'mid'], [18.9950, 72.8160, 'tower'],
    [19.0130, 72.8175, 'seaface'], [19.0100, 72.8285, 'tower'], [18.9900, 72.8300, 'mid'], [18.9700, 72.8250, 'mid'],
    [18.9550, 72.8300, 'mid'], [18.9420, 72.8360, 'fort'], [18.9320, 72.8340, 'fort']
  ],
  // the Arabian Sea along Marine Drive, Haji Ali and Worli, to the west
  coast: [[18.9150, 72.8240], [18.9260, 72.8188], [18.9400, 72.8205], [18.9520, 72.8140], [18.9600, 72.8045], [18.9800, 72.8090], [19.0000, 72.8125], [19.0150, 72.8148], [19.0300, 72.8180]],
  verge: { width: 9, zones: ['seaface'] },
  fill: { count: 14000, pad: 1300, zone: 'mid', yaw: 0.25 },
  defaultZone: 'mid',
  zones: {
    // the Fort: Gothic and Indo-Saracenic stone buildings, rain trees and old balconies
    fort: { rows: 4, w: [16, 24], d: [14, 22], h: [14, 28], setback: 9, rowGap: 26, jitter: 4, spacing: [16, 24],
      colors: [0xcdb48a, 0xb89a70, 0xd8c4a0, 0xc0a07a, 0xe0d0b0], balcony: true, tree: 'olive', treeP: 0.55 },
    // Marine Drive and Worli sea face: Art Deco blocks in cream and pastel, palms along the sea
    seaface: { rows: 3, w: [16, 24], d: [14, 20], h: [16, 26], setback: 12, rowGap: 26, jitter: 4, spacing: [20, 28],
      colors: [0xf0e6d2, 0xe8d8c0, 0xf2dcc8, 0xd8e4dc, 0xece0b8], balcony: true, tree: 'palm', treeP: 0.8 },
    // older apartment blocks and chawls, stained by the rains, washing on the balconies, tanks on the roofs
    mid: { rows: 4, w: [12, 20], d: [12, 18], h: [12, 30], setback: 8, rowGap: 22, jitter: 5, spacing: [14, 22], skew: 0.1,
      colors: [0xe0d2b8, 0xd0c4b0, 0xc8d0c8, 0xe8c8b0, 0xb8b0a0, 0xd8d8c8, 0xc8b8a0], balcony: true, tanks: true, tree: ['olive', 'palm'], treeP: 0.4 },
    // Malabar Hill and Worli: tall towers in glass and white
    tower: { rows: 3, w: [18, 28], d: [16, 26], h: [30, 70], setback: 12, rowGap: 36, jitter: 8, spacing: [24, 40],
      colors: [0xe8e2d6, 0xd8d0c0, 0xf0ece4, 0xc8c8c0], tallP: 0.6, tw: [20, 30], th: [90, 200], crown: true, curtain: true,
      shapes: ['box', 'box', 'round', 'taper'], tallColors: [0xe8e4dc, 0x8fa9bf, 0xf2f0ea, 0x6d8ba3, 0xa9bccb], tree: ['palm', 'olive'], treeP: 0.5 }
  },
  radars: [0.1, 0.32, 0.55, 0.78],
  bumps: [0.22, 0.45, 0.68, 0.93],
  landmarks: [
    { lat: 18.9229, lon: 72.8331, build: 'gateway', clear: 80, view: 200 },
    { lat: 18.9400, lon: 72.8352, build: 'csmt', clear: 80, view: 200 },
    { lat: 18.9300, lon: 72.8322, build: 'rajabai', clear: 50, view: 180 },
    { lat: 18.9390, lon: 72.8241, build: 'wankhede', clear: 90, view: 200 },
    { lat: 18.9540, lon: 72.8150, build: 'chowpatty', clear: 25, view: 160 },
    { lat: 18.9675, lon: 72.8115, build: 'antilia', clear: 50, view: 220 },
    { lat: 18.9815, lon: 72.8075, build: 'hajiAli', clear: 60, view: 220, sea: true },
    { lat: 19.0200, lon: 72.8120, build: 'seaLink', clear: 60, view: 300, sea: true },
    { lat: 19.0021, lon: 72.8176, build: 'worliTowers', clear: 80, view: 260 }
  ],
  kids: ['gateway', 'hajiAli', 'chowpatty'],
  // the cars you see most on Mumbai roads
  cars: [
    { kind: 'suv', vmax: 180, accel: 4.6, grip: 0.86, tough: 0.55, fuel: 1.25, role: 'vip' },
    { kind: 'dtaxi', fixedColor: 0x161616, extra: { roof: 0xf2c400 }, vmax: 140, accel: 3.6, grip: 1.0, tough: 1.1, fuel: 0.8, role: 'taxi', paxCap: 4 },
    { kind: 'rickshaw', fixedColor: 0x161616, extra: { roof: 0xf2c400 }, vmax: 90, accel: 3.6, grip: 0.95, tough: 0.7, fuel: 0.5, role: 'taxi', paxCap: 3 },
    { kind: 'hatch', vmax: 165, accel: 4.2, grip: 1.12, tough: 1.15, fuel: 0.7, role: 'weave' },
    { kind: 'bus', fixedColor: 0xc8102e, extra: { stripe: 0xf2e6c8, deck: true }, vmax: 110, accel: 3.0, grip: 0.9, tough: 0.5, fuel: 1.2, role: 'bus', paxCap: 30 },
    { kind: 'f1', fixedColor: 0xff9933, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'हॉर्न ओके प्लीज़', 'आमची मुंबई', 'मेरा भारत महान', 'गणपति बाप्पा मोरया', 'जय महाराष्ट्र', 'माँ का आशीर्वाद'],
  walk: {
    bump: ['ए, देख के चल ना!', 'अंधा है क्या?', 'आराम से भाई!', 'क्या कर रहा है रे?', 'संभल के!'],
    kid: ['सॉरी अंकल!', 'माफ़ करो!', 'ही ही!'],
    vendor: ['वड़ा पाव! गरम गरम!', 'भेल पुरी! ताज़ा!', 'कटिंग चाय! चाय!', 'नारियल पानी!'],
    cart: { body: 0x1f4e9c, goods: 0xe0a030, shade: 0xff9933 }, bin: 0x4f5f6f
  },
  barks: {
    honk: ['ए भाई, साइड दे ना!', 'चल चल, जल्दी कर!', 'अरे हट ना बाबा!', 'रास्ता दे रे!', 'क्या सो रहा है क्या?'],
    cut: ['एकदम झक्कास!', 'क्या बात है भिडू!', 'अरे बाप रे!', 'बिंदास ड्राइवर!', 'और एक कट मार!'],
    pax: ['भैया, सीएसटी चलो', 'चौपाटी पे उतार देना', 'मीटर से चलोगे?', 'थैंक यू भाऊ!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0xc8102e, 0x1f4e9c, 0x2e6b4a, 0x8a6a44],
  traffic: [
    // black and yellow autos and kaali-peeli taxis by the hundred
    { kind: 'rickshaw', colors: [0x161616], extra: { roof: 0xf2c400 }, speed: [45, 65], wild: 0.6 },
    { kind: 'rickshaw', colors: [0x161616, 0x1f6b3a], extra: { roof: 0xf2c400 }, speed: [45, 65], wild: 0.5 },
    { kind: 'dtaxi', colors: [0x161616], extra: { roof: 0xf2c400 }, speed: [55, 80] },
    { kind: 'hatch', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0xc8102e, 0x1f4e9c, 0x5a5f66], speed: [60, 90] },
    { kind: 'sedan', colors: [0xf4f3ef, 0xb9bec4, 0x141414, 0x5a5f66, 0x6e1a22], speed: [65, 95] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0x6e1a22], speed: [65, 95], wild: 0.3 },
    { kind: 'van', colors: [0xf4f4f0, 0xf4f4f0, 0xd8dce0], speed: [55, 80] },
    // the red BEST buses, double deckers among them, and painted trucks: HORN OK PLEASE
    { kind: 'bus', colors: [0xc8102e], extra: { stripe: 0xf2e6c8, deck: true }, speed: [45, 65] },
    { kind: 'bus', colors: [0xc8102e, 0x1f6b3a], extra: { stripe: 0xf2e6c8 }, speed: [45, 70] },
    { kind: 'truck', colors: [0xf26b1d, 0x1f6b3a, 0xf2c400], extra: { cargo: 0xf2c400, art: [0xc8102e, 0x1fa2d9, 0xf2c400, 0x2e9d4a, 0xff9933] }, speed: [45, 70] }
  ],
  flag(g, w, h) {
    // saffron, white and green, the blue wheel with 24 spokes in the middle
    const b = h / 3; g.fillStyle = '#ff9933'; g.fillRect(0, 0, w, b); g.fillStyle = '#fff'; g.fillRect(0, b, w, b); g.fillStyle = '#138808'; g.fillRect(0, 2 * b, w, b);
    const cx = w / 2, cy = h / 2, r = b * 0.42; g.strokeStyle = '#000080'; g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.lineWidth = Math.max(1, r * 0.05); g.beginPath(); for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke();
  },
  drawPlate(g, w, h, text) {
    // an Indian plate: black letters on white, the blue IND strip on the left
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#1d4f9c'; g.fillRect(8, 8, 52, h - 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 20px sans-serif'; g.fillText('IND', 34, h - 22);
    g.fillStyle = '#111'; const t = String(text).toUpperCase();
    let z = 70; g.font = `bold ${z}px sans-serif`; while (z > 32 && g.measureText(t).width > w - 90) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2 + 26, h / 2 + z * 0.36);
  },
  look: {
    clouds: 0.6, cloudColor: '#e8ecf0', exposure: 1.02, night: 0, fog: '#c4ccd0', fogNear: 500, fogFar: 5500, skyTop: '#5f86b0', sunGlow: '#ffe6c0',
    skyLight: 0xd0dce6, groundLight: 0x7a7a5a, hemi: 1.15, sunColor: 0xfff0d8, sun: 1.8, sunDir: [-0.5, 0.65, 0.4],
    winLit: '#ffd58a', winGlass: '#3e4f60', windows: { floor: 3.2, bay: 2.8, size: 0.5 },
    pixelPalette: ['#1c1a17', '#1e1f24', '#36373d', '#2c2620', '#5a5652', '#7a6a4e', '#b89a70', '#cdb48a', '#d8c4a0', '#e8d8c0', '#f4f0e6', '#cfc6b4', '#9a907e', '#6b6560',
      '#5f86b0', '#7ea6d0', '#a8c3dc', '#c4ccd0', '#3e4f60', '#5f8fb0', '#8fa9bf', '#3f6b2f', '#5f8a3a', '#7aa04a', '#2d6a80', '#1f5068',
      '#2a2a30', '#45454e', '#6b6b72', '#9a9aa0', '#c4c4c2', '#e2e1dc', '#f2dcc8', '#d8e4dc',
      '#161616', '#f2c400', '#c8102e', '#ff9933', '#138808', '#000080', '#f2e6c8', '#e83e8c'],
    ground: ['#6f8a4a', '#86a05a', '#7d6a4e'], sand: '#d8c49a', sea: '#2d5f70', asphalt: '#4a4b50', median: '#7d8a5a', lineEdge: '#f2e7a0', lineLane: '#f2f2f2',
    paving: '#b8ad98', kerb: ['#f2f2ee', '#1c1c1c'], barrier: 0xcfc8b8, pole: 0xa8adb2, tanks: [0x2a2a2a, 0x2a4a8a],
    treeDark: 0x2f5a2a, treeLight: 0x4f7f32, signColor: '#0a5a3a', warnColor: '#b07a0a', radarColor: 0xdedede,
    miniRoad: '#e8f0dc', miniDot: '#6fd49a', miniDest: '#ff5a4a', miniMe: '#ffffff'
  },
  tour: [
    { wait: 'gas', target: '.speedo', targetTouch: '#stick' },
    { wait: 'steer', targetTouch: '#stick' },
    { wait: 'brake', targetTouch: '#stick' },
    { wait: 'horn', targetTouch: '.horn' },
    { target: '.speedo' },
    { target: '.trip-hud' },
    { target: '.stats' },
    { target: '#mini' },
    {},
    { target: '#btnPause' }
  ],
  card: { color: '#c8102e', dark: '#ff8a8a' },
  page: {
    tokens: {
      ground: '#cfd4c4', ink: '#1d2014', muted: '#5a614b', panel: 'rgba(246,244,236,0.94)', 'panel-solid': '#f8f6ee', chip: '#e6e4d6',
      line: '#d2d0c0', accent: '#b5122b', 'on-accent': '#ffffff', hud: 'rgba(18,20,22,0.84)', 'hud-ink': '#f7f6ee', 'accent-hud': '#ffb07a',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#ff9933 0 33%,#fff 33% 67%,#138808 67%)'
    }
  }
};
