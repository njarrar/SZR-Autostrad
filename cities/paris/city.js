window.CITY = {
  id: 'paris', order: 300, region: 'europe', seed: 71, hills: true, lanes: 3, limit: 70, tolerance: 10,
  // France drives on the right; road signs show the French names
  signs: 'en',
  // speed camera fines in euros: [km/h over, €]; a crash is fined like running a red light
  fines: { radar: [[10, 68], [20, 135], [50, 1500]], crash: 135 }, tripHop: 3,
  origin: [48.86, 2.31],
  weather: 'rain', // a grey November drizzle
  horn: [415, 523],
  // the car radio: accordion musette, French house, and a jazz piano from a Left Bank cellar
  radio: [
    { seed: 3111, bpm: 160, rhythm: 'musette', maqam: 'minor', root: 196, lead: 'accordion', chord2: 4 },
    { seed: 3222, bpm: 122, rhythm: 'house', maqam: 'dorian', root: 110, lead: 'synth', riq: true, chord2: 3 },
    { seed: 3333, bpm: 112, rhythm: 'swing', maqam: 'dorian', root: 146.83, lead: 'piano', swing: 0.16, ghost: 0.1, chord2: 4 }
  ],
  defaultPlate: 'GA-752-PR',
  route: [
    [48.8608, 2.3400, 'haus'], [48.8640, 2.3290, 'haus'], [48.8668, 2.3150, 'grand'], [48.8705, 2.3050, 'grand'],
    [48.8735, 2.2980, 'grand'], [48.8770, 2.2870, 'haus'], [48.8820, 2.2720, 'leafy'], [48.8870, 2.2560, 'leafy'],
    [48.8905, 2.2440, 'tower'], [48.8880, 2.2320, 'tower'], [48.8790, 2.2350, 'bois'], [48.8680, 2.2480, 'bois'],
    [48.8590, 2.2650, 'leafy'], [48.8570, 2.2800, 'haus'], [48.8605, 2.2900, 'haus'], [48.8575, 2.3010, 'grand'],
    [48.8565, 2.3110, 'grand'], [48.8490, 2.3170, 'haus'], [48.8435, 2.3235, 'haus'], [48.8455, 2.3370, 'haus'],
    [48.8505, 2.3460, 'haus'], [48.8515, 2.3560, 'haus'], [48.8528, 2.3670, 'haus'], [48.8600, 2.3700, 'haus'],
    [48.8700, 2.3680, 'haus'], [48.8800, 2.3600, 'butte'], [48.8832, 2.3480, 'butte'], [48.8830, 2.3360, 'butte'],
    [48.8780, 2.3300, 'haus'], [48.8715, 2.3330, 'haus'], [48.8650, 2.3370, 'haus']
  ],
  verge: { width: 10, zones: ['grand'] },
  fill: { count: 16000, pad: 1300, zone: 'haus', yaw: 0.1 },
  defaultZone: 'haus',
  zones: {
    // Haussmann blocks: six floors of cream stone, iron balconies, and grey zinc roofs with dormers
    haus: { rows: 4, w: [16, 24], d: [14, 20], h: [18, 22], setback: 9, rowGap: 22, jitter: 2, spacing: [17, 23],
      colors: [0xefe6d2, 0xe8dcc2, 0xf2ecdc, 0xe2d4b8, 0xeae0cc], balcony: true, mansard: true, tree: 'olive', treeP: 0.55 },
    // the grand avenues: the same stone fronts set back behind wide pavements and rows of plane trees
    grand: { rows: 3, w: [20, 28], d: [16, 22], h: [20, 24], setback: 16, rowGap: 26, jitter: 2, spacing: [22, 28],
      colors: [0xf2ecdc, 0xefe6d2, 0xe8dcc2], balcony: true, mansard: true, tree: 'olive', treeP: 0.95 },
    // Neuilly and the 16th: quieter stone and brick blocks behind trees
    leafy: { rows: 3, w: [14, 20], d: [12, 18], h: [14, 20], setback: 12, rowGap: 24, jitter: 5, spacing: [20, 30],
      colors: [0xefe6d2, 0xd9b8a0, 0xe8dcc2, 0xc99a7a], balcony: true, mansard: true, tree: ['olive', 'olive', 'cypress'], treeP: 0.8 },
    // La Défense: glass towers behind the old city
    tower: { rows: 3, w: [20, 30], d: [18, 26], h: [24, 50], setback: 14, rowGap: 40, jitter: 6, spacing: [30, 46],
      colors: [0xd8dde2, 0x9ab0c0, 0xc4ccd2], tallP: 0.6, tw: [24, 34], th: [90, 200], crown: true, curtain: true,
      shapes: ['box', 'box', 'round', 'taper'], tallColors: [0x6f93ad, 0x9ab8cf, 0x4f6f84, 0xb8c6d0, 0x7d98ad], tree: 'olive', treeP: 0.3 },
    // the Bois de Boulogne: woods on both sides
    bois: { rows: 1, w: [8, 12], d: [8, 12], h: [5, 8], setback: 50, rowGap: 40, jitter: 20, spacing: [60, 110],
      colors: [0xefe6d2, 0xe2d4b8], tree: ['olive', 'cypress', 'olive'], treeP: 1 },
    // Montmartre: lower, older houses in pale colours up the hill
    butte: { rows: 4, w: [12, 18], d: [12, 16], h: [12, 18], setback: 8, rowGap: 20, jitter: 4, spacing: [15, 22], skew: 0.08,
      colors: [0xf2ecdc, 0xe9d7c0, 0xefe2c8, 0xdcc8b0, 0xe8e0d4], balcony: true, mansard: true, tree: 'olive', treeP: 0.4 }
  },
  radars: [0.12, 0.34, 0.56, 0.8],
  bumps: [0.47, 0.9],
  landmarks: [
    { lat: 48.8611, lon: 2.3364, build: 'louvre', clear: 70, view: 200, sign: 'Louvre' },
    { lat: 48.8738, lon: 2.2950, build: 'arcTriomphe', clear: 60, view: 220, sign: 'Arc de Triomphe' },
    { lat: 48.8925, lon: 2.2361, build: 'grandeArche', clear: 90, view: 260, sign: 'La Défense' },
    { lat: 48.8584, lon: 2.2945, build: 'eiffel', clear: 90, view: 320, sign: 'Tour Eiffel' },
    { lat: 48.8550, lon: 2.3125, build: 'invalides', clear: 80, view: 220, sign: 'Invalides' },
    { lat: 48.8421, lon: 2.3219, build: 'montparnasse', clear: 70, view: 260, sign: 'Montparnasse' },
    { lat: 48.8530, lon: 2.3499, build: 'notreDame', clear: 70, view: 220, sign: 'Notre-Dame' },
    { lat: 48.8532, lon: 2.3692, build: 'bastille', clear: 40, view: 180, sign: 'Bastille' },
    { lat: 48.8867, lon: 2.3431, build: 'sacreCoeur', clear: 80, view: 300, sign: 'Sacré-Cœur' },
    { lat: 48.8720, lon: 2.3316, build: 'opera', clear: 50, view: 180, sign: 'Opéra' }
  ],
  kids: ['eiffel', 'arcTriomphe', 'sacreCoeur'],
  cars: [
    { kind: 'hatch', vmax: 190, accel: 4.6, grip: 1.2, tough: 1.2, fuel: 0.6, role: 'weave' },
    { kind: 'dtaxi', fixedColor: 0x1d1f22, extra: { roof: 0x1d1f22 }, vmax: 180, accel: 4.6, grip: 1.0, tough: 1.0, fuel: 0.7, role: 'taxi', paxCap: 4 },
    { kind: 'van', fixedColor: 0xf4f4f0, extra: { stripe: 0x00a88f }, vmax: 160, accel: 3.8, grip: 0.92, tough: 0.58, fuel: 1.0, role: 'bus', paxCap: 8 },
    { kind: 'suv', vmax: 200, accel: 5.0, grip: 0.9, tough: 0.55, fuel: 1.15, role: 'vip' },
    { kind: 'sports', fixedColor: 0x1f4e9c, vmax: 250, accel: 6.8, grip: 1.25, tough: 1.2, fuel: 1.3, role: 'sport' },
    { kind: 'f1', fixedColor: 0xd40000, vmax: 320, accel: 9.5, grip: 1.45, tough: 1.6, fuel: 1.8, role: 'race' }
  ],
  stickers: ['', 'Paris je t\'aime', 'Allez Paris!', 'Oh là là', 'Bon voyage', 'C\'est la vie', 'Vive le vélo'],
  walk: {
    bump: ['Pardon!', 'Faites attention!', 'Oh là là!', 'Mais regardez où vous allez!', 'Ça va pas, non?'],
    kid: ['Pardon monsieur!', 'Oups!', 'Hihi!'],
    vendor: ['Crêpes chaudes!', 'Marrons chauds!', 'Baguettes fraîches!', 'Glaces, glaces!'],
    cart: { body: 0x1f3f6b, goods: 0xe0b878, shade: 0xc8102e }, bin: 0x2f5a3a
  },
  barks: {
    honk: ['Allez, avance!', 'On n\'a pas toute la journée!', 'Bouge-toi!', 'C\'est vert, là!', 'Oh, réveille-toi!'],
    cut: ['Oh là là!', 'Quel chauffard!', 'Mais t\'es fou!', 'Bravo, champion!', 'Doucement!'],
    pax: ['Déposez-moi à la Tour Eiffel, s\'il vous plaît', 'Au Louvre, s\'il vous plaît', 'On arrive bientôt?', 'Merci, bonne journée!']
  },
  colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0x1f4e9c, 0x8c1c24, 0x2e4a3a, 0x5a5f66, 0xc8a979],
  traffic: [
    { kind: 'hatch', colors: [0xf4f3ef, 0x9aa0a6, 0x5a5f66, 0x141414, 0x1f4e9c, 0xb3261e], speed: [55, 85], wild: 0.4 },
    { kind: 'hatch', colors: [0xf4f3ef, 0xd9d4c4, 0x2c4a7a, 0xe8a020, 0x7a1f2b], speed: [55, 85] },
    { kind: 'sedan', colors: [0x141414, 0x5a5f66, 0xb9bec4, 0xf4f3ef, 0x2c3a4a], speed: [60, 90] },
    { kind: 'suv', colors: [0xf4f3ef, 0x141414, 0x9aa0a6, 0x2e3a4a], speed: [60, 90] },
    // Paris taxis: dark cars with the lit TAXI PARISIEN sign on the roof
    { kind: 'dtaxi', colors: [0x1d1f22, 0x2c3a4a, 0x5a5f66], extra: { roof: 0x1d1f22 }, speed: [60, 95], wild: 0.6 },
    { kind: 'van', colors: [0xf4f4f0, 0xf4f4f0, 0xd8dce0], speed: [50, 80] },
    { kind: 'sports', colors: [0x1f4e9c, 0xf4f3ef, 0x141414], speed: [70, 100], wild: 0.5 },
    // RATP buses: white and green with the light blue band
    { kind: 'bus', colors: [0xe8eef0, 0xdfe6e8], extra: { stripe: 0x00a88f }, speed: [45, 65] },
    { kind: 'truck', colors: [0xf4f3ef, 0x1f4e9c, 0x5a5f66], extra: { cargo: 0xe2ddd2 }, speed: [45, 65] }
  ],
  flag(g, w, h) {
    // blue, white and red, side by side
    g.fillStyle = '#002654'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#ffffff'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#ce1126'; g.fillRect(w * 2 / 3, 0, w / 3, h);
  },
  drawPlate(g, w, h, text) {
    // a French plate: black letters on white, the blue EU band with F on the left, and the blue band with 75 for Paris on the right
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#003399'; g.fillRect(6, 6, 46, h - 12); g.fillRect(w - 52, 6, 46, h - 12);
    g.fillStyle = '#ffcc00'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(29 + Math.cos(a) * 12 - 1.5, h * 0.36 + Math.sin(a) * 12 - 1.5, 3, 3); }
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('F', 29, h - 22); g.fillText('75', w - 29, h - 22);
    g.fillStyle = '#111'; const t = String(text).toUpperCase();
    let z = 86; g.font = `bold ${z}px sans-serif`; while (z > 40 && g.measureText(t).width > w - 130) { z -= 4; g.font = `bold ${z}px sans-serif`; }
    g.fillText(t, w / 2, h / 2 + z * 0.36);
  },
  look: {
    clouds: 0.7, cloudColor: '#eef0f2', exposure: 1.02, night: 0, fog: '#c8cfd6', fogNear: 500, fogFar: 5200, skyTop: '#5f8fc0', sunGlow: '#ffe8c0',
    skyLight: 0xd8e2ec, groundLight: 0x8a8070, hemi: 1.2, sunColor: 0xfff0d8, sun: 1.7, sunDir: [-0.4, 0.6, -0.5],
    winLit: '#ffd58a', winGlass: '#3a4654', windows: { floor: 3.4, bay: 2.6, size: 0.55 },
    mansard: [0x5d6670, 0x56606a, 0x6a737c, 0x4f5862],
    pixelPalette: ['#1c1a17', '#24272c', '#3a4654', '#4f5862', '#6a737c', '#8a8f96', '#b8b6b0', '#d9d4c4', '#e8dcc2', '#efe6d2', '#f4f1ea', '#e2d4b8',
      '#5f8fc0', '#7fa6cc', '#a8c2dc', '#c8cfd6', '#6f93ad', '#9ab8cf', '#4f6b33', '#6f8f45', '#8aa65a', '#b5654a', '#7a4a32',
      '#002654', '#ce1126', '#c8a24a', '#e5b83b', '#00a88f', '#2f5a3a', '#ffffff'],
    ground: ['#5f7f3e', '#7a8f55', '#8a8478'], asphalt: '#4a4b50', median: '#8a8478', lineEdge: '#f2f2ee', lineLane: '#f2f2f2', lineMedian: '#f2f2f2',
    paving: '#c4bca8', kerb: ['#b8b6b0', '#9a988f'], barrier: 0x2f5a3a, pole: 0x3a4a3e, tanks: [0x2a2a2a, 0x6a737c],
    treeDark: 0x2f4a2a, treeLight: 0x6a8a3a, roofs: [0x5d6670, 0x6a737c, 0xb5654a],
    signColor: '#1f4f9c', warnColor: '#c89a0a', radarColor: 0xdedede,
    miniRoad: '#e6ecf2', miniDot: '#6fb0d4', miniDest: '#ff5a4a', miniMe: '#ffffff'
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
  card: { color: '#1f4f9c', dark: '#8fb4ff' },
  page: {
    tokens: {
      ground: '#d6d8d4', ink: '#1a1d24', muted: '#585e68', panel: 'rgba(246,245,240,0.94)', 'panel-solid': '#f7f6f1', chip: '#e4e6ea',
      line: '#cfd3da', accent: '#1f4f9c', 'on-accent': '#ffffff', hud: 'rgba(18,22,30,0.84)', 'hud-ink': '#f5f6f8', 'accent-hud': '#9ec0ff',
      bad: '#c8102e', 'bad-hud': '#ff7575', good: '#127a3a', 'toast-good': '#127a3a', 'toast-bad': '#b5142b',
      flagbar: 'linear-gradient(90deg,#002654 0 33%,#ffffff 33% 67%,#ce1126 67%)'
    }
  }
};
