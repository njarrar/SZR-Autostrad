window.CITY = {
  id: 'newyork', order: 304, region: 'americas', seed: 89, hills: false, lanes: 3, limit: 70, tolerance: 10,
  // the USA drives on the right, and its road signs are in English
  signs: 'en',
  // New York camera tickets are a flat $50; police tickets for going far over cost more: [km/h over, $]
  fines: { radar: [[10, 50], [30, 300], [45, 600]], crash: 400 }, tripHop: 3,
  origin: [40.735, -73.99],
  weather: 'rain', // a cold November rain between the towers
  horn: [392, 466],
  // the car radio: boom bap hip hop from the Bronx, Harlem jazz, and salsa from Spanish Harlem
  radio: [
    { seed: 7111, bpm: 90, rhythm: 'boombap', maqam: 'minor', root: 98, lead: 'piano', ghost: 0.18, swing: 0.12, chord2: 5 },
    { seed: 7222, bpm: 140, rhythm: 'swing', maqam: 'blues', root: 130.81, lead: 'piano', swing: 0.22, ghost: 0.1, chord2: 3 },
    { seed: 7333, bpm: 100, rhythm: 'rumba', maqam: 'minor', root: 196, lead: 'marimba', ghost: 0.1, chord2: 4 }
  ],
  defaultPlate: 'KJW 4821',
  coast: [[40.690, -74.000], [40.700, -74.019], [40.712, -74.018], [40.735, -74.012], [40.760, -74.005], [40.790, -73.988], [40.830, -73.960]],
  route: [
    [40.7110, -74.0135, 'downtown'], [40.7230, -74.0115, 'brick'], [40.7380, -74.0095, 'brick'], [40.7520, -74.0050, 'midtown'],
    [40.7640, -73.9970, 'midtown'], [40.7690, -73.9860, 'midtown'], [40.7660, -73.9790, 'park'], [40.7625, -73.9810, 'midtown'],
    [40.7580, -73.9855, 'midtown'], [40.7530, -73.9890, 'midtown'], [40.7505, -73.9910, 'midtown'], [40.7484, -73.9862, 'midtown'],
    [40.7462, -73.9805, 'midtown'], [40.7490, -73.9783, 'midtown'], [40.7515, -73.9760, 'midtown'], [40.7500, -73.9722, 'midtown'],
    [40.7482, -73.9697, 'midtown'], [40.7420, -73.9722, 'brick'], [40.7330, -73.9740, 'brick'], [40.7200, -73.9760, 'brick'],
    [40.7110, -73.9790, 'brick'], [40.7085, -73.9960, 'downtown'], [40.7060, -74.0050, 'downtown'], [40.7020, -74.0125, 'downtown'],
    [40.7040, -74.0165, 'downtown']
  ],
  verge: { width: 8, zones: ['park'] },
  fill: { count: 18000, pad: 1400, zone: 'brick', yaw: 0.5 },
  defaultZone: 'midtown',
  zones: {
    // Midtown: a canyon of stone and glass towers right up to the sidewalk
    midtown: { rows: 4, w: [20, 30], d: [18, 26], h: [40, 90], setback: 8, rowGap: 30, jitter: 2, spacing: [22, 32],
      colors: [0xd8d0c0, 0xc9b79a, 0xb5a48a, 0xe4d8c0, 0x9a8f80], tallP: 0.6, tw: [24, 34], th: [110, 260], crown: true, curtain: true,
      shapes: ['box', 'box', 'box', 'taper'], tallColors: [0x5f7f99, 0x8fa9bf, 0x4f6f84, 0xa9bccb, 0x6d8ba3, 0x8a8478], tree: 'olive', treeP: 0.15 },
    // the brick neighbourhoods: Chelsea, the Village and the Lower East Side, five floors with fire escapes
    brick: { rows: 4, w: [12, 20], d: [14, 20], h: [14, 24], setback: 8, rowGap: 22, jitter: 2, spacing: [14, 20],
      colors: [0x9a4a32, 0xa9573f, 0x8a3b2a, 0xb5654a, 0xc9a882, 0x7a4a3a, 0xd9c4a0], balcony: true, tree: 'olive', treeP: 0.45 },
    // the Financial District: old stone towers and new glass ones packed tight
    downtown: { rows: 4, w: [20, 28], d: [18, 24], h: [40, 80], setback: 8, rowGap: 30, jitter: 2, spacing: [22, 30],
      colors: [0xd8d0c0, 0xc9b79a, 0xe4d8c0, 0xb5a48a], tallP: 0.6, tw: [24, 34], th: [100, 230], crown: true, curtain: true,
      shapes: ['box', 'box', 'taper', 'round'], tallColors: [0x5f8fb0, 0x8fb3c9, 0x4f6f84, 0x9ab0c0], tree: 'olive', treeP: 0.2 },
    // Central Park South: the park on one side, grand towers on the other
    park: { rows: 1, w: [24, 30], d: [20, 26], h: [60, 120], setback: 30, rowGap: 30, jitter: 4, spacing: [40, 60],
      colors: [0xd8d0c0, 0xe4d8c0], tree: ['olive', 'olive', 'cypress'], treeP: 1 }
  },
  radars: [0.06, 0.3, 0.58, 0.8],
  bumps: [0.4, 0.72],
  landmarks: [
    { lat: 40.7127, lon: -74.0134, build: 'oneWtc', clear: 60, view: 320 },
    { lat: 40.7538, lon: -74.0021, build: 'vessel', clear: 50, view: 220 },
    { lat: 40.7690, lon: -73.9760, build: 'centralPark', clear: 30, view: 220 },
    { lat: 40.7580, lon: -73.9855, build: 'timesSquare', clear: 20, view: 160 },
    { lat: 40.7484, lon: -73.9857, build: 'empireState', clear: 50, view: 320 },
    { lat: 40.7516, lon: -73.9755, build: 'chrysler', clear: 50, view: 300 },
    { lat: 40.7489, lon: -73.9680, build: 'unHq', clear: 60, view: 220 },
    { lat: 40.7061, lon: -73.9969, build: 'brooklynBridge', clear: 40, view: 500 },
    { lat: 40.7069, lon: -74.0113, build: 'wallStreet', clear: 30, view: 160 },
    { lat: 40.6892, lon: -74.0445, build: 'liberty', clear: 60, view: 400, sea: true }
  ],
  kids: ['liberty', 'empireState', 'centralPark'],
  cars: [
    { kind: 'taxi', fixedColor: 0xf5c518, extra: { badge: 0x1d1f22 }, vmax: 185, accel: 4.6, grip: 1.0, tough: 1.0, fuel: 0.75, role: 'taxi', paxCap: 4 },
    { kind: 'suv', fixedColor: 0x141414, vmax: 200, accel: 5.0, grip: 0.86, tough: 0.5, fuel: 1.4, role: 'vip' },
    { kind: 'van', fixedColor: 0xf4f4f0, extra: { stripe: 0x0039a6 }, vmax: 160, accel: 3.8, grip: 0.92, tough: 0.58, fuel: 1.1, role: 'bus', paxCap: 10 },
    { kind: 'sedan', vmax: 200, accel: 5.0, grip: 1.05, tough: 1.0, fuel: 0.9, role: 'weave' },
    { kind: 'pickup', vmax: 185, accel: 4.6, grip: 0.84, tough: 0.42, fuel: 1.2, role: 'tough' },
    { kind: 'f1', fixedColor: 0xd40000, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'I ♥ NY', 'Go Knicks', 'Big Apple', 'Bodega Cat', 'Empire State', 'Forget about it'],
  walk: {
    bump: ['Hey, I\'m walkin\' here!', 'Watch it, pal!', 'You kiddin\' me?', 'Excuse you!', 'Unbelievable!'],
    kid: ['Sorry, mister!', 'Oops!', 'Hehe!'],
    vendor: ['Hot dogs! Get your hot dogs!', 'Pretzels, hot pretzels!', 'Halal, chicken over rice!', 'Ice cold water, one dollar!'],
    cart: { body: 0xc8ccd0, goods: 0xe0b040, shade: 0x1f5fa8 }, bin: 0x2f5a3a
  },
  barks: {
    honk: ['Come on, let\'s go!', 'Move it, buddy!', 'It\'s green, pal!', 'What are you, sightseein\'?', 'Today, please!'],
    cut: ['Hey! You crazy?', 'Nice move, pal!', 'Whoa, buddy!', 'That\'s New York driving!', 'You call that drivin\'?'],
    pax: ['Times Square, and step on it!', 'Drop me at the Empire State, thanks', 'We almost there?', 'Thanks, keep the change!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb3261e, 0x1f4e9c, 0x2e4a3a, 0x5a5f66, 0xc8a979],
  traffic: [
    // yellow cabs everywhere
    { kind: 'taxi', colors: [0xf5c518], extra: { badge: 0x1d1f22 }, speed: [55, 85], wild: 0.7 },
    { kind: 'taxi', colors: [0xf5c518], extra: { badge: 0x1d1f22 }, speed: [55, 85], wild: 0.5 },
    { kind: 'taxi', colors: [0xf5c518], extra: { badge: 0x1d1f22 }, speed: [55, 80] },
    { kind: 'sedan', colors: [0x141414, 0x5a5f66, 0xb9bec4, 0xf4f3ef, 0x2c3a4a], speed: [55, 85] },
    { kind: 'suv', colors: [0x141414, 0x141414, 0x9aa0a6, 0xf4f3ef], speed: [55, 85], wild: 0.3 },
    { kind: 'van', colors: [0xf4f4f0, 0xf4f4f0, 0x5a3a28], speed: [50, 75] },
    { kind: 'pickup', colors: [0xf4f3ef, 0x141414, 0xb3261e], speed: [55, 80] },
    // MTA buses: white with the blue band
    { kind: 'bus', colors: [0xf4f4f0], extra: { stripe: 0x0039a6 }, speed: [40, 60] },
    { kind: 'truck', colors: [0xf4f3ef, 0xb3261e, 0x2b5b8f, 0x5a3a28], extra: { cargo: 0xe2ddd2 }, speed: [45, 65] }
  ],
  flag(g, w, h) {
    // thirteen red and white stripes, with the blue corner and its stars
    const s = h / 13;
    for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, k * s, w, s + 0.5); }
    g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.4, s * 7);
    g.fillStyle = '#ffffff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(w * 0.4 * (c + 0.5) / 6, s * 7 * (r + 0.5) / 5, Math.max(1, h * 0.018), 0, Math.PI * 2); g.fill(); }
  },
  drawPlate(g, w, h, text) {
    // a New York plate: dark blue letters on white fading to gold, NEW YORK across the top
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#f6f2e6'); gr.addColorStop(1, '#f2b84a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#0d2a6b'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#0d2a6b'; g.fillRect(6, 6, w - 12, 34); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 28px sans-serif'; g.fillText('NEW YORK', w / 2, 33);
    g.fillStyle = '#0d2a6b'; const t = String(text).toUpperCase();
    let z = 76; g.font = `bold ${z}px sans-serif`; while (z > 36 && g.measureText(t).width > w - 60) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h / 2 + z * 0.52);
  },
  look: {
    clouds: 0.6, cloudColor: '#eef0f2', exposure: 1.02, night: 0, fog: '#c4ccd4', fogNear: 500, fogFar: 5600, skyTop: '#4f86c0', sunGlow: '#ffe8c0',
    skyLight: 0xd8e2ec, groundLight: 0x7a7468, hemi: 1.2, sunColor: 0xfff0d8, sun: 1.7, sunDir: [-0.45, 0.55, -0.45],
    winLit: '#ffd58a', winGlass: '#3a4654', windows: { floor: 3.6, bay: 2.6, size: 0.55 },
    sea: '#4a6f88', sand: '#8a8478',
    pixelPalette: ['#1c1a17', '#24272c', '#3a4654', '#4f5862', '#7a4a3a', '#8a3b2a', '#a9573f', '#b5a48a', '#c9b79a', '#d8d0c0', '#e4d8c0', '#f4f1ea',
      '#4f86c0', '#7aa6d0', '#a8c6e0', '#c4ccd4', '#5f7f99', '#8fa9bf', '#4f6f84', '#4f6b33', '#6f8f45', '#4a6f88', '#5f9a8a',
      '#f5c518', '#b22234', '#3c3b6e', '#0039a6', '#ffffff', '#5a5f66', '#9aa0a6'],
    ground: ['#5f7f3e', '#6f8a4a', '#7a7468'], asphalt: '#46474c', median: '#7a7468', lineEdge: '#f2f2ee', lineLane: '#f2f2f2', lineMedian: '#f2d23a',
    paving: '#b8b4ac', kerb: ['#b8b4ac', '#9a968e'], barrier: 0xb8b4ac, pole: 0x3a4a3e, tanks: [0x5a3a28, 0x6a4a30],
    treeDark: 0x2f4a2a, treeLight: 0x6a8a3a, roofs: [0x5a5f66, 0x4a4d52],
    signColor: '#0a6b3a', warnColor: '#e0a800', radarColor: 0xdedede,
    miniRoad: '#e6ecf2', miniDot: '#f5c518', miniDest: '#ff5a4a', miniMe: '#ffffff'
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
  card: { color: '#1d2a5a', dark: '#f5c518' },
  page: {
    tokens: {
      ground: '#d4d6da', ink: '#14171e', muted: '#545a66', panel: 'rgba(246,246,244,0.94)', 'panel-solid': '#f6f6f4', chip: '#e4e6ea',
      line: '#cdd1d8', accent: '#1d2a5a', 'on-accent': '#ffffff', hud: 'rgba(16,18,24,0.84)', 'hud-ink': '#f5f6f8', 'accent-hud': '#f5c518',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#f5c518 0 50%,#1d2a5a 50%)'
    }
  }
};
