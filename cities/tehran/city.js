window.CITY = {
  id: 'tehran', order: 105, region: 'mideast', seed: 89, hills: false, lanes: 3, limit: 80, tolerance: 10,
  // Iran drives on the right; road signs carry Persian over English
  signs: 'fa',
  // speeding fines grow with how far over you are: [km/h over, toman]; a crash is fined as dangerous driving
  fines: { radar: [[10, 100000], [20, 300000], [30, 600000], [40, 1000000]], crash: 500000 }, tripHop: 3,
  // fares count the same in every city; this turns them into toman for the screen (a taxi ride is about 100,000 toman)
  fareMul: 5000,
  origin: [35.715, 51.39],
  weather: 'rain', // the autumn rain that clears the smog
  horn: [392, 494],
  // the car radio: the santur of classical Persian music, Tehran pop on synth, and bandari from the Gulf coast
  radio: [
    { seed: 6111, bpm: 84, rhythm: 'shesh', maqam: 'shur', root: 146.83, lead: 'santur', swing: 0.08, chord2: 4 },
    { seed: 6222, bpm: 116, rhythm: 'shesh', maqam: 'nahawand', root: 110, lead: 'synth', ghost: 0.15, chord2: 5 },
    { seed: 6333, bpm: 124, rhythm: 'khaleeji', maqam: 'hijaz', root: 130.81, lead: 'synth', ghost: 0.2, chord2: 3 }
  ],
  defaultPlate: '۱۲ ب ۳۴۵ ۱۰',
  route: [
    [35.6997, 51.3390, 'mid'], [35.7010, 51.3700, 'mid'], [35.7010, 51.4000, 'mid'], [35.6900, 51.4140, 'old'],
    [35.6800, 51.4200, 'old'], [35.6780, 51.4260, 'old'], [35.6900, 51.4310, 'mid'], [35.7100, 51.4260, 'mid'],
    [35.7350, 51.4230, 'tower'], [35.7530, 51.4200, 'park'], [35.7500, 51.3950, 'tower'], [35.7440, 51.3800, 'park'],
    [35.7300, 51.3560, 'tower'], [35.7150, 51.3420, 'mid']
  ],
  defaultZone: 'mid',
  fill: { count: 14000, pad: 1300, zone: 'mid', yaw: 0.2 },
  zones: {
    // the old city by the bazaar: low brick houses, domes and the odd badgir, plane trees
    old: { rows: 4, w: [10, 16], d: [10, 16], h: [6, 14], setback: 6, rowGap: 18, jitter: 4, spacing: [10, 16], skew: 0.1,
      colors: [0xc8a478, 0xb8946a, 0xd8bc90, 0xa88a64, 0xd0b490], tree: 'olive', treeP: 0.3 },
    // the middle of the city: five floor blocks in stone and brick, balconies, plane trees along the streets
    mid: { rows: 4, w: [12, 20], d: [12, 18], h: [14, 28], setback: 8, rowGap: 22, jitter: 4, spacing: [12, 20],
      colors: [0xe8e0d0, 0xd8ccb4, 0xc8b8a0, 0xb8a080, 0xe0d4c0, 0xa8988a], balcony: true, tree: ['olive', 'cypress'], treeP: 0.55 },
    // north Tehran: taller towers in pale stone and glass climbing towards the mountains
    tower: { rows: 3, w: [16, 24], d: [14, 22], h: [24, 50], setback: 10, rowGap: 30, jitter: 6, spacing: [20, 32],
      colors: [0xe8e2d6, 0xd8d0c0, 0xf0ece4, 0xc8c0b0], tallP: 0.35, tw: [18, 26], th: [60, 110], crown: true, curtain: true,
      shapes: ['box', 'box', 'taper'], tallColors: [0xe8e4dc, 0x8fa9bf, 0xd8d0c0], tree: ['cypress', 'olive'], treeP: 0.5 },
    // the parks of the north: Ab-o-Atash and Taleghani, wide lawns and pines
    park: { rows: 2, w: [14, 22], d: [14, 20], h: [10, 20], setback: 20, rowGap: 40, jitter: 6, spacing: [34, 54],
      colors: [0xe8e0d0, 0xd8ccb4], tree: ['cypress', 'olive'], treeP: 0.95 }
  },
  radars: [0.08, 0.3, 0.52, 0.76],
  bumps: [0.2, 0.42, 0.64, 0.88],
  landmarks: [
    { lat: 35.6997, lon: 51.3380, build: 'azadi', clear: 110, view: 260 },
    { lat: 35.7429, lon: 51.3769, build: 'milad', clear: 70, view: 300 },
    { lat: 35.7536, lon: 51.4203, build: 'tabiat', clear: 40, view: 240 },
    { lat: 35.6796, lon: 51.4186, build: 'golestan', clear: 70, view: 180 },
    { lat: 35.6779, lon: 51.4244, build: 'bazaar', clear: 50, view: 160 },
    { lat: 35.6865, lon: 51.4150, build: 'bagheMelli', clear: 30, view: 140 },
    { lat: 35.6973, lon: 51.4057, build: 'cityTheatre', clear: 50, view: 160 },
    { lat: 35.7620, lon: 51.4050, build: 'alborz', clear: 20, view: 400 }
  ],
  kids: ['azadi', 'milad', 'tabiat'],
  // the cars you see most on Tehran roads
  cars: [
    { kind: 'suv', vmax: 185, accel: 4.8, grip: 0.86, tough: 0.55, fuel: 1.3, role: 'vip' },
    { kind: 'taxi', fixedColor: 0xf2c400, vmax: 170, accel: 4.3, grip: 1.05, tough: 1.0, fuel: 0.85, role: 'taxi', paxCap: 4 },
    { kind: 'sedan', vmax: 175, accel: 4.2, grip: 1.15, tough: 1.2, fuel: 0.8, role: 'weave' },
    { kind: 'hatch', vmax: 150, accel: 3.8, grip: 1.1, tough: 1.2, fuel: 0.7 },
    { kind: 'pickup', fixedColor: 0x2f6fb0, vmax: 140, accel: 3.6, grip: 0.84, tough: 0.42, fuel: 0.9, role: 'tough' },
    { kind: 'f1', fixedColor: 0x239f40, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'یا علی', 'به سلامتی', 'ایران', 'تهران', 'آهسته برانید', 'مسافر داریم'],
  walk: {
    bump: ['آقا حواست کجاست؟', 'جلوتو نگاه کن!', 'یواش داداش!', 'چیکار می‌کنی؟', 'مواظب باش!'],
    kid: ['ببخشید عمو!', 'معذرت!', 'هی هی!'],
    vendor: ['لبو! داغ داغ!', 'آش رشته! تازه!', 'چای! چای داغ!', 'بستنی سنتی!'],
    cart: { body: 0x2f6fb0, goods: 0xe0a030, shade: 0x239f40 }, bin: 0x4f5f6f
  },
  barks: {
    honk: ['داداش برو کنار!', 'بجنب دیگه!', 'آقا راه بده!', 'خوابی؟', 'برو دیگه!'],
    cut: ['دمت گرم!', 'ایول!', 'وای خدا!', 'عجب راننده‌ای!', 'یکی دیگه!'],
    pax: ['آقا میدون آزادی؟', 'ونک پیاده می‌شم', 'دربست؟', 'مرسی آقا!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0xc8102e, 0x1f4e9c, 0x2e6b4a, 0x8a6a44],
  traffic: [
    // yellow and green taxis, white Prides and Peugeots, blue Zamyad pickups, and the city buses
    { kind: 'taxi', colors: [0xf2c400], speed: [60, 90] },
    { kind: 'taxi', colors: [0x2a8a4a], speed: [60, 90] },
    { kind: 'hatch', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0x141414, 0x6e1a22], speed: [60, 90], wild: 0.3 },
    { kind: 'sedan', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0x141414, 0x5a5f66], speed: [65, 95] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6], speed: [70, 100], wild: 0.3 },
    { kind: 'pickup', colors: [0x2f6fb0, 0x2f6fb0, 0xf4f3ef], speed: [55, 80] },
    { kind: 'van', colors: [0xf4f4f0, 0xd8dce0], speed: [55, 80] },
    { kind: 'bus', colors: [0xf4f4f0, 0xe85a1a], extra: { stripe: 0x239f40 }, speed: [45, 65] },
    { kind: 'truck', colors: [0x2f6fb0, 0xf26b1d, 0xf4f3ef], extra: { cargo: 0xc8a478 }, speed: [45, 70] }
  ],
  flag(g, w, h) {
    // green, white and red, with the red emblem in the middle
    const b = h / 3; g.fillStyle = '#239f40'; g.fillRect(0, 0, w, b); g.fillStyle = '#fff'; g.fillRect(0, b, w, b); g.fillStyle = '#da0000'; g.fillRect(0, 2 * b, w, b);
    const cx = w / 2, cy = h / 2, r = b * 0.38; g.strokeStyle = '#da0000'; g.lineWidth = Math.max(1, r * 0.18);
    g.beginPath(); g.arc(cx - r * 0.3, cy, r * 0.7, Math.PI * 0.6, Math.PI * 1.4); g.stroke(); g.beginPath(); g.arc(cx + r * 0.3, cy, r * 0.7, -Math.PI * 0.4, Math.PI * 0.4); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
  },
  drawPlate(g, w, h, text) {
    // an Iranian plate: black Persian numbers on white, the blue IR strip with the flag on the left, the city code boxed on the right
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#1d4f9c'; g.fillRect(8, 8, 48, h - 16);
    g.fillStyle = '#239f40'; g.fillRect(16, 16, 32, 8); g.fillStyle = '#fff'; g.fillRect(16, 24, 32, 8); g.fillStyle = '#da0000'; g.fillRect(16, 32, 32, 8);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 18px sans-serif'; g.fillText('I.R.', 32, h - 30); g.fillText('IRAN', 32, h - 12);
    const parts = String(text).split(' '), code = parts.length > 1 ? parts.pop() : '', main = parts.join(' ');
    g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.moveTo(w - 96, 6); g.lineTo(w - 96, h - 6); g.stroke();
    g.fillStyle = '#111'; let z = 64; g.font = `bold ${z}px sans-serif`; while (z > 30 && g.measureText(main).width > w - 180) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(main, (64 + w - 96) / 2, h / 2 + z * 0.36);
    g.font = 'bold 18px sans-serif'; g.fillText('ایران', w - 48, 30); g.font = 'bold 46px sans-serif'; g.fillText(code, w - 48, h - 18);
  },
  look: {
    clouds: 0.6, cloudColor: '#e8ecf0', exposure: 1.02, night: 0, fog: '#cfc8bc', fogNear: 500, fogFar: 5500, skyTop: '#6a8cb4', sunGlow: '#ffe6c0',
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
  card: { color: '#239f40', dark: '#7fe0a8' },
  page: {
    tokens: {
      ground: '#cfd4c4', ink: '#1d2014', muted: '#5a614b', panel: 'rgba(246,244,236,0.94)', 'panel-solid': '#f8f6ee', chip: '#e6e4d6',
      line: '#d2d0c0', accent: '#1a7a34', 'on-accent': '#ffffff', hud: 'rgba(18,20,22,0.84)', 'hud-ink': '#f7f6ee', 'accent-hud': '#7fe0a8',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#239f40 0 33%,#fff 33% 67%,#da0000 67%)'
    }
  }
};
