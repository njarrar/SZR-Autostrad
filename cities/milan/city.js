window.CITY = {
  id: 'milan', order: 302, region: 'europe', seed: 79, hills: false, lanes: 3, limit: 70, tolerance: 10,
  // Italy drives on the right; road signs show the Italian names
  signs: 'en',
  // speed camera fines in euros, by how far over you are: [km/h over, €]; a crash is fined as dangerous driving
  fines: { radar: [[10, 42], [15, 173], [40, 543], [60, 845]], crash: 173 }, tripHop: 3,
  origin: [45.47, 9.18],
  weather: 'rain', // the autumn fog and rain off the Po plain
  horn: [466, 587],
  // the car radio: Italian pop, Italo disco, and a mandolin on a Neapolitan song
  radio: [
    { seed: 5111, bpm: 116, rhythm: 'pop', maqam: 'major', root: 220, lead: 'piano', chord2: 5 },
    { seed: 5222, bpm: 124, rhythm: 'house', maqam: 'minor', root: 110, lead: 'synth', riq: true, chord2: 6 },
    { seed: 5333, bpm: 132, rhythm: 'fallahi', maqam: 'nahawand', root: 196, lead: 'qanun', chord2: 4 }
  ],
  defaultPlate: 'GM 482 MI',
  route: [
    [45.4645, 9.1960, 'centro'], [45.4672, 9.1915, 'centro'], [45.4700, 9.1850, 'centro'], [45.4728, 9.1800, 'centro'],
    [45.4765, 9.1745, 'centro'], [45.4790, 9.1660, 'mid'], [45.4785, 9.1585, 'tower'], [45.4800, 9.1450, 'mid'],
    [45.4795, 9.1290, 'mid'], [45.4720, 9.1250, 'mid'], [45.4620, 9.1320, 'mid'], [45.4530, 9.1460, 'mid'],
    [45.4500, 9.1620, 'centro'], [45.4510, 9.1740, 'centro'], [45.4480, 9.1860, 'mid'], [45.4445, 9.1990, 'mid'],
    [45.4480, 9.2110, 'mid'], [45.4580, 9.2140, 'mid'], [45.4700, 9.2110, 'mid'], [45.4820, 9.2060, 'tower'],
    [45.4845, 9.1985, 'tower'], [45.4832, 9.1925, 'tower'], [45.4770, 9.1935, 'centro'], [45.4700, 9.1975, 'centro']
  ],
  verge: { width: 9, zones: ['tower'] },
  fill: { count: 16000, pad: 1300, zone: 'mid', yaw: 0.05 },
  defaultZone: 'mid',
  zones: {
    // the old centre: palazzi in Milan yellow, ochre and rust with shutters and balconies
    centro: { rows: 4, w: [16, 24], d: [14, 20], h: [16, 22], setback: 8, rowGap: 22, jitter: 2, spacing: [16, 22],
      colors: [0xe8c87a, 0xd9a86a, 0xf0dcb0, 0xc9784a, 0xe8d8bc, 0xd98a5a], balcony: true, roof: false, tree: 'olive', treeP: 0.3 },
    // the post war blocks of flats, pale and tall
    mid: { rows: 4, w: [16, 24], d: [14, 20], h: [18, 30], setback: 10, rowGap: 24, jitter: 4, spacing: [18, 26],
      colors: [0xe8dcc4, 0xd9c4a0, 0xc9a882, 0xf0e6d6, 0xb5a48a, 0xd2b48c], balcony: true, tree: ['olive', 'cypress'], treeP: 0.45 },
    // Porta Nuova and CityLife: the new glass towers
    tower: { rows: 3, w: [20, 28], d: [18, 24], h: [26, 50], setback: 14, rowGap: 38, jitter: 6, spacing: [28, 44],
      colors: [0xe8e0d0, 0x9ab0c0, 0xd8d0c0], tallP: 0.5, tw: [22, 32], th: [80, 170], crown: true, curtain: true,
      shapes: ['box', 'round', 'taper'], tallColors: [0x7d98ad, 0x9ab8cf, 0x6f93ad, 0xc2c8cc], tree: 'olive', treeP: 0.5 }
  },
  radars: [0.1, 0.33, 0.55, 0.78],
  bumps: [0.03, 0.62],
  landmarks: [
    { lat: 45.4641, lon: 9.1919, build: 'duomo', clear: 70, view: 220, sign: 'Duomo' },
    { lat: 45.4674, lon: 9.1895, build: 'scala', clear: 40, view: 160, sign: 'La Scala' },
    { lat: 45.4705, lon: 9.1793, build: 'castello', clear: 70, view: 200, sign: 'Castello Sforzesco' },
    { lat: 45.4757, lon: 9.1725, build: 'arcoPace', clear: 40, view: 180, sign: 'Arco della Pace' },
    { lat: 45.4780, lon: 9.1555, build: 'cityLife', clear: 70, view: 280, sign: 'CityLife' },
    { lat: 45.4781, lon: 9.1240, build: 'sanSiro', clear: 80, view: 240, sign: 'San Siro' },
    { lat: 45.4520, lon: 9.1760, build: 'navigli', clear: 30, view: 180, sign: 'Navigli' },
    { lat: 45.4440, lon: 9.2050, build: 'prada', clear: 50, view: 200, sign: 'Fondazione Prada' },
    { lat: 45.4860, lon: 9.2040, build: 'centrale', clear: 60, view: 240, sign: 'Stazione Centrale' },
    { lat: 45.4855, lon: 9.1904, build: 'boscoVerticale', clear: 60, view: 260, sign: 'Porta Nuova' }
  ],
  kids: ['duomo', 'sanSiro', 'castello'],
  cars: [
    { kind: 'hatch', vmax: 180, accel: 4.2, grip: 1.25, tough: 1.25, fuel: 0.55, role: 'weave' },
    { kind: 'dtaxi', fixedColor: 0xf4f4f0, extra: { roof: 0xf4f4f0 }, vmax: 180, accel: 4.6, grip: 1.0, tough: 1.0, fuel: 0.7, role: 'taxi', paxCap: 4 },
    { kind: 'coaster', fixedColor: 0xf28a1d, extra: { stripe: 0xf4f4f0 }, vmax: 150, accel: 3.6, grip: 0.92, tough: 0.58, fuel: 1.05, role: 'bus', paxCap: 14 },
    { kind: 'bmw', vmax: 240, accel: 6.2, grip: 1.18, tough: 1.15, fuel: 1.2, role: 'sport' },
    { kind: 'sports', fixedColor: 0xd40000, vmax: 320, accel: 8.6, grip: 1.28, tough: 1.5, fuel: 1.55, role: 'weave' },
    { kind: 'f1', fixedColor: 0xd40000, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'Forza Milan', 'Forza Inter', 'Milano da bere', 'Dai!', 'Ciao bella', 'Andiamo'],
  walk: {
    bump: ['Ma dai, guarda dove vai!', 'Scusi!', 'Attenzione!', 'Mamma mia!', 'Ma che fai?'],
    kid: ['Scusa!', 'Ops!', 'Ihih!'],
    vendor: ['Panzerotti caldi!', 'Gelato, gelato!', 'Caldarroste!', 'Acqua fresca!'],
    cart: { body: 0x2e6b3a, goods: 0xe0b878, shade: 0xc8102e }, bin: 0x4a4f54
  },
  barks: {
    honk: ['Dai, muoviti!', 'È verde!', 'Andiamo, su!', 'Ma ti svegli?', 'Forza, che ho fretta!'],
    cut: ['Mamma mia!', 'Ma sei matto?', 'Che pilota!', 'Piano, piano!', 'Bravo, Schumacher!'],
    pax: ['Mi lasci in Duomo, per favore', 'A San Siro, c\'è la partita', 'Manca tanto?', 'Grazie mille!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb3261e, 0x1f4e9c, 0x2e4a3a, 0x5a5f66, 0xc8a979],
  traffic: [
    { kind: 'hatch', colors: [0xf4f3ef, 0x9aa0a6, 0xb3261e, 0x141414, 0x8ac0d0, 0xe8d8a0], speed: [55, 85], wild: 0.6 },
    { kind: 'hatch', colors: [0xf4f3ef, 0x5a5f66, 0x2c4a7a], speed: [55, 85] },
    { kind: 'sedan', colors: [0x141414, 0x5a5f66, 0xb9bec4, 0xf4f3ef], speed: [60, 90] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6], speed: [60, 90] },
    // Milan taxis are white
    { kind: 'dtaxi', colors: [0xf4f4f0], extra: { roof: 0xf4f4f0 }, speed: [60, 95], wild: 0.5 },
    { kind: 'bmw', colors: [0xb3261e, 0x141414, 0xf4f3ef, 0x2c4a7a], speed: [65, 100], wild: 0.6 },
    { kind: 'sports', colors: [0xd40000, 0xd40000, 0xf2c400], speed: [75, 110], wild: 0.7 },
    { kind: 'van', colors: [0xf4f4f0, 0xd8dce0], speed: [50, 80] },
    // ATM city buses
    { kind: 'bus', colors: [0xf4f4f0], extra: { stripe: 0xf28a1d }, speed: [45, 65] },
    { kind: 'truck', colors: [0xf4f3ef, 0x2e6b3a, 0x5a5f66], extra: { cargo: 0xe2ddd2 }, speed: [50, 70] }
  ],
  flag(g, w, h) {
    // green, white and red, side by side
    g.fillStyle = '#009246'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#ffffff'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#ce2b37'; g.fillRect(w * 2 / 3, 0, w / 3, h);
  },
  drawPlate(g, w, h, text) {
    // an Italian plate: black letters on white, the blue EU band with I on the left and a blue band on the right
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#003399'; g.fillRect(6, 6, 46, h - 12); g.fillRect(w - 52, 6, 46, h - 12);
    g.fillStyle = '#ffcc00'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(29 + Math.cos(a) * 12 - 1.5, h * 0.36 + Math.sin(a) * 12 - 1.5, 3, 3); }
    g.beginPath(); g.arc(w - 29, h * 0.38, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('I', 29, h - 22); g.font = 'bold 22px sans-serif'; g.fillText('MI', w - 29, h - 22);
    g.fillStyle = '#111'; const t = String(text).toUpperCase();
    let z = 86; g.font = `bold ${z}px sans-serif`; while (z > 40 && g.measureText(t).width > w - 130) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h / 2 + z * 0.36);
  },
  look: {
    clouds: 0.75, cloudColor: '#eceef0', exposure: 1.0, night: 0, fog: '#c8ccca', fogNear: 400, fogFar: 4600, skyTop: '#6f96c0', sunGlow: '#ffe6c0',
    skyLight: 0xd8e0e6, groundLight: 0x8a8070, hemi: 1.2, sunColor: 0xfff0d8, sun: 1.6, sunDir: [-0.45, 0.6, -0.4],
    winLit: '#ffd58a', winGlass: '#3e4a56', windows: { floor: 3.4, bay: 2.8, size: 0.55 },
    pixelPalette: ['#1c1a17', '#2a2622', '#4a3a2c', '#7a4a32', '#c9784a', '#d98a5a', '#d9a86a', '#e8c87a', '#f0dcb0', '#e8dcc4', '#f4f1ea', '#b5a48a',
      '#6f96c0', '#8fb0d0', '#b8cce0', '#c8ccca', '#7d98ad', '#9ab8cf', '#6f93ad', '#4f6b33', '#6f8f45', '#8aa65a', '#3f6a3a',
      '#009246', '#ce2b37', '#f28a1d', '#c8a24a', '#ffffff', '#5a5f66', '#9aa0a6'],
    ground: ['#6a8a45', '#7f9a55', '#8a8478'], asphalt: '#4a4b50', median: '#8a8478', lineEdge: '#f2f2ee', lineLane: '#f2f2f2', lineMedian: '#f2f2f2',
    paving: '#c4bca8', kerb: ['#c4c0b6', '#a8a49a'], barrier: 0xcfc8b8, pole: 0x6a6f74, tanks: [0x2a2a2a, 0x8a8f96],
    treeDark: 0x2f4a2a, treeLight: 0x6a8a3a, roofs: [0xb5654a, 0xa9573f, 0xc98a5a],
    signColor: '#1f4f9c', warnColor: '#c89a0a', radarColor: 0xdedede,
    miniRoad: '#eee6d6', miniDot: '#e8a040', miniDest: '#ff5a4a', miniMe: '#ffffff'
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
  card: { color: '#0b7a3e', dark: '#6fd49a' },
  page: {
    tokens: {
      ground: '#dcd6c6', ink: '#1c1a14', muted: '#5e5a4c', panel: 'rgba(248,246,238,0.94)', 'panel-solid': '#f8f6ee', chip: '#e8e4d6',
      line: '#d6d0bc', accent: '#0b7a3e', 'on-accent': '#ffffff', hud: 'rgba(20,22,18,0.84)', 'hud-ink': '#f7f6ee', 'accent-hud': '#8fe0b0',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#009246 0 33%,#ffffff 33% 67%,#ce2b37 67%)'
    }
  }
};
