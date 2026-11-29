window.CITY = {
  id: 'losangeles', order: 303, region: 'americas', seed: 83, hills: false, lanes: 4, limit: 100, tolerance: 10,
  // the USA drives on the right, and its road signs are in English
  signs: 'en',
  // California speeding tickets in dollars with the court fees: [km/h over, $]; a crash is fined as reckless driving
  fines: { radar: [[10, 238], [25, 367], [40, 490]], crash: 500 }, tripHop: 3,
  origin: [34.03, -118.36],
  weather: 'dust', // the summer haze over the basin
  horn: [349, 440],
  // the car radio: West Coast hip hop, surf rock guitar, and a lowrider soul jam
  radio: [
    { seed: 6111, bpm: 92, rhythm: 'boombap', maqam: 'minor', root: 98, lead: 'synth', ghost: 0.15, swing: 0.1, chord2: 5 },
    { seed: 6222, bpm: 150, rhythm: 'pop', maqam: 'mixo', root: 164.81, lead: 'guitar', chord2: 4 },
    { seed: 6333, bpm: 84, rhythm: 'swing', maqam: 'dorian', root: 130.81, lead: 'piano', swing: 0.12, chord2: 4 }
  ],
  defaultPlate: '8KDR214',
  coast: [[33.900, -118.425], [33.950, -118.455], [33.985, -118.478], [34.007, -118.502], [34.030, -118.533], [34.040, -118.575]],
  route: [
    [34.0545, -118.2490, 'dt'], [34.0620, -118.2620, 'flat'], [34.0760, -118.2850, 'flat'], [34.0900, -118.3050, 'flat'],
    [34.0990, -118.3200, 'flat'], [34.1012, -118.3330, 'flat'], [34.1000, -118.3480, 'flat'], [34.0930, -118.3700, 'flat'],
    [34.0850, -118.3900, 'hills'], [34.0750, -118.4050, 'hills'], [34.0680, -118.4250, 'hills'], [34.0580, -118.4450, 'flat'],
    [34.0400, -118.4650, 'flat'], [34.0230, -118.4850, 'beach'], [34.0110, -118.4950, 'beach'], [33.9950, -118.4740, 'beach'],
    [33.9800, -118.4520, 'flat'], [33.9640, -118.4250, 'flat'], [33.9460, -118.3980, 'flat'], [33.9480, -118.3700, 'flat'],
    [33.9560, -118.3450, 'flat'], [33.9620, -118.3100, 'flat'], [33.9750, -118.2820, 'flat'], [33.9950, -118.2800, 'flat'],
    [34.0130, -118.2830, 'flat'], [34.0300, -118.2720, 'dt'], [34.0420, -118.2650, 'dt'], [34.0500, -118.2560, 'dt']
  ],
  verge: { width: 14, zones: ['flat', 'beach'] },
  fill: { count: 18000, pad: 1500, zone: 'flat', yaw: 0.05 },
  defaultZone: 'flat',
  zones: {
    // Downtown: glass towers, with older stone ones between them
    dt: { rows: 4, w: [18, 28], d: [16, 24], h: [24, 60], setback: 11, rowGap: 32, jitter: 5, spacing: [24, 36],
      colors: [0xd8d0c0, 0xc9b79a, 0xe4d8c0, 0xb5a48a], tallP: 0.55, tw: [22, 34], th: [90, 230], crown: true, curtain: true,
      shapes: ['box', 'box', 'round', 'taper'], tallColors: [0x5f8fb0, 0x8fb3c9, 0x4f6f84, 0x9ab0c0, 0x6d8ba3], tree: 'palm', treeP: 0.4 },
    // the flats: low stucco shops and bungalows in sun washed colours, with tall thin palms
    flat: { rows: 3, w: [14, 24], d: [12, 20], h: [5, 11], setback: 14, rowGap: 26, jitter: 6, spacing: [20, 32],
      colors: [0xf2e6cc, 0xe8d0b0, 0xf0c8a8, 0xd8e4e0, 0xf4f0e4, 0xe6b88a, 0xc9d8c8], tree: 'palm', treeP: 0.75 },
    // Beverly Hills and Bel Air: white villas behind hedges, palms in long rows
    hills: { rows: 2, w: [16, 24], d: [14, 20], h: [7, 11], setback: 18, rowGap: 30, jitter: 8, spacing: [28, 40],
      colors: [0xf8f4ea, 0xf2e6cc, 0xe8dcc4], roof: true, tree: 'palm', treeP: 0.95 },
    // Santa Monica and Venice: low pastel houses by the sand
    beach: { rows: 2, w: [12, 18], d: [12, 16], h: [5, 9], setback: 14, rowGap: 24, jitter: 6, spacing: [22, 34],
      colors: [0xf8f4ea, 0xbfe0e8, 0xf6d6c8, 0xf2e6a8, 0xd8f0e0], tree: 'palm', treeP: 0.9 }
  },
  radars: [0.08, 0.3, 0.52, 0.74],
  bumps: [0.4, 0.96],
  landmarks: [
    { lat: 34.0553, lon: -118.2498, build: 'disneyHall', clear: 60, view: 200 },
    { lat: 34.1032, lon: -118.3264, build: 'capitolRecords', clear: 40, view: 200 },
    { lat: 34.1022, lon: -118.3410, build: 'chineseTheatre', clear: 30, view: 180 },
    { lat: 34.1050, lon: -118.3360, build: 'hollywoodSign', clear: 60, view: 500 },
    { lat: 34.0700, lon: -118.4140, build: 'beverlyHills', clear: 40, view: 180 },
    { lat: 34.0083, lon: -118.4988, build: 'santaMonicaPier', clear: 40, view: 260, sea: true },
    { lat: 33.9440, lon: -118.4020, build: 'laxTheme', clear: 60, view: 220 },
    { lat: 33.9535, lon: -118.3392, build: 'sofi', clear: 90, view: 260 },
    { lat: 34.0141, lon: -118.2879, build: 'coliseum', clear: 80, view: 220 },
    { lat: 34.0510, lon: -118.2541, build: 'usBank', clear: 50, view: 300 }
  ],
  kids: ['hollywoodSign', 'santaMonicaPier', 'laxTheme'],
  cars: [
    { kind: 'suv', fixedColor: 0x141414, vmax: 210, accel: 5.2, grip: 0.86, tough: 0.5, fuel: 1.4, role: 'vip' },
    { kind: 'taxi', fixedColor: 0xf2c12e, extra: { badge: 0x1d1f22 }, vmax: 185, accel: 4.6, grip: 1.0, tough: 1.0, fuel: 0.7, role: 'taxi', paxCap: 4 },
    { kind: 'van', fixedColor: 0xf4f4f0, extra: { stripe: 0x1f5fa8 }, vmax: 160, accel: 3.8, grip: 0.92, tough: 0.58, fuel: 1.1, role: 'bus', paxCap: 10 },
    { kind: 'pickup', vmax: 190, accel: 4.8, grip: 0.84, tough: 0.42, fuel: 1.2, role: 'tough' },
    { kind: 'sports', vmax: 290, accel: 7.8, grip: 1.25, tough: 1.4, fuel: 1.5, role: 'weave' },
    { kind: 'f1', fixedColor: 0xd40000, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'LA Love', 'Go Dodgers', 'Surf\'s Up', 'Stay Gold', 'Westside', 'City of Angels'],
  walk: {
    bump: ['Dude, watch it!', 'Whoa, easy!', 'Seriously?', 'Hey, look where you\'re going!', 'Not cool, man!'],
    kid: ['Sorry!', 'Oops!', 'Hehe!'],
    vendor: ['Street tacos! Tacos!', 'Elote, elote!', 'Ice cold water!', 'Bacon wrapped hot dogs!'],
    cart: { body: 0xe8e2d6, goods: 0xe0b040, shade: 0x1f8fa8 }, bin: 0x3a4a5a
  },
  barks: {
    honk: ['Come on, move!', 'It\'s green, buddy!', 'Let\'s go, let\'s go!', 'Get off your phone!', 'Pick a lane!'],
    cut: ['Whoa, dude!', 'Nice moves!', 'You crazy?', 'Smooth!', 'Easy there, Fast and Furious!'],
    pax: ['Drop me at the pier, please', 'Hollywood and Highland, thanks', 'Are we close?', 'Thanks, have a good one!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb3261e, 0x1f4e9c, 0x2e4a3a, 0x5a5f66, 0xe8a020],
  traffic: [
    { kind: 'sedan', colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0x5a5f66, 0xb3261e], speed: [85, 120], wild: 0.5 },
    { kind: 'sedan', colors: [0xf4f3ef, 0x2c4a7a, 0x141414], speed: [85, 115] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0x2e3a4a, 0x6e1a22], speed: [85, 120] },
    { kind: 'pickup', colors: [0xf4f3ef, 0x141414, 0xb3261e, 0x2c4a7a, 0x9aa0a6], speed: [80, 115], wild: 0.4 },
    { kind: 'hatch', colors: [0xf4f3ef, 0x8ac0d0, 0xb3261e], speed: [80, 110] },
    { kind: 'sports', colors: [0xf2c400, 0xb3261e, 0x141414, 0xf4f3ef], speed: [95, 130], wild: 0.7 },
    { kind: 'taxi', colors: [0xf2c12e], extra: { badge: 0x1d1f22 }, speed: [85, 115] },
    // Metro buses
    { kind: 'bus', colors: [0xd8a020, 0xe8e2d6], extra: { stripe: 0xb3261e }, speed: [65, 90] },
    { kind: 'truck', colors: [0xf4f3ef, 0xb3261e, 0x2b5b8f, 0x141414], extra: { cargo: 0xe2ddd2 }, speed: [70, 95] }
  ],
  flag(g, w, h) {
    // thirteen red and white stripes, with the blue corner and its stars
    const s = h / 13;
    for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, k * s, w, s + 0.5); }
    g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.4, s * 7);
    g.fillStyle = '#ffffff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(w * 0.4 * (c + 0.5) / 6, s * 7 * (r + 0.5) / 5, Math.max(1, h * 0.018), 0, Math.PI * 2); g.fill(); }
  },
  drawPlate(g, w, h, text) {
    // a California plate: dark blue letters on white, with the state name in red script along the top
    g.fillStyle = '#f8f8f6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a2a5a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#c8102e'; g.textAlign = 'center'; g.font = 'italic bold 30px serif'; g.fillText('California', w / 2, 36);
    g.fillStyle = '#1a2a5a'; const t = String(text).toUpperCase();
    let z = 76; g.font = `bold ${z}px sans-serif`; while (z > 36 && g.measureText(t).width > w - 60) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h / 2 + z * 0.5);
  },
  look: {
    clouds: 0.15, cloudColor: '#fbf4ea', exposure: 1.1, night: 0, fog: '#dccbb0', fogNear: 700, fogFar: 7000, skyTop: '#4a92d8', sunGlow: '#ffe2a8',
    skyLight: 0xe2ecf4, groundLight: 0x9a8a68, hemi: 1.1, sunColor: 0xfff0d0, sun: 2.2, sunDir: [-0.6, 0.6, 0.2],
    winLit: '#ffd58a', winGlass: '#3e4f60', windows: { floor: 3.5, bay: 3.2, size: 0.5 },
    sea: '#2f7aa8', sand: '#e8d6a8',
    pixelPalette: ['#1c1a17', '#2a2622', '#4a3a2c', '#7a5a3a', '#e6b88a', '#f0c8a8', '#f2e6cc', '#f8f4ea', '#d8e4e0', '#bfe0e8', '#e8d6a8', '#c9b79a',
      '#4a92d8', '#7ab0e0', '#b0d0ec', '#dccbb0', '#5f8fb0', '#8fb3c9', '#4f6f84', '#4f6b33', '#6f8f45', '#9aa060', '#2f7aa8',
      '#b22234', '#3c3b6e', '#f2c12e', '#ffffff', '#5a5f66', '#9aa0a6', '#ff8a5a'],
    ground: ['#9a9a60', '#b0a070', '#8a8478'], asphalt: '#55565a', median: '#9a9a80', lineEdge: '#f2f2ee', lineLane: '#f2f2f2', lineMedian: '#f2d23a',
    paving: '#d2c8b4', kerb: ['#d8d4cc', '#b8b4ac'], barrier: 0xcfc8b8, pole: 0x8a8f96, tanks: [0x2a2a2a, 0x8a8f96],
    treeDark: 0x2f4a2a, treeLight: 0x6a8a3a, roofs: [0xb5654a, 0xc98a5a, 0x9a4a32],
    signColor: '#0a6b3a', warnColor: '#e0a800', radarColor: 0xdedede,
    miniRoad: '#f2ead8', miniDot: '#f2a040', miniDest: '#ff5a4a', miniMe: '#ffffff'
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
  card: { color: '#d4621a', dark: '#ffae70' },
  page: {
    tokens: {
      ground: '#ecdcc0', ink: '#241a10', muted: '#6a5a44', panel: 'rgba(252,247,236,0.94)', 'panel-solid': '#fcf7ec', chip: '#f2e4c8',
      line: '#e2d0ac', accent: '#c4561a', 'on-accent': '#ffffff', hud: 'rgba(30,22,14,0.84)', 'hud-ink': '#fdf8ee', 'accent-hud': '#ffb27a',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(180deg,#b22234 0 15%,#ffffff 15% 30%,#b22234 30% 45%,#ffffff 45% 60%,#3c3b6e 60%)'
    }
  }
};
