window.CITY = {
  id: 'havana', order: 106, region: 'americas', seed: 97, hills: false, lanes: 3, limit: 60, tolerance: 10,
  // Cuba drives on the right; road signs are in Spanish
  signs: 'es',
  // speeding fines grow with how far over you are: [km/h over, pesos]; a crash is fined as dangerous driving
  fines: { radar: [[10, 300], [20, 600], [30, 1000]], crash: 1000 }, tripHop: 3,
  // fares count the same in every city; this turns them into Cuban pesos for the screen
  fareMul: 100,
  origin: [23.135, -82.375],
  weather: 'rain', // a sudden tropical shower
  horn: [349, 440],
  // the car radio: son with a trumpet over the clave, son on the piano, and reggaeton
  radio: [
    { seed: 7111, bpm: 104, rhythm: 'son', maqam: 'major', root: 146.83, lead: 'trumpet', swing: 0.08, chord2: 4 },
    { seed: 7222, bpm: 96, rhythm: 'son', maqam: 'mixo', root: 130.81, lead: 'piano', swing: 0.06, chord2: 5 },
    { seed: 7333, bpm: 92, rhythm: 'dembow', maqam: 'minor', root: 110, lead: 'synth', ghost: 0.2, chord2: 3 }
  ],
  defaultPlate: 'P 357 219',
  route: [
    [23.1410, -82.3505, 'old'], [23.1440, -82.3580, 'malecon'], [23.1430, -82.3680, 'malecon'], [23.1425, -82.3780, 'malecon'],
    [23.1430, -82.3880, 'malecon'], [23.1440, -82.3990, 'malecon'], [23.1390, -82.4130, 'vedado'], [23.1270, -82.4080, 'vedado'],
    [23.1230, -82.3960, 'vedado'], [23.1225, -82.3880, 'plaza'], [23.1270, -82.3760, 'centro'], [23.1310, -82.3660, 'centro'],
    [23.1345, -82.3590, 'old'], [23.1380, -82.3540, 'old']
  ],
  // the Florida Straits along the Malecón to the north, then the harbour channel east of Old Havana
  coast: [[23.1360, -82.4250], [23.1420, -82.4100], [23.1455, -82.3990], [23.1452, -82.3880], [23.1445, -82.3780], [23.1452, -82.3680],
    [23.1465, -82.3580], [23.1455, -82.3530], [23.1420, -82.3480], [23.1360, -82.3450], [23.1280, -82.3440], [23.1200, -82.3420]],
  verge: { width: 9, zones: ['malecon'] },
  defaultZone: 'centro',
  fill: { count: 14000, pad: 1300, zone: 'centro', yaw: 0.1 },
  zones: {
    // Old Havana: colonial houses in faded pastels, tall shuttered doors and iron balconies
    old: { rows: 4, w: [10, 16], d: [12, 18], h: [9, 16], setback: 6, rowGap: 18, jitter: 3, spacing: [10, 15],
      colors: [0xe8c86a, 0x7ec0c8, 0xe89a8a, 0xb8d89a, 0xf2e2b8, 0x9ab8e0, 0xe8a060], balcony: true, tree: 'palm', treeP: 0.15 },
    // the Malecón: a long row of sea-worn houses in pink, blue and yellow, salt on the walls, the sea wall in front
    malecon: { rows: 3, w: [12, 18], d: [12, 18], h: [10, 20], setback: 12, rowGap: 22, jitter: 3, spacing: [12, 18],
      colors: [0xe8a0a0, 0x8ac8d0, 0xf0d878, 0xb8d8a0, 0xd8b8e0, 0xf2e8d0], balcony: true, tree: 'palm', treeP: 0.5 },
    // Centro: tight streets of three floor blocks with columns along the pavement, washing on the balconies
    centro: { rows: 4, w: [10, 16], d: [12, 18], h: [10, 18], setback: 6, rowGap: 18, jitter: 4, spacing: [10, 16], skew: 0.05,
      colors: [0xd8c8a8, 0xc8b0a0, 0xa8c8c0, 0xe0b890, 0xb8b0a0, 0xd0d8b8], balcony: true, tree: 'palm', treeP: 0.2 },
    // Vedado: the 1950s city, white villas and modern blocks under big trees
    vedado: { rows: 3, w: [14, 22], d: [14, 20], h: [10, 30], setback: 12, rowGap: 28, jitter: 6, spacing: [18, 28],
      colors: [0xf2f0ea, 0xe8e2d6, 0xd8e8e0, 0xf0e0c8, 0xc8d8e0], balcony: true, tallP: 0.15, tw: [18, 24], th: [40, 70],
      tallColors: [0xf2f0ea, 0xe8e2d6], tree: ['palm', 'olive'], treeP: 0.7 },
    // round the Plaza de la Revolución: wide open ground and the big government blocks
    plaza: { rows: 2, w: [30, 50], d: [20, 30], h: [14, 30], setback: 30, rowGap: 50, jitter: 6, spacing: [50, 80],
      colors: [0xe0dcd0, 0xd0ccc0], tree: 'palm', treeP: 0.6 }
  },
  radars: [0.1, 0.34, 0.58, 0.8],
  bumps: [0.24, 0.46, 0.7, 0.92],
  landmarks: [
    { lat: 23.1352, lon: -82.3594, build: 'capitolio', clear: 90, view: 220 },
    { lat: 23.1398, lon: -82.3530, build: 'cathedral', clear: 50, view: 160 },
    { lat: 23.1500, lon: -82.3565, build: 'morro', clear: 40, view: 300, sea: true },
    { lat: 23.1420, lon: -82.3878, build: 'hotelNacional', clear: 80, view: 220 },
    { lat: 23.1414, lon: -82.3770, build: 'habanaLibre', clear: 60, view: 240 },
    { lat: 23.1222, lon: -82.3858, build: 'plazaRevolucion', clear: 90, view: 260 },
    { lat: 23.1420, lon: -82.3945, build: 'focsa', clear: 50, view: 240 },
    { lat: 23.1300, lon: -82.3720, build: 'universidad', clear: 60, view: 180 }
  ],
  kids: ['capitolio', 'morro', 'plazaRevolucion'],
  // the cars you see most on Havana roads
  cars: [
    { kind: 'classic', fixedColor: 0xe83e8c, extra: { roof: 0xf4f2ea }, vmax: 150, accel: 3.6, grip: 0.92, tough: 0.6, fuel: 1.3, role: 'vip' },
    { kind: 'classic', fixedColor: 0x1fa2d9, extra: { roof: 0xf4f2ea }, vmax: 140, accel: 3.4, grip: 0.95, tough: 0.8, fuel: 1.2, role: 'taxi', paxCap: 5 },
    { kind: 'rickshaw', fixedColor: 0xf2c400, extra: { roof: 0xf2c400 }, vmax: 80, accel: 3.4, grip: 0.95, tough: 0.7, fuel: 0.45, role: 'weave' },
    { kind: 'sedan', fixedColor: 0xf4f2ea, vmax: 140, accel: 3.4, grip: 0.95, tough: 0.42, fuel: 0.9, role: 'tough' },
    { kind: 'coaster', fixedColor: 0x1f4e9c, extra: { stripe: 0xf4f4f0 }, vmax: 110, accel: 3.0, grip: 0.9, tough: 0.5, fuel: 1.2, role: 'bus', paxCap: 20 },
    { kind: 'f1', fixedColor: 0x002a8f, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'Viva Cuba', 'La Habana', 'Asere qué bolá', 'Dale', 'Taxi', 'Cuba libre'],
  walk: {
    bump: ['¡Oye, mira por dónde vas!', '¿Estás ciego?', '¡Despacio, asere!', '¿Qué haces, chico?', '¡Cuidado!'],
    kid: ['¡Perdón, señor!', '¡Disculpe!', '¡Ji ji!'],
    vendor: ['¡Maní! ¡Maní tostado!', '¡Guarapo fresco!', '¡Café cubano!', '¡Coco frío!'],
    cart: { body: 0x1fa2d9, goods: 0xe0a030, shade: 0xc8102e }, bin: 0x4f5f6f
  },
  barks: {
    honk: ['¡Dale, asere, muévete!', '¡Apúrate, chico!', '¡Échate a un lado!', '¡Abre paso!', '¿Te dormiste?'],
    cut: ['¡Qué clase de chofer!', '¡Tremendo!', '¡Ay, mi madre!', '¡Eso es!', '¡Otra más!'],
    pax: ['¿Va para el Vedado?', 'Déjeme en el Capitolio', '¿Cuánto hasta la Plaza?', '¡Gracias, chofer!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0xb9bec4, 0xc8102e, 0x1f4e9c, 0x2e6b4a, 0x8a6a44],
  traffic: [
    // old American cars in every colour, Ladas, yellow coco-taxis, and the blue city buses
    { kind: 'classic', colors: [0xe83e8c, 0x1fa2d9, 0xf2c400, 0xc8102e, 0x2ea05a, 0xf4f2ea, 0xe86a1a], extra: { roof: 0xf4f2ea }, speed: [45, 65] },
    { kind: 'classic', colors: [0x6a3aa0, 0x1f4e9c, 0xc8102e, 0x1fa2d9, 0x9a9aa0], speed: [45, 65] },
    { kind: 'sedan', colors: [0xf4f3ef, 0xb9bec4, 0x6e1a22, 0x1f4e9c, 0x2e6b4a], speed: [45, 70] },
    { kind: 'rickshaw', colors: [0xf2c400], extra: { roof: 0xf2c400 }, speed: [35, 50], wild: 0.4 },
    { kind: 'hatch', colors: [0xf4f3ef, 0xb9bec4, 0xc8102e], speed: [50, 70] },
    { kind: 'van', colors: [0xf4f4f0, 0xd8dce0], speed: [45, 65] },
    { kind: 'bus', colors: [0x1f4e9c, 0xf4f4f0], extra: { stripe: 0xc8102e }, speed: [35, 55] },
    { kind: 'truck', colors: [0x2e6b4a, 0x8a6a44, 0x9aa0a6], extra: { cargo: 0xc8a478 }, speed: [35, 55] }
  ],
  flag(g, w, h) {
    // five stripes of blue and white, a red triangle at the pole with a white star
    const b = h / 5; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#fff' : '#002a8f'; g.fillRect(0, k * b, w, b); }
    g.fillStyle = '#cf142b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 0.87, h / 2); g.lineTo(0, h); g.fill();
    const cx = h * 0.29, cy = h / 2, r = h * 0.15; g.fillStyle = '#fff'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.4 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill();
  },
  drawPlate(g, w, h, text) {
    // a Cuban private plate: black letters on yellow, CUBA across the top
    g.fillStyle = '#f2d23a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.font = 'bold 22px sans-serif'; g.fillText('CUBA', w / 2, 30);
    const t = String(text).toUpperCase(); let z = 64; g.font = `bold ${z}px sans-serif`; while (z > 30 && g.measureText(t).width > w - 40) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h - 18);
  },
  look: {
    clouds: 0.6, cloudColor: '#e8ecf0', exposure: 1.02, night: 0, fog: '#c8d4d8', fogNear: 500, fogFar: 5500, skyTop: '#5f86b0', sunGlow: '#ffe6c0',
    skyLight: 0xd0dce6, groundLight: 0x7a7a5a, hemi: 1.15, sunColor: 0xfff0d8, sun: 1.8, sunDir: [-0.5, 0.65, 0.4],
    winLit: '#ffd58a', winGlass: '#3e4f60', windows: { floor: 3.2, bay: 2.8, size: 0.5 },
    pixelPalette: ['#1c1a17', '#1e1f24', '#36373d', '#2c2620', '#5a5652', '#7a6a4e', '#b89a70', '#cdb48a', '#d8c4a0', '#e8d8c0', '#f4f0e6', '#cfc6b4', '#9a907e', '#6b6560',
      '#5f86b0', '#7ea6d0', '#a8c3dc', '#c4ccd0', '#3e4f60', '#5f8fb0', '#8fa9bf', '#3f6b2f', '#5f8a3a', '#7aa04a', '#2d6a80', '#1f5068',
      '#2a2a30', '#45454e', '#6b6b72', '#9a9aa0', '#c4c4c2', '#e2e1dc', '#f2dcc8', '#d8e4dc',
      '#161616', '#f2c400', '#c8102e', '#ff9933', '#138808', '#000080', '#f2e6c8', '#e83e8c'],
    ground: ['#6f8a4a', '#86a05a', '#7d6a4e'], sand: '#d8c49a', sea: '#2a7a9a', asphalt: '#4a4b50', median: '#7d8a5a', lineEdge: '#f2e7a0', lineLane: '#f2f2f2',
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
  card: { color: '#002a8f', dark: '#8ab0ff' },
  page: {
    tokens: {
      ground: '#cfd4c4', ink: '#1d2014', muted: '#5a614b', panel: 'rgba(246,244,236,0.94)', 'panel-solid': '#f8f6ee', chip: '#e6e4d6',
      line: '#d2d0c0', accent: '#1f4e9c', 'on-accent': '#ffffff', hud: 'rgba(18,20,22,0.84)', 'hud-ink': '#f7f6ee', 'accent-hud': '#8ab0ff',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#cf142b 0 20%,#002a8f 20% 40%,#fff 40% 60%,#002a8f 60% 80%,#fff 80%)'
    }
  }
};
