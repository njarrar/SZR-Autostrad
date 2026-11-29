window.CITY = {
  id: 'karachi', order: 102, region: 'asia', seed: 71, hills: false, lanes: 3, limit: 80, tolerance: 10,
  // Pakistan drives on the left; road signs carry Urdu over English
  drive: 'left', signs: 'ur',
  // speeding fines grow with how far over you are: [km/h over, rupees]; a crash is fined as rash driving
  fines: { radar: [[10, 750], [20, 1500], [30, 2500], [40, 5000]], crash: 2000 }, tripHop: 3,
  // fares count the same in every city; this turns them into rupees for the screen (a rickshaw ride is about Rs 300)
  fareMul: 40,
  origin: [24.84, 67.04],
  weather: 'dust', // the hot dusty wind before the sea breeze
  horn: [440, 554],
  // the car radio: qawwali with harmonium and claps, film songs with sitar, and the beats of Lyari
  radio: [
    { seed: 3111, bpm: 96, rhythm: 'qawwali', maqam: 'kafi', root: 146.83, lead: 'harmonium', ghost: 0.12, chord2: 4 },
    { seed: 3222, bpm: 104, rhythm: 'keherwa', maqam: 'yaman', root: 130.81, lead: 'sitar', swing: 0.06, chord2: 5 },
    { seed: 3333, bpm: 98, rhythm: 'bhangra', maqam: 'minor', root: 110, lead: 'synth', ghost: 0.15, chord2: 5 }
  ],
  defaultPlate: 'BXK 482',
  route: [
    [24.8600, 67.0270, 'old'], [24.8690, 67.0330, 'old'], [24.8770, 67.0450, 'mid'], [24.8690, 67.0560, 'mid'],
    [24.8600, 67.0650, 'tower'], [24.8430, 67.0700, 'leafy'], [24.8250, 67.0660, 'leafy'], [24.8080, 67.0680, 'leafy'],
    [24.7955, 67.0620, 'beach'], [24.7995, 67.0430, 'beach'], [24.8120, 67.0300, 'tower'], [24.8300, 67.0315, 'mid'],
    [24.8460, 67.0275, 'mid'], [24.8470, 67.0080, 'port'], [24.8520, 66.9990, 'old'], [24.8570, 67.0130, 'old']
  ],
  // the Arabian Sea along Clifton and Sea View, to the south
  coast: [[24.7840, 67.1000], [24.7890, 67.0750], [24.7930, 67.0600], [24.7968, 67.0430], [24.8010, 67.0300], [24.8070, 67.0200]],
  verge: { width: 8, zones: ['beach', 'leafy'] },
  fill: { count: 13000, pad: 1300, zone: 'mid', yaw: 0.1 },
  defaultZone: 'mid',
  zones: {
    // Saddar and the old town: sandstone blocks from the British days, balconies and water tanks on every roof
    old: { rows: 4, w: [12, 20], d: [12, 18], h: [10, 22], setback: 8, rowGap: 22, jitter: 4, spacing: [14, 22], skew: 0.06,
      colors: [0xd9c49a, 0xc9b080, 0xe2d2ae, 0xb89c70, 0xd8b890, 0xe8dcc0], balcony: true, tanks: true, tree: 'olive', treeP: 0.3 },
    // apartment blocks in cream, pink and pale green, close together, tanks on top
    mid: { rows: 4, w: [14, 22], d: [12, 20], h: [12, 32], setback: 10, rowGap: 24, jitter: 5, spacing: [16, 24], skew: 0.1,
      colors: [0xf0e6d2, 0xe8d0c0, 0xd8e0c8, 0xeadcb8, 0xe0c8a8, 0xf4ece0, 0xc8d8d8], balcony: true, tanks: true, tree: ['olive', 'palm'], treeP: 0.35 },
    // Clifton and the business district: glass towers among the apartment blocks
    tower: { rows: 3, w: [18, 28], d: [16, 26], h: [24, 50], setback: 12, rowGap: 38, jitter: 8, spacing: [26, 42],
      colors: [0xe8dcc4, 0xd8d0c0, 0x8fa9bf, 0xc8c0b0], tallP: 0.5, tw: [20, 32], th: [70, 150], crown: true, curtain: true,
      shapes: ['box', 'box', 'taper', 'round'], tallColors: [0x5f8fb0, 0x8fb3c9, 0x6d8ba3, 0xa9bccb, 0x7a9aa8], tree: 'palm', treeP: 0.5 },
    // Defence: white and cream houses behind walls, with palms and bougainvillea
    leafy: { rows: 2, w: [14, 20], d: [12, 18], h: [6, 10], setback: 12, rowGap: 26, jitter: 6, spacing: [22, 32],
      colors: [0xf4f0e6, 0xece2cc, 0xf0e8d8, 0xe0d6c0, 0xf8f4ec], tanks: true, tree: ['palm', 'olive'], treeP: 0.75 },
    // Sea View: sand, a few stalls and low buildings, palms in the salt wind
    beach: { rows: 1, w: [10, 16], d: [8, 12], h: [4, 8], setback: 30, rowGap: 30, jitter: 14, spacing: [40, 70],
      colors: [0xe8dcc0, 0xf0e6d2, 0xd9c49a], tree: 'palm', treeP: 0.6 },
    // the port: long warehouses and godowns in grey and blue
    port: { rows: 2, w: [24, 40], d: [16, 26], h: [8, 14], setback: 14, rowGap: 34, jitter: 6, spacing: [30, 46],
      colors: [0xa8adb2, 0x8a9aa8, 0xc8c0b0, 0x6b7a86], tree: 'palm', treeP: 0.2 }
  },
  radars: [0.12, 0.33, 0.56, 0.8],
  bumps: [0.24, 0.47, 0.7, 0.95],
  landmarks: [
    { lat: 24.8753, lon: 67.0410, build: 'mazar', clear: 110, view: 220 },
    { lat: 24.8605, lon: 67.0283, build: 'empressMarket', clear: 60, view: 140 },
    { lat: 24.8465, lon: 67.0283, build: 'frereHall', clear: 70, view: 140 },
    { lat: 24.8112, lon: 67.0321, build: 'mohatta', clear: 60, view: 140 },
    { lat: 24.8300, lon: 67.0325, build: 'teenTalwar', clear: 30, view: 120 },
    { lat: 24.8178, lon: 67.0295, build: 'bahriaIcon', clear: 80, view: 260 },
    { lat: 24.7965, lon: 67.0540, build: 'seaView', clear: 20, view: 160 },
    { lat: 24.8230, lon: 67.0650, build: 'tooba', clear: 90, view: 180 },
    { lat: 24.8525, lon: 66.9990, build: 'merewether', clear: 40, view: 140 }
  ],
  // Kids Mode: the three places little ones pick from, by landmark
  kids: ['seaView', 'mazar', 'tooba'],
  // the cars you see most on Karachi roads
  cars: [
    { kind: 'suv', vmax: 195, accel: 4.8, grip: 0.88, tough: 0.52, fuel: 1.3, role: 'vip' },
    { kind: 'rickshaw', extra: { roof: 0x141517, stripe: 0xe4e8ec }, vmax: 95, accel: 3.6, grip: 0.95, tough: 0.7, fuel: 0.5, role: 'taxi', paxCap: 3 },
    { kind: 'coaster', fixedColor: 0xf4f4f0, extra: { stripe: 0x1f8a4c, art: [0xe8302a, 0xf2c400, 0x1fa2d9, 0xe83e8c, 0x2e9d4a] }, vmax: 140, accel: 3.6, grip: 0.92, tough: 0.6, fuel: 1.05, role: 'bus', paxCap: 18 },
    { kind: 'hatch', vmax: 140, accel: 3.4, grip: 1.15, tough: 1.2, fuel: 0.6, role: 'weave' },
    { kind: 'sedan', vmax: 190, accel: 4.6, grip: 1.02, tough: 0.95, fuel: 0.85 },
    { kind: 'f1', fixedColor: 0x01411c, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'ماشاءاللہ', 'دیکھ مگر پیار سے', 'ہارن دو راستہ لو', 'پپو یار تنگ نہ کر', 'کراچی والے', 'ماں کی دعا'],
  // Haitham Mode: what people on the sidewalk say, and the street seller's cart
  walk: {
    bump: ['ارے بھائی، دیکھ کے!', 'آنکھیں کہاں ہیں بھائی؟', 'آرام سے یار!', 'کیا کر رہے ہو؟', 'سنبھل کے چلو!'],
    kid: ['سوری انکل!', 'معاف کرنا!', 'ہی ہی!'],
    vendor: ['گولا گنڈا! ٹھنڈا ٹھنڈا!', 'بن کباب! گرم گرم!', 'چائے! کڑک چائے!', 'بھٹا! بھٹا لے لو!'],
    cart: { body: 0x1f6b3a, goods: 0xe0a030, shade: 0xc8102e }, bin: 0x4a5f4f
  },
  barks: {
    honk: ['بھائی صاحب، سائیڈ دو!', 'چلو چلو، جلدی کرو!', 'ارے ہٹو یار!', 'راستہ دو بھائی!', 'کیا سو رہے ہو؟'],
    cut: ['واہ استاد واہ!', 'کیا بات ہے!', 'ارے باپ رے!', 'زبردست ڈرائیور!', 'ایک اور کٹ مارو!'],
    pax: ['بھائی، صدر جانا ہے', 'مزار پہ اتار دینا', 'کلفٹن چلو گے؟', 'شکریہ استاد!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0x6e1a22, 0x1f4e9c, 0x2e6b4a, 0xc8a979],
  traffic: [
    // rickshaws in every colour, with black canopies and chrome trim
    { kind: 'rickshaw', colors: [0x1f6b3a, 0x1f4e9c, 0xc8102e, 0xf2c400, 0x2a9d8f], extra: { roof: 0x141517, stripe: 0xe4e8ec }, speed: [45, 65], wild: 0.6 },
    { kind: 'rickshaw', colors: [0xf4f4f0, 0x1f6b3a, 0x6a3fa0], extra: { roof: 0x141517 }, speed: [45, 65], wild: 0.5 },
    // Suzuki Mehrans and Cultuses everywhere, white and silver Corollas, a few Land Cruisers
    { kind: 'hatch', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0x9aa0a6, 0x6e1a22, 0x1f4e9c], speed: [60, 90] },
    { kind: 'sedan', colors: [0xf4f3ef, 0xf4f3ef, 0xb9bec4, 0x141414, 0x5a5f66], speed: [65, 95] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6], speed: [70, 100], wild: 0.3 },
    { kind: 'pickup', colors: [0xf4f3ef, 0xb9bec4, 0x3a3d42], speed: [60, 85] },
    // the painted minibuses and the trucks with their carved crowns and loud art
    { kind: 'coaster', colors: [0xf4f4f0, 0x1f6b3a, 0x1f4e9c], extra: { stripe: 0xc8102e, art: [0xe8302a, 0xf2c400, 0x1fa2d9, 0xe83e8c, 0x2e9d4a] }, speed: [55, 80], wild: 0.5 },
    { kind: 'bus', colors: [0xf4f4f0, 0x1f6b3a], extra: { stripe: 0xc8102e, art: [0xf2c400, 0x1fa2d9, 0xe83e8c, 0x2e9d4a] }, speed: [50, 75] },
    { kind: 'truck', colors: [0xe8302a, 0x1f4e9c, 0xf2c400, 0x2e9d4a], extra: { cargo: 0xf2c400, art: [0xe8302a, 0x1fa2d9, 0xf2c400, 0x2e9d4a, 0xe83e8c, 0xf26b1d] }, speed: [45, 70] }
  ],
  flag(g, w, h) {
    // the white band on the hoist, and the white crescent and star on dark green
    g.fillStyle = '#fff'; g.fillRect(0, 0, w * 0.25, h); g.fillStyle = '#01411c'; g.fillRect(w * 0.25, 0, w * 0.75, h);
    const cx = w * 0.62, cy = h * 0.5, r = h * 0.3;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#01411c'; g.beginPath(); g.arc(cx + r * 0.3, cy - r * 0.25, r * 0.85, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -0.6 + k * Math.PI / 5, rr = k % 2 ? r * 0.13 : r * 0.3; g.lineTo(cx + r * 0.62 + Math.cos(a) * rr, cy - r * 0.42 + Math.sin(a) * rr); }
    g.fill();
  },
  drawPlate(g, w, h, text) {
    // a Sindh plate: black letters on white, SINDH across the top
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = 'bold 22px sans-serif'; g.fillText('SINDH', w / 2, 30);
    const t = String(text).toUpperCase();
    let z = 76; g.font = `bold ${z}px sans-serif`; while (z > 36 && g.measureText(t).width > w - 40) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h / 2 + 12 + z * 0.3);
  },
  look: {
    clouds: 0.2, cloudColor: '#f6f2ea', exposure: 1.06, night: 0, fog: '#e2d4bc', fogNear: 600, fogFar: 6500, skyTop: '#5b8cc2', sunGlow: '#ffe0a0',
    skyLight: 0xd8e4ee, groundLight: 0xb8a078, hemi: 1.2, sunColor: 0xffe8c0, sun: 1.95, sunDir: [0.5, 0.6, -0.4],
    winLit: '#ffd58a', winGlass: '#3e4f60', windows: { floor: 3.2, bay: 2.8, size: 0.5 },
    pixelPalette: ['#1c1a17', '#1e1f24', '#36373d', '#2c2620', '#5a5652', '#7a6a4e', '#b89c70', '#c9b080', '#d9c49a', '#e8dcc0', '#f4f0e6', '#cfc6b4', '#9a907e', '#6b6560',
      '#5b8cc2', '#7ea6d0', '#a8c3dc', '#e2d4bc', '#3e4f60', '#5f8fb0', '#8fa9bf', '#4f6b33', '#6f8f45', '#9ab35a', '#2d7a9a', '#1d5b78',
      '#2a2a30', '#45454e', '#6b6b72', '#9a9aa0', '#c4c4c2', '#e2e1dc', '#e8d0c0', '#d8e0c8',
      '#01411c', '#1f6b3a', '#c8102e', '#f2c400', '#e8302a', '#1fa2d9', '#e83e8c', '#e8d5a8'],
    ground: ['#c9b48a', '#bba67c', '#9e9078'], sand: '#e8d5a8', sea: '#1f5f7a', asphalt: '#505156', median: '#a39a88', lineEdge: '#f2e7c4', lineLane: '#f2f2f2',
    paving: '#c9bb9c', kerb: ['#f2f2ee', '#1c1c1c'], barrier: 0xcfc8b8, pole: 0xa8adb2, tanks: [0x2a2a2a, 0x2a4a8a, 0xe8e8e8],
    treeDark: 0x3e5a33, treeLight: 0x6f8a4a, signColor: '#0a6b3a', warnColor: '#a8740a', radarColor: 0xdedede,
    miniRoad: '#f2e4c8', miniDot: '#6fd49a', miniDest: '#ff5a4a', miniMe: '#ffffff'
  },
  // what each guided tour step waits for and points at; the words live in lang/*.xml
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
  // the card on the start page: its color in light and dark mode
  card: { color: '#01411c', dark: '#6fd49a' },
  page: {
    tokens: {
      ground: '#d8cbb0', ink: '#1d2014', muted: '#5f5a49', panel: 'rgba(248,244,234,0.94)', 'panel-solid': '#faf6ec', chip: '#ebe3cf',
      line: '#d9cfb8', accent: '#0f5a30', 'on-accent': '#ffffff', hud: 'rgba(16,22,18,0.84)', 'hud-ink': '#f6f4ea', 'accent-hud': '#7fe0a8',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#fff 0 25%,#01411c 25%)'
    }
  }
};
