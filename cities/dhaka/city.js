window.CITY = {
  id: 'dhaka', order: 104, region: 'asia', seed: 83, hills: false, lanes: 3, limit: 60, tolerance: 10,
  // Bangladesh drives on the left; road signs carry Bengali over English
  drive: 'left', signs: 'bn',
  // speeding fines grow with how far over you are: [km/h over, taka]; a crash is fined as dangerous driving
  fines: { radar: [[10, 2000], [20, 5000], [30, 10000]], crash: 10000 }, tripHop: 3,
  // fares count the same in every city; this turns them into taka for the screen (a CNG ride is about 150 taka)
  fareMul: 15,
  origin: [23.75, 90.40],
  weather: 'rain', // the monsoon
  horn: [440, 554],
  // the car radio: the bamboo flute of the baul singers, a band on guitar, and the harmonium of Nazrul songs
  radio: [
    { seed: 5111, bpm: 96, rhythm: 'keherwa', maqam: 'bhairav', root: 146.83, lead: 'nay', swing: 0.05, chord2: 4 },
    { seed: 5222, bpm: 112, rhythm: 'benga', maqam: 'kafi', root: 110, lead: 'guitar', ghost: 0.15, chord2: 5 },
    { seed: 5333, bpm: 88, rhythm: 'keherwa', maqam: 'yaman', root: 130.81, lead: 'harmonium', ghost: 0.1, chord2: 3 }
  ],
  defaultPlate: 'ঢাকা মেট্রো-গ ১২-৩৪৫৬',
  route: [
    [23.7185, 90.3895, 'old'], [23.7110, 90.4000, 'old'], [23.7100, 90.4065, 'old'], [23.7230, 90.4150, 'mid'],
    [23.7320, 90.4170, 'mid'], [23.7450, 90.4120, 'mid'], [23.7560, 90.4060, 'mid'], [23.7700, 90.4100, 'mid'],
    [23.7850, 90.4140, 'tower'], [23.7950, 90.4100, 'tower'], [23.7820, 90.3950, 'mid'], [23.7680, 90.3850, 'green'],
    [23.7550, 90.3830, 'mid'], [23.7400, 90.3880, 'mid'], [23.7300, 90.3950, 'green'], [23.7240, 90.3900, 'old']
  ],
  defaultZone: 'mid',
  fill: { count: 15000, pad: 1300, zone: 'mid', yaw: 0.3 },
  zones: {
    // Old Dhaka: narrow brick houses packed close, old balconies, water tanks and tangles of wire
    old: { rows: 5, w: [8, 14], d: [10, 16], h: [10, 22], setback: 6, rowGap: 16, jitter: 4, spacing: [9, 14], skew: 0.15,
      colors: [0xb8644a, 0xc87a5a, 0xd8b890, 0xa8a090, 0xd0a080, 0xe0c8a8, 0x98584a], balcony: true, tanks: true, tree: 'olive', treeP: 0.15 },
    // the middle of the city: concrete blocks in pale paint, stained by the rains, shops on the ground floor
    mid: { rows: 4, w: [12, 20], d: [12, 18], h: [14, 34], setback: 8, rowGap: 22, jitter: 5, spacing: [12, 20], skew: 0.1,
      colors: [0xe0d8c8, 0xd0c8b0, 0xc8d4c8, 0xe8d0b8, 0xb8b0a0, 0xd8dccc, 0xc0c8d0], balcony: true, tanks: true, tree: ['olive', 'palm'], treeP: 0.35 },
    // the university and the parliament: wide lawns and big trees
    green: { rows: 2, w: [18, 30], d: [16, 24], h: [10, 18], setback: 18, rowGap: 40, jitter: 6, spacing: [30, 50],
      colors: [0xb8644a, 0xc8b8a0, 0xd8d0c0], tree: ['olive', 'palm'], treeP: 0.95 },
    // Gulshan and Banani: glass towers and new apartments by the lake
    tower: { rows: 3, w: [18, 26], d: [16, 24], h: [30, 60], setback: 12, rowGap: 34, jitter: 8, spacing: [22, 36],
      colors: [0xe8e2d6, 0xd8d0c0, 0xf0ece4, 0xc8c8c0], tallP: 0.45, tw: [20, 28], th: [70, 130], crown: true, curtain: true,
      shapes: ['box', 'box', 'round'], tallColors: [0xe8e4dc, 0x8fa9bf, 0xf2f0ea, 0x6d8ba3], tree: ['palm', 'olive'], treeP: 0.5 }
  },
  radars: [0.12, 0.36, 0.6, 0.82],
  bumps: [0.2, 0.44, 0.66, 0.9],
  landmarks: [
    { lat: 23.7619, lon: 90.3834, build: 'sangsad', clear: 110, view: 240 },
    { lat: 23.7284, lon: 90.3945, build: 'shaheedMinar', clear: 50, view: 160 },
    { lat: 23.7262, lon: 90.3935, build: 'curzonHall', clear: 60, view: 160 },
    { lat: 23.7560, lon: 90.4054, build: 'hatirjheel', clear: 60, view: 240 },
    { lat: 23.7922, lon: 90.4118, build: 'gulshan', clear: 70, view: 260 },
    { lat: 23.7289, lon: 90.4157, build: 'baitulMukarram', clear: 60, view: 180 },
    { lat: 23.7094, lon: 90.4062, build: 'ahsanManzil', clear: 70, view: 180 },
    { lat: 23.7188, lon: 90.3889, build: 'lalbagh', clear: 80, view: 180 },
    { lat: 23.7293, lon: 90.4171, build: 'shapla', clear: 30, view: 140 }
  ],
  kids: ['sangsad', 'shapla', 'ahsanManzil'],
  // the cars you see most on Dhaka roads
  cars: [
    { kind: 'suv', vmax: 175, accel: 4.5, grip: 0.86, tough: 0.55, fuel: 1.25, role: 'vip' },
    { kind: 'rickshaw', fixedColor: 0x1f8a3a, extra: { roof: 0x1f8a3a, cage: true }, vmax: 85, accel: 3.5, grip: 0.95, tough: 0.8, fuel: 0.45, role: 'taxi', paxCap: 3 },
    { kind: 'sedan', vmax: 175, accel: 4.4, grip: 1.05, tough: 0.9, fuel: 0.85 },
    { kind: 'hatch', vmax: 155, accel: 4.0, grip: 1.12, tough: 1.15, fuel: 0.7, role: 'weave' },
    { kind: 'coaster', fixedColor: 0x1f6b9a, extra: { stripe: 0xf2c400, art: [0xc8102e, 0xf2c400, 0x1f8a3a, 0xe83e8c] }, vmax: 110, accel: 3.0, grip: 0.9, tough: 0.5, fuel: 1.2, role: 'bus', paxCap: 24 },
    { kind: 'f1', fixedColor: 0x006a4e, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'আল্লাহ ভরসা', 'মায়ের দোয়া', 'আমার সোনার বাংলা', 'জয় বাংলা', 'ধীরে চলুন', 'হর্ন বাজান'],
  walk: {
    bump: ['এই, দেখে চলেন!', 'চোখ কই আপনার?', 'আস্তে ভাই!', 'কী করেন এটা?', 'সাবধানে!'],
    kid: ['সরি আংকেল!', 'মাফ করেন!', 'হি হি!'],
    vendor: ['ফুচকা! গরম গরম!', 'ঝালমুড়ি! টাটকা!', 'চা খাবেন? চা!', 'ডাবের পানি!'],
    cart: { body: 0x1f8a3a, goods: 0xe0a030, shade: 0xc8102e }, bin: 0x4f5f6f
  },
  barks: {
    honk: ['ভাই, সাইড দেন!', 'চলেন চলেন, তাড়াতাড়ি!', 'আরে সরেন না!', 'রাস্তা দেন!', 'ঘুমান নাকি?'],
    cut: ['জোস চালাইছেন!', 'কী দারুণ!', 'আরে বাপরে!', 'একদম ওস্তাদ!', 'আরেকটা কাট দেন!'],
    pax: ['মামা, শাহবাগ যাবেন?', 'মতিঝিলে নামায় দিয়েন', 'মিটারে যাবেন?', 'ধন্যবাদ মামা!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0xc8102e, 0x1f4e9c, 0x2e6b4a, 0x8a6a44],
  traffic: [
    // green CNG autos everywhere, painted buses with their sides scraped from the crush, and rickshaw art
    { kind: 'rickshaw', colors: [0x1f8a3a], extra: { roof: 0x1f8a3a, cage: true }, speed: [35, 55], wild: 0.6 },
    { kind: 'rickshaw', colors: [0x1f8a3a, 0x2a9a4a], extra: { roof: 0x1f8a3a, cage: true }, speed: [35, 55], wild: 0.5 },
    { kind: 'sedan', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0x141414, 0x5a5f66], speed: [45, 70] },
    { kind: 'hatch', colors: [0xf4f3ef, 0xb9bec4, 0xc8102e, 0x1f4e9c], speed: [45, 70] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6], speed: [50, 75], wild: 0.3 },
    { kind: 'van', colors: [0xf4f4f0, 0xf4f4f0, 0xd8dce0], speed: [45, 65] },
    { kind: 'coaster', colors: [0x1f6b9a, 0xc8102e, 0x1f8a3a], extra: { stripe: 0xf2c400, art: [0xc8102e, 0xf2c400, 0x1f8a3a, 0xe83e8c] }, speed: [35, 55], wild: 0.4 },
    { kind: 'bus', colors: [0xc8102e, 0x1f6b9a, 0x1f8a3a], extra: { stripe: 0xf2e6c8, art: [0xf2c400, 0xe83e8c, 0x1fa2d9] }, speed: [35, 55], wild: 0.3 },
    { kind: 'truck', colors: [0xf26b1d, 0x1f6b3a, 0xf2c400], extra: { cargo: 0xf2c400, art: [0xc8102e, 0x1fa2d9, 0xf2c400, 0x2e9d4a] }, speed: [35, 55] }
  ],
  flag(g, w, h) {
    // a red disc on bottle green, set a little towards the pole
    g.fillStyle = '#006a4e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f42a41'; g.beginPath(); g.arc(w * 0.45, h / 2, h * 0.3, 0, Math.PI * 2); g.fill();
  },
  drawPlate(g, w, h, text) {
    // a Bangladeshi plate: black Bengali letters on white, the city on top and the number below
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#111'; g.textAlign = 'center';
    const parts = String(text).split(' '), num = parts.length > 2 ? parts.pop() : '', top = parts.join(' ');
    g.font = `bold ${num ? 34 : 52}px "Noto Sans Bengali", sans-serif`; g.fillText(top, w / 2, num ? h * 0.42 : h * 0.62);
    if (num) { g.font = 'bold 44px "Noto Sans Bengali", sans-serif'; g.fillText(num, w / 2, h * 0.84); }
  },
  look: {
    clouds: 0.6, cloudColor: '#e8ecf0', exposure: 1.02, night: 0, fog: '#c4ccd0', fogNear: 500, fogFar: 5500, skyTop: '#5f86b0', sunGlow: '#ffe6c0',
    skyLight: 0xd0dce6, groundLight: 0x7a7a5a, hemi: 1.15, sunColor: 0xfff0d8, sun: 1.8, sunDir: [-0.5, 0.65, 0.4],
    winLit: '#ffd58a', winGlass: '#3e4f60', windows: { floor: 3.2, bay: 2.8, size: 0.5 },
    pixelPalette: ['#1c1a17', '#1e1f24', '#36373d', '#2c2620', '#5a5652', '#7a6a4e', '#b89a70', '#cdb48a', '#d8c4a0', '#e8d8c0', '#f4f0e6', '#cfc6b4', '#9a907e', '#6b6560',
      '#5f86b0', '#7ea6d0', '#a8c3dc', '#c4ccd0', '#3e4f60', '#5f8fb0', '#8fa9bf', '#3f6b2f', '#5f8a3a', '#7aa04a', '#2d6a80', '#1f5068',
      '#2a2a30', '#45454e', '#6b6b72', '#9a9aa0', '#c4c4c2', '#e2e1dc', '#f2dcc8', '#d8e4dc',
      '#161616', '#f2c400', '#c8102e', '#ff9933', '#138808', '#000080', '#f2e6c8', '#e83e8c'],
    ground: ['#6f8a4a', '#86a05a', '#7d6a4e'], sand: '#d8c49a', sea: '#3f6a60', asphalt: '#4a4b50', median: '#7d8a5a', lineEdge: '#f2e7a0', lineLane: '#f2f2f2',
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
  card: { color: '#006a4e', dark: '#6fd49a' },
  page: {
    tokens: {
      ground: '#cdd6c4', ink: '#1d2014', muted: '#5a614b', panel: 'rgba(246,244,236,0.94)', 'panel-solid': '#f8f6ee', chip: '#e6e4d6',
      line: '#d2d0c0', accent: '#006a4e', 'on-accent': '#ffffff', hud: 'rgba(18,20,22,0.84)', 'hud-ink': '#f7f6ee', 'accent-hud': '#7fe0a8',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#006a4e 0 40%,#f42a41 40% 60%,#006a4e 60%)'
    }
  }
};
