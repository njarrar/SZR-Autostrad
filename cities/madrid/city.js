window.CITY = {
  id: 'madrid', order: 301, region: 'europe', seed: 73, hills: true, lanes: 3, limit: 70, tolerance: 10,
  // Spain drives on the right; road signs show the Spanish names
  signs: 'es',
  // speed camera fines in euros, by how far over you are: [km/h over, €]; a crash is fined as reckless driving
  fines: { radar: [[10, 100], [30, 300], [40, 400], [50, 500], [60, 600]], crash: 200 }, tripHop: 3,
  origin: [40.44, -3.69],
  weather: 'dust', // a hot, hazy afternoon on the high plain
  horn: [440, 554],
  // the car radio: flamenco rumba guitar, Spanish pop, and a slow flamenco cante on the Phrygian scale
  radio: [
    { seed: 4111, bpm: 108, rhythm: 'rumba', maqam: 'hijaz', root: 164.81, lead: 'guitar', ghost: 0.12, chord2: 6 },
    { seed: 4222, bpm: 118, rhythm: 'pop', maqam: 'major', root: 196, lead: 'synth', chord2: 4 },
    { seed: 4333, bpm: 92, rhythm: 'rumba', maqam: 'kurd', root: 146.83, lead: 'oud', swing: 0.06, chord2: 6 }
  ],
  defaultPlate: '4821 LMB',
  route: [
    [40.4180, -3.7122, 'centro'], [40.4162, -3.7060, 'centro'], [40.4168, -3.7020, 'centro'], [40.4185, -3.6975, 'centro'],
    [40.4195, -3.6928, 'centro'], [40.4208, -3.6870, 'centro'], [40.4175, -3.6790, 'park'], [40.4110, -3.6765, 'mid'],
    [40.4050, -3.6830, 'mid'], [40.4035, -3.6880, 'mid'], [40.4010, -3.6760, 'mid'], [40.4110, -3.6660, 'mid'],
    [40.4250, -3.6620, 'mid'], [40.4400, -3.6660, 'mid'], [40.4560, -3.6720, 'mid'], [40.4700, -3.6770, 'tower'],
    [40.4785, -3.6850, 'tower'], [40.4740, -3.6890, 'tower'], [40.4675, -3.6898, 'tower'], [40.4580, -3.6905, 'mid'],
    [40.4530, -3.6905, 'mid'], [40.4470, -3.7000, 'mid'], [40.4410, -3.7110, 'mid'], [40.4350, -3.7180, 'mid'],
    [40.4290, -3.7160, 'centro'], [40.4240, -3.7135, 'centro']
  ],
  verge: { width: 10, zones: ['tower', 'park'] },
  fill: { count: 16000, pad: 1300, zone: 'mid', yaw: 0.15 },
  defaultZone: 'mid',
  zones: {
    // old Madrid: five and six floor blocks in ochre, cream and brick red, with iron balconies on every window
    centro: { rows: 4, w: [14, 22], d: [12, 18], h: [16, 22], setback: 8, rowGap: 22, jitter: 2, spacing: [16, 22],
      colors: [0xe8c890, 0xf0dcb0, 0xd9a070, 0xe8d8bc, 0xc98a5a, 0xf2e6cc], balcony: true, tree: 'olive', treeP: 0.35 },
    // the newer barrios: tall red brick and pale blocks of flats
    mid: { rows: 4, w: [16, 24], d: [14, 20], h: [18, 32], setback: 10, rowGap: 24, jitter: 4, spacing: [18, 26],
      colors: [0xb5654a, 0xc98a5a, 0xe8d8bc, 0xa9573f, 0xd9c4a0, 0xf0e6d6], balcony: true, tree: ['olive', 'cypress'], treeP: 0.5 },
    // the Castellana: glass offices and the towers at the north end
    tower: { rows: 3, w: [20, 28], d: [18, 24], h: [26, 50], setback: 14, rowGap: 38, jitter: 6, spacing: [28, 44],
      colors: [0xe8e0d0, 0x9ab0c0, 0xd8d0c0], tallP: 0.5, tw: [22, 32], th: [80, 180], crown: true, curtain: true,
      shapes: ['box', 'box', 'taper', 'round'], tallColors: [0x7d98ad, 0x9ab8cf, 0x5f7f99, 0xc2c8cc], tree: 'olive', treeP: 0.4 },
    // along the Retiro: the park railings and big old trees
    park: { rows: 1, w: [14, 20], d: [12, 16], h: [18, 24], setback: 40, rowGap: 30, jitter: 10, spacing: [40, 70],
      colors: [0xf0dcb0, 0xe8d8bc], balcony: true, tree: ['olive', 'cypress', 'olive'], treeP: 1 }
  },
  radars: [0.1, 0.36, 0.58, 0.82],
  bumps: [0.04, 0.93],
  landmarks: [
    { lat: 40.4180, lon: -3.7143, build: 'palacioReal', clear: 80, view: 220, sign: 'Palacio Real' },
    { lat: 40.4170, lon: -3.7035, build: 'puertaSol', clear: 30, view: 160, sign: 'Puerta del Sol' },
    { lat: 40.4193, lon: -3.6931, build: 'cibeles', clear: 40, view: 200, sign: 'Cibeles' },
    { lat: 40.4200, lon: -3.6885, build: 'puertaAlcala', clear: 30, view: 160, sign: 'Puerta de Alcalá' },
    { lat: 40.4140, lon: -3.6830, build: 'retiro', clear: 40, view: 200, sign: 'El Retiro' },
    { lat: 40.4066, lon: -3.6900, build: 'atocha', clear: 50, view: 180, sign: 'Atocha' },
    { lat: 40.4766, lon: -3.6880, build: 'cuatroTorres', clear: 80, view: 300, sign: 'Cuatro Torres' },
    { lat: 40.4668, lon: -3.6892, build: 'puertaEuropa', clear: 40, view: 220, sign: 'Plaza de Castilla' },
    { lat: 40.4531, lon: -3.6883, build: 'bernabeu', clear: 80, view: 240, sign: 'Bernabéu' },
    { lat: 40.4234, lon: -3.7122, build: 'plazaEspana', clear: 60, view: 220, sign: 'Plaza de España' }
  ],
  kids: ['palacioReal', 'bernabeu', 'retiro'],
  cars: [
    { kind: 'hatch', vmax: 190, accel: 4.6, grip: 1.2, tough: 1.2, fuel: 0.6, role: 'weave' },
    { kind: 'taxi', fixedColor: 0xf4f4f0, extra: { badge: 0xc8102e }, vmax: 180, accel: 4.6, grip: 1.0, tough: 1.0, fuel: 0.75, role: 'taxi', paxCap: 4 },
    { kind: 'coaster', fixedColor: 0x1f5fa8, extra: { stripe: 0xf4f4f0 }, vmax: 150, accel: 3.6, grip: 0.92, tough: 0.58, fuel: 1.05, role: 'bus', paxCap: 14 },
    { kind: 'suv', vmax: 200, accel: 5.0, grip: 0.88, tough: 0.55, fuel: 1.2, role: 'vip' },
    { kind: 'bmw', vmax: 240, accel: 6.2, grip: 1.18, tough: 1.15, fuel: 1.2, role: 'sport' },
    { kind: 'f1', fixedColor: 0xd40000, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'Hala Madrid', 'De Madrid al cielo', 'Olé', 'Vamos', 'Qué calor', 'Aúpa Atleti'],
  walk: {
    bump: ['¡Oye, mira por dónde vas!', '¡Perdona!', '¡Cuidado, hombre!', '¡Madre mía!', '¿Pero qué haces?'],
    kid: ['¡Perdón!', '¡Uy!', '¡Jiji!'],
    vendor: ['¡Churros calentitos!', '¡Bocata de calamares!', '¡Agua fresquita!', '¡Castañas asadas!'],
    cart: { body: 0xc8102e, goods: 0xe0b040, shade: 0xf2c400 }, bin: 0x2f5a3a
  },
  barks: {
    honk: ['¡Venga, tira!', '¡Que es para hoy!', '¡Arranca ya!', '¡Muévete, hombre!', '¡Que está verde!'],
    cut: ['¡Madre mía!', '¡Vaya tela!', '¡Ole tú!', '¡Pero qué haces!', '¡Qué crack!'],
    pax: ['Déjame en Sol, por favor', 'Al Bernabéu, que hay partido', '¿Falta mucho?', '¡Gracias, guapo!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb3261e, 0x1f4e9c, 0x2e4a3a, 0x5a5f66, 0xc8a979],
  traffic: [
    { kind: 'hatch', colors: [0xf4f3ef, 0x9aa0a6, 0xb3261e, 0x141414, 0x1f4e9c], speed: [60, 90], wild: 0.5 },
    { kind: 'sedan', colors: [0x141414, 0x5a5f66, 0xb9bec4, 0xf4f3ef], speed: [60, 95] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0x6e1a22], speed: [60, 95] },
    // Madrid taxis: white with the red band across the front door
    { kind: 'taxi', colors: [0xf4f4f0], extra: { badge: 0xc8102e }, speed: [60, 95], wild: 0.6 },
    { kind: 'taxi', colors: [0xf4f4f0], extra: { badge: 0xc8102e }, speed: [60, 95] },
    { kind: 'bmw', colors: [0x141414, 0xf4f3ef, 0x2c4a7a], speed: [70, 100], wild: 0.5 },
    { kind: 'van', colors: [0xf4f4f0, 0xd8dce0], speed: [55, 80] },
    // EMT city buses in blue
    { kind: 'bus', colors: [0x1f5fa8], extra: { stripe: 0xf4f4f0 }, speed: [45, 65] },
    { kind: 'truck', colors: [0xf4f3ef, 0xb3261e, 0x5a5f66], extra: { cargo: 0xe2ddd2 }, speed: [50, 70] }
  ],
  flag(g, w, h) {
    // red, a wide yellow band, red
    g.fillStyle = '#aa151b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1bf00'; g.fillRect(0, h / 4, w, h / 2);
    g.fillStyle = '#aa151b'; g.fillRect(w * 0.26, h * 0.36, w * 0.1, h * 0.28); g.fillStyle = '#c8a24a'; g.fillRect(w * 0.255, h * 0.32, w * 0.11, h * 0.05);
  },
  drawPlate(g, w, h, text) {
    // a Spanish plate: black letters on white, the blue EU band with E on the left
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#003399'; g.fillRect(6, 6, 46, h - 12);
    g.fillStyle = '#ffcc00'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(29 + Math.cos(a) * 12 - 1.5, h * 0.36 + Math.sin(a) * 12 - 1.5, 3, 3); }
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('E', 29, h - 22);
    g.fillStyle = '#111'; const t = String(text).toUpperCase();
    let z = 86; g.font = `bold ${z}px sans-serif`; while (z > 40 && g.measureText(t).width > w - 90) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2 + 22, h / 2 + z * 0.36);
  },
  look: {
    clouds: 0.25, cloudColor: '#fbf8f2', exposure: 1.08, night: 0, fog: '#d8d0c0', fogNear: 700, fogFar: 6500, skyTop: '#3f7fc8', sunGlow: '#fff0c0',
    skyLight: 0xdfe8f2, groundLight: 0x9a8a68, hemi: 1.1, sunColor: 0xfff2d6, sun: 2.1, sunDir: [-0.5, 0.75, -0.25],
    winLit: '#ffd58a', winGlass: '#3e4a56', windows: { floor: 3.3, bay: 2.8, size: 0.55 },
    pixelPalette: ['#1c1a17', '#2a2622', '#4a3a2c', '#7a4a32', '#a9573f', '#b5654a', '#c98a5a', '#d9a070', '#e8c890', '#f0dcb0', '#f2e6cc', '#f8f4ea',
      '#3f7fc8', '#6f9fd8', '#a8c6e6', '#d8d0c0', '#7d98ad', '#9ab8cf', '#5f7f99', '#4f6b33', '#6f8f45', '#9aa060', '#c4b47a',
      '#aa151b', '#f1bf00', '#c8a24a', '#1f5fa8', '#ffffff', '#5a5f66', '#9aa0a6'],
    ground: ['#a89a6a', '#b8a878', '#9a8a6a'], asphalt: '#4d4e52', median: '#9a8a6a', lineEdge: '#f2f2ee', lineLane: '#f2f2f2', lineMedian: '#f2f2f2',
    paving: '#d2c8b4', kerb: ['#c4bca8', '#a8a090'], barrier: 0xcfc8b8, pole: 0x6a6f74, tanks: [0x2a2a2a, 0x8a8f96],
    treeDark: 0x2f4a2a, treeLight: 0x6a8a3a, roofs: [0xb5654a, 0xa9573f, 0xc98a5a],
    signColor: '#1f4f9c', warnColor: '#c89a0a', radarColor: 0xdedede,
    miniRoad: '#f2ead8', miniDot: '#e8a040', miniDest: '#ff5a4a', miniMe: '#ffffff'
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
  card: { color: '#aa151b', dark: '#ff8a8a' },
  page: {
    tokens: {
      ground: '#e2d6bc', ink: '#24180e', muted: '#6a5a44', panel: 'rgba(250,245,234,0.94)', 'panel-solid': '#faf5ea', chip: '#efe4cc',
      line: '#ddd0b4', accent: '#aa151b', 'on-accent': '#ffffff', hud: 'rgba(30,20,12,0.84)', 'hud-ink': '#fbf6ec', 'accent-hud': '#ffb0a0',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(180deg,#aa151b 0 25%,#f1bf00 25% 75%,#aa151b 75%)'
    }
  }
};
