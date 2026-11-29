// Pixel postcards: a small pixel picture of every landmark, drawn in code on a 96 by 64 grid with each city's own
// colours. The album shows them, and one slides in when you drive past a landmark. Every shape is filled pixel by
// pixel with no smoothing, so the pictures stay sharp when the page blows them up. A landmark you haven't passed yet
// shows as a dark shape against a dim sky.
const POSTCARD = (() => {
  const W = 96, H = 64, GY = 50; // GY: where the ground starts
  const PAL = {
    amman: {
      sky: ['#4a7fc0', '#6f9fcf', '#9fc0e0', '#cfdde8', '#e6dcc6'], sun: '#fff3c8', cloud: '#fbf7f0',
      far: ['#cbb995', '#b39f7b'], ground: ['#a89470', '#8b7a5b'], road: '#55545a', line: '#f2f2ee',
      stone: ['#fbf6ea', '#eee3cb', '#dac7a3', '#bea67f'], shade: '#9b8566', dark: '#3a3129', win: '#56636e',
      glass: ['#6e9bc0', '#88b0ce', '#5d82a0', '#c8d2dc'], gold: '#e5b83b', blue: '#1f6fb8', blue2: '#4a90d0',
      green: ['#7a9a4a', '#55722f'], water: '#2d96bd', foam: '#c8f0ff', white: '#ffffff', black: '#1c1a1f',
      red: '#c8102e', flag: '#007a3d', signs: ['#c8102e', '#007a3d', '#1f4e9c', '#f2a900'], tank: ['#1c1a1f', '#f4f4f4']
    },
    dubai: {
      sky: ['#26295a', '#41306a', '#743f76', '#c25e78', '#f0916f', '#ffb878'], sun: '#ffe2a0', cloud: '#f1b49a',
      far: ['#5b4569', '#7b5670'], ground: ['#c9a27a', '#a8825e'], road: '#3a3442', line: '#f2e6d0',
      stone: ['#f6ecd8', '#e8d6b4', '#cfb58c', '#b0966e'], shade: '#7a6050', dark: '#151724', win: '#ffd9a0',
      glass: ['#4f6f8f', '#7091b0', '#9ab8cf', '#2d3a4a'], gold: '#e5b548', silver: ['#f1f4f8', '#c8ced6', '#9aa4b0'],
      sea: ['#2f5f86', '#4a7aa0', '#e8a080'], green: ['#4f7a3e', '#2f5a3a'], white: '#fbf8f2', black: '#151724',
      red: '#ff3b30', glow: '#fde68a', sand: '#e8c99a'
    },
    riyadh: {
      sky: ['#5b8cc2', '#7ea6d0', '#a8c3dc', '#cfd5cf', '#e4d2ac'], sun: '#fff4d0', cloud: '#f6efe2',
      far: ['#d2bb92', '#bea47a'], ground: ['#d8bd8c', '#c1a271'], road: '#5a5652', line: '#f2eee4',
      mud: ['#dcb486', '#c9a072', '#a97e52', '#7c5530'], stone: ['#f2ede2', '#e2dccf', '#cfc5b0', '#b5aa92'],
      dark: '#2a221c', wood: '#5a3a1f', win: '#3e4f60', glass: ['#6f8fa8', '#8aa6bd', '#a9bccb', '#4f6f84'],
      gold: '#e5b548', teal: '#5f9fb8', green: ['#6f8f45', '#4f6b33'], white: '#f8f5ee', black: '#1e1a17',
      night: ['#151530', '#2a2350', '#4a2f66'], neon: ['#ff4fa3', '#4fd2ff', '#ffd36b', '#7cff8a', '#b06bff']
    },
    nairobi: {
      sky: ['#4f86c0', '#7aa6d0', '#a8c6e0', '#c9d6dc', '#dfe6e0'], sun: '#fff4d0', cloud: '#f4f6f8',
      far: ['#9aa7a8', '#7f8f92'], ground: ['#6f9a3e', '#5a7f32'], road: '#4d4e52', line: '#f2f2ee',
      stone: ['#f4f1ea', '#e2dccf', '#cfc6b4', '#9a907e'], terra: ['#a4593a', '#7a4a32'], dark: '#2c2620', win: '#3e4f60',
      glass: ['#6f93ad', '#8fa9bf', '#4f7f8f', '#a9bccb'], green: ['#6f9a3e', '#4f6b33'], water: '#3f86a8', foam: '#c8e8f0',
      white: '#ffffff', black: '#1c1a17', red: '#bb0000', kgreen: '#006600', bronze: '#5e4a2c', savanna: ['#b9a65c', '#9a8a48'],
      thatch: ['#c9a55a', '#9a7a3a'], wood: '#6b5236', grey: '#8a8580', jac: ['#8a6fc0', '#6a4fa0'], leaf: '#5f8a3a'
    },
    johannesburg: {
      sky: ['#3f7fc8', '#6f9fd8', '#a8c6e6', '#d6dbd2', '#e6e2d0'], sun: '#fff4d0', cloud: '#f6f6f2',
      far: ['#a8a29a', '#8f8a82'], ground: ['#9aa060', '#7a8f45'], road: '#47484c', line: '#f2d23a',
      stone: ['#f4efe4', '#e2dccf', '#c4bca8', '#8a8478'], brown: ['#8a7d6c', '#6f6457', '#5f564c'], dark: '#2c2620', win: '#3e4f60',
      glass: ['#6f8fa8', '#9ab0c0', '#4f6f84', '#c2c8cc'], green: ['#007a4d', '#4f6b33'], white: '#ffffff', black: '#1c1a17',
      red: '#de3831', gold: '#ffb612', blue: '#002395', bronze: '#4a3a26', sand: '#b8a98c', rail: ['#7a6e62', '#5a5048'],
      paint1: ['#1f4e9c', '#f2a900', '#c8102e', '#ffffff', '#2e8b57', '#f26b1d'], paint2: ['#e83e8c', '#f2c418', '#1fa2d9', '#ffffff', '#6a3fa0', '#f26b1d'],
      earth: ['#b5652e', '#8f4a22', '#c98a45', '#6e3a1a', '#d9a35a'], fire: '#ff7a1a', dump: ['#d9c27a', '#c4a862', '#efe0a0'],
      jac: ['#8a6fc0', '#6a4fa0'], leaf: '#6a8a3a', roofs: ['#8b3a2b', '#4a4d52', '#9aa0a6', '#b5654a'], houses: ['#b5654a', '#d9c4a0', '#e8e2d6', '#6fb0d0', '#f2c418', '#8fc06a']
    },
    karachi: {
      sky: ['#5b8cc2', '#7ea6d0', '#a8c3dc', '#d6d6cc', '#e8dcc0'], sun: '#fff4d0', cloud: '#f6f2ea',
      far: ['#c9bba0', '#b3a588'], ground: ['#c9b48a', '#b3a078'], road: '#505156', line: '#f2f2ee',
      stone: ['#f6f4ee', '#e8e2d4', '#cfc6b4', '#9a907e'], shade: '#5a6470', dark: '#3a3129', win: '#3e4f60',
      glass: ['#7fa9c8', '#9ab8cc', '#5f8fb0', '#c8d4dc'], green: ['#6f9a3e', '#4f6b33'], white: '#ffffff', black: '#1c1a17',
      sand: ['#d8bc88', '#b89c70'], roof: '#8a7058', pink: ['#d89a7e', '#e8b8a0', '#a86a50'], wood: '#5a4632', red: '#c8102e',
      sea: ['#1f5f7a', '#2d7a9a'], foam: '#d8f0f4', camel: '#c49a62', awn: ['#c8102e', '#f2c400', '#1f6b3a', '#1f4e9c']
    },
    mumbai: {
      sky: ['#6b8fb8', '#8aa6c6', '#b0c0d0', '#d8d2c4', '#ecd8b4'], sun: '#fff0c8', cloud: '#f2efe8',
      far: ['#b8b0a0', '#a29a8a'], ground: ['#b8ae94', '#a49a80'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f4f2ea', '#e2d8c4', '#cfc0a0', '#968a74'], shade: '#5a5048', dark: '#3a3129', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      sand: ['#d8c49a', '#b8a47a'], basalt: ['#d8b87e', '#b8985e'], redDome: '#b0402e', wood: '#5a4632', red: '#c8102e',
      sea: ['#2f6a80', '#3f7a8a'], foam: '#d8f0f4', yellow: '#f2c400', saffron: '#ff9933', awn: ['#c8102e', '#f2c400', '#1f6b3a', '#1f4e9c', '#ff9933']
    },
    dhaka: {
      sky: ['#6b8aaa', '#8aa2bc', '#aebccc', '#d4d0c4', '#e6d6b8'], sun: '#fff0c8', cloud: '#f2efe8',
      far: ['#b0a898', '#9a9282'], ground: ['#b0a88e', '#9c947a'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f4f2ea', '#e2d8c4', '#c8c0b0', '#968a74'], shade: '#5a5048', dark: '#2e2a26', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      brick: ['#b05a3c', '#8a4430'], pink: ['#e0a0b0', '#c8889a'], wood: '#5a4632', red: '#f42a41', bottle: '#006a4e',
      water: ['#3f7a8a', '#5aa0b0'], foam: '#d8f0f4', cng: '#1f8a3a', awn: ['#c8102e', '#f2c400', '#1f8a3a', '#1f4e9c']
    },
    tehran: {
      sky: ['#6a8cb4', '#88a4c4', '#aebed0', '#d0ccc4', '#e0d4bc'], sun: '#fff0c8', cloud: '#f2efe8',
      far: ['#a8a098', '#928a82'], ground: ['#b8ae98', '#a49a84'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f2eee4', '#e0d8c8', '#c8c0b0', '#968a74'], shade: '#b8b4aa', dark: '#2a2a3a', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      tile: ['#2f6fb0', '#8ac0e0', '#2f8a9a'], yellow: '#e0c070', brick: ['#c8a478', '#a86a48'], wood: '#9a7a56', red: '#da0000',
      rock: ['#8a8078', '#6a625a'], snow: '#f4f6f8', water: '#5aa0c0'
    },
    havana: {
      sky: ['#4f8ac8', '#78a8d8', '#a8c8e0', '#d8dcd0', '#f0dcb0'], sun: '#fff4d0', cloud: '#f6f4ee',
      far: ['#c0b8a8', '#a8a090'], ground: ['#c0b8a0', '#a8a088'], road: '#505156', line: '#f2f2ee',
      stone: ['#f2eee2', '#e2dac8', '#c8c0b0', '#968a74'], shade: '#9a8a6a', dark: '#3a342c', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f9a3a', '#3f7a2a'], white: '#ffffff', black: '#161616',
      coral: ['#c8b490', '#a8946e'], cream: '#f0e2c0', tile: '#b05a3a', sea: ['#1f6a9a', '#2f8ab8'], foam: '#e0f4f8',
      pastel: ['#e8c86a', '#7ec0c8', '#e89a8a', '#b8d89a', '#d8b8e0'], car: ['#e83e8c', '#1fa2d9', '#f2c400'], red: '#cf142b', steel: '#2a2a2a'
    },
    paris: {
      sky: ['#6f90b8', '#8ea8c8', '#b0c2d6', '#d4d8d8', '#e8dcc8'], sun: '#fff2d0', cloud: '#f4f2ee',
      far: ['#b4b0a8', '#9e9a92'], ground: ['#b8b0a0', '#a49c8c'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f0e8d4', '#e0d4b8', '#c8b898', '#968a74'], shade: '#8a8478', dark: '#2e2e36', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      zinc: ['#6a7480', '#545c68'], iron: ['#6a4a32', '#4e3624'], gold: '#d8b040', water: '#4a7a8a', foam: '#d8eef2', red: '#c8102e', blue: '#1f3f8a'
    },
    madrid: {
      sky: ['#4f86c8', '#74a2d6', '#a0c0e0', '#d4d8d0', '#ecdcb8'], sun: '#fff4d0', cloud: '#f6f4ee',
      far: ['#c0b4a0', '#aa9e8a'], ground: ['#c8b494', '#b4a080'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f4eee0', '#e6dcc6', '#cfc2a4', '#968a74'], shade: '#8a7a5a', dark: '#2e2a26', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      slate: '#5d6670', brick: ['#a8583c', '#8a4430'], water: '#3f7fa0', foam: '#d8f0f4', red: '#c8102e', yellow: '#f2c400', taxi: '#f4f4f0'
    },
    milan: {
      sky: ['#7a96b4', '#98acc4', '#b8c4d0', '#d6d8d4', '#e4ddcc'], sun: '#fff2d6', cloud: '#f2f0ec',
      far: ['#b4b0a8', '#a09c94'], ground: ['#a8b48c', '#94a078'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f6f2ea', '#e6ded0', '#cfc4b0', '#968a74'], shade: '#8a8478', dark: '#2a2a2e', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      brick: ['#a8483a', '#8a382c'], leaf: ['#4f7a32', '#6f9a3e'], gold: '#d8a830', water: '#3f6a7a', foam: '#d8eef2', red: '#d40000', orange: '#f28a1d',
      houses: ['#e8c87a', '#d98a5a', '#f0dcb0', '#c9784a']
    },
    losangeles: {
      sky: ['#5a92cc', '#7eaad8', '#a8c4e0', '#dcd8c8', '#f0d8b0'], sun: '#fff4d0', cloud: '#f6f4ee',
      far: ['#c4b8a4', '#aea290'], ground: ['#c8b890', '#b4a47c'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#f4efe4', '#e4dac6', '#cfc2a8', '#968a74'], shade: '#8a7a64', dark: '#2a2622', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#6f9a3e', '#4f7a2e'], white: '#ffffff', black: '#161616',
      wood: '#6a5440', hill: ['#a89060', '#8a7a4a'], steel: ['#dfe4e8', '#b8c0c8'], sea: ['#2f6a9a', '#3f8ab8'], foam: '#e0f4f8',
      red: '#b3261e', yellow: '#f2c12e', pink: '#e8a0b0', tile: '#b05a3a', lights: ['#ff4fa0', '#4fc8ff', '#f2c400', '#7ad84f']
    },
    newyork: {
      sky: ['#6a8cb4', '#88a4c4', '#a8bccf', '#ccd2d6', '#e0dad0'], sun: '#fff2d6', cloud: '#f2f0ec',
      far: ['#a8acb4', '#9298a2'], ground: ['#a4a49c', '#909088'], road: '#4e4f54', line: '#f2f2ee',
      stone: ['#ece6d8', '#d8cfbc', '#c0b49c', '#8a7e68'], shade: '#6a6460', dark: '#22242a', win: '#3e4f60',
      glass: ['#8fa9bf', '#a9bccb', '#6f8fa8', '#c8d4dc'], green: ['#5f8a3a', '#3f6a2a'], white: '#ffffff', black: '#161616',
      brick: ['#9a5a40', '#7a4430'], copper: ['#6fae9a', '#4f8e7a'], steel: ['#c8ccd2', '#9aa0a8'], water: ['#3a5a72', '#4a6e88'], foam: '#d8e8f0',
      taxi: '#f5c518', red: '#b22234', blue: '#3c3b6e', copperDark: '#3f6e60', lights: ['#ff3f6a', '#3fc8ff', '#f2c400', '#9aff5f', '#ff8a2a']
    }
  };
  // locked cards: higher-contrast dusk slate sky + dark silhouette + crisp corner padlock badge
  const LOCK_SKY = ['#344157', '#3f4f68', '#4c5f7c', '#5b7091'], LOCK_INK = '#131923', LOCK_GROUND = '#1d2534';
  // 4x4 ordered dither, 0..15
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

  function kit(g, P, lock) {
    const ink = (c) => (lock && !K.raw ? LOCK_INK : c);
    const K = {
      P, lock,
      px(c, x, y) { g.fillStyle = ink(c); g.fillRect(x | 0, y | 0, 1, 1); },
      rect(c, x, y, w, h) { const x0 = Math.round(x), y0 = Math.round(y); g.fillStyle = ink(c); g.fillRect(x0, y0, Math.round(x + w) - x0, Math.round(y + h) - y0); },
      // scanline fill of a polygon given as [x, y, x, y, ...]
      poly(c, p) {
        g.fillStyle = ink(c);
        let y0 = H, y1 = 0;
        for (let i = 1; i < p.length; i += 2) { y0 = Math.min(y0, p[i]); y1 = Math.max(y1, p[i]); }
        for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
          const sy = y + 0.5, xs = [];
          for (let i = 0; i < p.length; i += 2) {
            const ax = p[i], ay = p[i + 1], bx = p[(i + 2) % p.length], by = p[(i + 3) % p.length];
            if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + (sy - ay) / (by - ay) * (bx - ax));
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
        }
      },
      // filled ellipse; part 'top' keeps the upper half only (a dome)
      oval(c, cx, cy, rx, ry, part) {
        g.fillStyle = ink(c);
        for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) {
          const dy = (y + 0.5 - cy) / ry; if (Math.abs(dy) > 1) continue;
          if (part === 'top' && y + 0.5 > cy) continue;
          const hw = rx * Math.sqrt(1 - dy * dy), a = Math.round(cx - hw), b = Math.round(cx + hw);
          if (b > a) g.fillRect(a, y, b - a, 1);
        }
      },
      ring(c, cx, cy, r, n) { for (let k = 0; k < (n || Math.ceil(r * 7)); k++) { const a = k / (n || Math.ceil(r * 7)) * Math.PI * 2; K.px(c, Math.round(cx + Math.cos(a) * r - 0.5), Math.round(cy + Math.sin(a) * r - 0.5)); } },
      line(c, x0, y0, x1, y1) {
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy; g.fillStyle = ink(c);
        for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
      },
      // every other pixel, for shading and glass
      checker(c, x, y, w, h, odd) { g.fillStyle = ink(c); for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) if (((i + j) & 1) === (odd ? 1 : 0)) g.fillRect(i, j, 1, 1); },
      // a grid of window dots
      wins(c, x, y, w, h, sx, sy, on) { g.fillStyle = ink(c); for (let j = Math.round(y); j < y + h; j += sy) for (let i = Math.round(x); i < x + w; i += sx) if (!on || on(i, j)) g.fillRect(i, j, 1, 1); },
      // sky bands that blend into each other through a dither
      sky(cols) {
        cols = lock ? LOCK_SKY : cols;
        const n = cols.length, band = GY / n;
        for (let y = 0; y < GY; y++) {
          const f = y / band, i = Math.min(n - 1, Math.floor(f)), fr = f - i;
          for (let x = 0; x < W; x++) {
            const next = i + 1 < n && fr > 0.55 && bay(x, y) < (fr - 0.55) / 0.45 * 16;
            g.fillStyle = next ? cols[i + 1] : cols[i]; g.fillRect(x, y, 1, 1);
          }
        }
      },
      sun(x, y, r) { if (!lock) { K.oval(P.sun, x, y, r, r); } },
      cloud(x, y, w) { if (lock) return; K.oval(P.cloud, x, y, w / 2, 2.2); K.oval(P.cloud, x - w * 0.15, y - 1.5, w * 0.25, 2); K.oval(P.cloud, x + w * 0.12, y - 2, w * 0.2, 2.2); },
      ground(c1, c2, y) {
        y = y == null ? GY : y; c1 = c1 || P.ground[0]; c2 = c2 || P.ground[1];
        if (lock) { g.fillStyle = LOCK_GROUND; g.fillRect(0, y, W, H - y); return; }
        g.fillStyle = c1; g.fillRect(0, y, W, H - y);
        for (let j = y; j < H; j++) for (let i = 0; i < W; i++) if (bay(i, j) < 3 + (j - y)) { g.fillStyle = c2; g.fillRect(i, j, 1, 1); }
      },
      road(y) { y = y == null ? 57 : y; K.rect(P.road, 0, y, W, H - y); for (let x = 2; x < W; x += 10) K.rect(P.line, x, y + 3, 5, 1); },
      // a row of small stepped points along a mud wall top, Najdi style
      merlons(c, x0, x1, y, step) { step = step || 3; for (let x = x0; x + 1 < x1; x += step) { K.rect(c, x, y - 1, 2, 1); K.px(c, x + 0.5, y - 2); } },
      palm(x, y, h) {
        const tr = P.wood || P.dark, gr = P.green;
        K.line(tr, x, y, x + 1, y - h); const tx = x + 1, ty = y - h;
        for (const [dx, dy] of [[-5, 2], [-4, -2], [0, -4], [4, -2], [5, 2], [-2, 3], [3, 3]]) K.line(gr[(dx + 5) % 2], tx, ty, tx + dx, ty + dy);
        K.px(gr[1], tx, ty);
      },
      // a jacaranda in purple bloom, a flat topped acacia, and a giraffe s tall standing at (x, y)
      jac(x, y, r) { const c = P.jac || P.green; K.rect(P.wood || P.dark, x, y - r, 1, r); K.oval(c[1], x + 0.5, y - r - 1, r * 0.75, r * 0.55); K.oval(c[0], x, y - r - 2, r * 0.6, r * 0.45); },
      acacia(x, y, h) { const tr = P.wood || P.dark; K.line(tr, x, y, x, y - h * 0.7); K.line(tr, x, y - h * 0.5, x - 3, y - h); K.line(tr, x, y - h * 0.5, x + 3, y - h); K.rect(P.leaf || P.green[0], x - h * 0.75, y - h - 2, h * 1.5, 2); K.rect(P.green[1], x - h * 0.6, y - h, h * 1.2, 1); },
      giraffe(x, y, s) {
        const coat = '#c98b3e', dark = '#6e4320', u = (v) => v * s;
        K.rect(coat, x - u(4), y - u(14), u(8), u(4)); for (const dx of [-4, -2, 2, 3]) K.rect(coat, x + u(dx), y - u(10), 1, u(10));
        K.line(coat, x + u(3), y - u(13), x + u(6), y - u(24)); K.line(coat, x + u(4), y - u(13), x + u(7), y - u(24)); K.rect(coat, x + u(6), y - u(26), u(4), u(2));
        K.px(dark, x - u(2), y - u(13)); K.px(dark, x + u(1), y - u(12)); K.px(dark, x - u(3), y - u(11)); K.px(dark, x + u(2), y - u(14)); K.px(dark, x + u(5), y - u(19)); K.px(dark, x + u(7), y - u(27));
      },
      // a row of small township houses with tin roofs
      houses(y, seed) { let s = seed || 3; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let x = -2; x < W; x += 8 + Math.floor(rnd() * 3)) { K.rect(P.houses[Math.floor(rnd() * P.houses.length)], x, y - 4, 7, 4); K.poly(P.roofs[Math.floor(rnd() * P.roofs.length)], [x - 1, y - 4, x + 8, y - 4, x + 3.5, y - 7]); K.px(P.dark, x + 2, y - 2); } },
      // distant city: blocks of two tones along the horizon
      skyline(y, seed, tall) {
        let s = seed || 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
        for (let x = -2; x < W; x += 3 + Math.floor(rnd() * 5)) { const h = 3 + rnd() * (tall || 8), w = 3 + Math.floor(rnd() * 5); K.rect(P.far[Math.floor(rnd() * 2)], x, y - h, w, h + 1); }
      }
    };
    return K;
  }

  // ---------- shared pieces ----------
  const ammanHill = (K, top, seed) => {
    const P = K.P; let s = seed || 3; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    K.poly(P.far[1], [0, GY, 0, top + 6, 18, top, 40, top + 4, 62, top - 2, 80, top + 3, 96, top + 1, 96, GY]);
    for (let row = 0; row < 5; row++) {
      const y = top + 3 + row * 4;
      for (let x = -2 + (row % 2) * 3; x < W; x += 5 + Math.floor(rnd() * 3)) {
        if (rnd() < 0.15) continue;
        const w = 4 + Math.floor(rnd() * 2), h = 3 + Math.floor(rnd() * 2);
        K.rect(P.stone[Math.floor(rnd() * 3)], x, y, w, h); K.px(P.win, x + 1, y + 1); if (w > 4) K.px(P.win, x + 3, y + 1);
        if (rnd() < 0.4) K.px(P.tank[Math.floor(rnd() * 2)], x + 1, y - 1);
      }
    }
  };
  const glassTower = (K, c, x, y, w, h, cap) => {
    const P = K.P; K.rect(c, x, y, w, h);
    K.rect(P.glass[2], x + w - 2, y, 2, h); // the side in shade
    K.wins(P.glass[3], x + 1, y + 2, w - 3, h - 3, 2, 3);
    if (cap) K.rect(cap, x + 1, y - 2, w - 2, 2);
  };
  const shopRow = (K, seed, trees) => {
    const P = K.P; let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    let x = -1, i = 0;
    while (x < W) {
      const w = 12 + Math.floor(rnd() * 6), h = 14 + Math.floor(rnd() * 14), y = GY + 2 - h;
      K.rect(P.stone[i % 2], x, y, w, h); K.rect(P.stone[2], x + w - 1, y, 1, h);
      K.wins(P.win, x + 2, y + 2, w - 4, h - 11, 3, 4);
      K.rect(P.signs[i % P.signs.length], x + 1, GY - 6, w - 3, 2);
      K.rect(P.dark, x + 2, GY - 3, w - 5, 5);
      if (trees && i % 2 === 1) { K.rect(P.dark, x + w - 1, GY - 4, 1, 6); K.oval(P.green[i % 2], x + w - 1, GY - 7, 3, 3); }
      x += w; i++;
    }
  };
  const fountain = (K, wide) => {
    const P = K.P;
    K.oval(P.green[1], 48, 58, wide ? 40 : 34, 7); K.oval(P.green[0], 48, 57, wide ? 36 : 30, 5.5);
    K.oval(P.stone[2], 48, 56, 22, 4.5); K.oval(P.stone[0], 48, 55.5, 20, 3.8); K.oval(P.water, 48, 55.5, 18, 3);
    K.checker(P.foam, 34, 54, 28, 2);
    K.rect(P.stone[1], 44, 50, 8, 5); K.rect(P.stone[0], 46, 39, 4, 12); K.rect(P.stone[2], 49, 39, 1, 12);
    K.oval(P.foam, 48, 36, 4, 4);
    for (const [dx, h] of [[-9, 8], [-5, 11], [5, 11], [9, 8]]) K.line(P.foam, 48 + dx * 0.3, 52, 48 + dx, 52 - h);
  };

  // ---------- one function per landmark, in each city's landmark order ----------
  const ART = {
    amman: [
      // 0 Interior Circle: the round fountain in the middle of the roundabout, houses on the hill behind
      (K) => { const P = K.P; K.sky(P.sky); K.sun(14, 10, 4); K.cloud(70, 9, 18); ammanHill(K, 22, 5); K.ground(); fountain(K); },
      // 1 Abdali Boulevard: the glass towers on a long podium
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 8, 16); ammanHill(K, 34, 9); K.ground();
        glassTower(K, P.glass[0], 30, 6, 13, 40, P.glass[3]); glassTower(K, P.glass[1], 50, 12, 12, 34, P.glass[3]);
        glassTower(K, P.glass[2], 14, 22, 10, 26, P.glass[3]); glassTower(K, P.glass[3], 66, 25, 11, 23, P.glass[0]);
        K.rect(P.stone[1], 6, 40, 82, 11); K.rect(P.stone[2], 6, 40, 82, 1); K.wins(P.glass[2], 8, 42, 78, 7, 2, 3); K.road();
      },
      // 2 King Abdullah I Mosque: the blue dome with gold ribs and two minarets
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 16); ammanHill(K, 34, 11); K.ground();
        for (const x of [16, 78]) { K.rect(P.stone[0], x - 2, 6, 4, 42); K.rect(P.stone[2], x + 1, 6, 1, 42); K.rect(P.gold, x - 2, 14, 4, 2); K.poly(P.blue, [x - 2, 6, x + 2, 6, x, 0]); }
        K.rect(P.stone[0], 20, 40, 56, 10); K.rect(P.stone[2], 20, 40, 56, 1);
        K.rect(P.stone[1], 30, 32, 36, 9); K.wins(P.blue2, 32, 34, 32, 5, 3, 3);
        K.oval(P.blue, 48, 32, 17, 16, 'top'); K.checker(P.blue2, 34, 18, 10, 13);
        for (const dx of [-12, -6, 0, 6, 12]) K.line(P.gold, 48 + dx * 0.4, 17, 48 + dx, 31);
        K.rect(P.gold, 47, 12, 2, 4); K.px(P.gold, 47, 11);
      },
      // 3 Amman Citadel: the Temple of Hercules columns on the hilltop, the Umayyad dome beside them (sun clear of entablature)
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.cloud(68, 8, 18);
        K.poly(P.far[0], [0, GY, 4, 34, 22, 28, 74, 28, 92, 34, 96, GY]); K.ground();
        K.rect(P.stone[2], 6, 30, 84, 4); K.wins(P.shade, 7, 31, 82, 2, 3, 2);
        K.rect(P.stone[1], 10, 20, 14, 10); K.oval(P.stone[2], 17, 20, 7, 6, 'top'); K.rect(P.dark, 15, 25, 3, 5);
        K.rect(P.stone[0], 36, 26, 46, 3);
        for (let k = 0; k < 6; k++) { K.rect(P.stone[0], 39 + k * 8, 10, 3, 16); K.rect(P.stone[2], 41 + k * 8, 10, 1, 16); }
        K.rect(P.stone[1], 37, 8, 44, 3);
      },
      // 4 Raghadan Flagpole: the tall pole with the Jordan flag
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(72, 30, 20); ammanHill(K, 34, 4); K.ground();
        K.rect(P.stone[3], 40, 46, 9, 4); K.rect('#d5d8dc', 43, 2, 2, 46);
        const fx = 45, fy = 5, fw = 40, fh = 20;
        K.rect(P.black, fx, fy, fw, 7); K.rect(P.white, fx, fy + 7, fw, 6); K.rect(P.flag, fx, fy + 13, fw, 7);
        K.poly(P.red, [fx, fy, fx + 18, fy + fh / 2, fx, fy + fh]);
        K.px(P.white, fx + 5, fy + 9); K.px(P.white, fx + 6, fy + 10); K.px(P.white, fx + 4, fy + 10); K.px(P.white, fx + 5, fy + 11); K.px(P.white, fx + 5, fy + 10);
      },
      // 5 Roman Theatre: curved semicircular tiered cavea seats, radial stairs, and stage colonnade
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 8, 18); ammanHill(K, 14, 21); K.ground();
        for (let k = 0; k < 12; k++) {
          const rx = 44 - k * 2.5, ry = 28 - k * 1.9;
          K.oval(k % 2 ? P.stone[1] : P.stone[2], 48, 46, rx, ry, 'top');
        }
        K.oval(P.stone[3], 48, 46, 13, 6, 'top');
        for (const dx of [-24, -12, 0, 12, 24]) K.line(P.shade, 48 + dx * 0.25, 44, 48 + dx, 22 + Math.abs(dx) * 0.35);
        K.rect(P.stone[0], 22, 47, 52, 5); for (let k = 0; k < 9; k++) K.rect(P.stone[0], 24 + k * 6, 41, 2, 6); K.rect(P.stone[1], 22, 40, 52, 1);
      },
      // 6 Rainbow Street: stone cafes, glowing lantern string & iconic floating colourful umbrellas overhead
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 8, 4);
        ammanHill(K, 16, 31); K.ground();
        const cols = ['#c8102e', '#f2a900', '#007a3d', '#1f6fb8', '#8f3fb5', '#ef6c2c'];
        for (let k = 0; k < 6; k++) {
          const x = 4 + k * 15;
          K.rect(P.stone[0], x, 36, 13, 14); K.rect(P.stone[2], x + 12, 36, 1, 14);
          K.rect(cols[k], x + 1, 42, 11, 2); K.rect(P.dark, x + 3, 44, 4, 6); K.px(P.win, x + 9, 39);
        }
        // signature Rainbow Street floating umbrella canopy strung across the lane
        K.line(P.dark, 2, 20, 94, 20);
        for (let k = 0; k < 7; k++) {
          const ux = 9 + k * 13, uy = 19 + (k % 2) * 3;
          K.oval(cols[k % cols.length], ux, uy, 5, 3, 'top');
          K.px(P.white, ux - 1, uy - 2);
        }
      },
      // 7 Abdoun Bridge: two Y shaped towers holding the deck with fans of cables over the valley
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(48, 7, 22);
        K.poly(P.far[0], [0, 30, 20, 34, 40, 50, 56, 50, 76, 34, 96, 28, 96, GY, 0, GY]); ammanHill(K, 40, 12); K.ground();
        K.poly(P.green[1], [30, GY, 40, 46, 56, 46, 66, GY]);
        for (const px of [30, 66]) {
          K.rect(P.stone[1], px - 1, 30, 3, 20); K.line(P.stone[1], px, 30, px - 3, 10); K.line(P.stone[1], px + 1, 30, px + 4, 10); K.line(P.stone[2], px + 1, 30, px + 3, 12);
          for (let k = 1; k <= 6; k++) for (const s of [-1, 1]) K.line(P.white, px + 0.5, 12 + k * 2, px + s * k * 4.5, 26);
        }
        K.rect(P.stone[0], 0, 26, W, 3); K.rect(P.stone[3], 0, 29, W, 1);
      },
      // 8 7th Circle: the roundabout fountain with newer offices behind it
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 9, 18); K.cloud(74, 13, 14);
        for (const [x, w, h, c] of [[2, 16, 22, 0], [20, 12, 30, 3], [62, 14, 26, 2], [78, 16, 20, 1]]) {
          K.rect(P.stone[c], x, GY - h, w, h); K.wins(P.win, x + 2, GY - h + 2, w - 4, h - 4, 2, 3);
        }
        glassTower(K, P.glass[0], 36, 14, 10, 36, P.glass[3]); glassTower(K, P.glass[1], 48, 20, 11, 30, P.glass[3]);
        K.ground(); fountain(K, true);
      },
      // 9 Sweifieh: stone shop fronts with bright signs
      (K) => { const P = K.P; K.sky(P.sky); K.sun(82, 9, 4); K.cloud(28, 9, 16); ammanHill(K, 20, 14); shopRow(K, 4); K.ground(null, null, 52); K.road(); },
      // 10 Mecca Mall: the long white mall with its glass top and red name board
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 10, 18); ammanHill(K, 30, 8); K.ground();
        K.rect(P.stone[0], 4, 28, 88, 22); K.rect(P.stone[2], 4, 28, 88, 2); K.rect(P.stone[3], 4, 49, 88, 1);
        K.rect(P.glass[1], 30, 22, 36, 6); K.checker(P.glass[3], 30, 22, 36, 6);
        K.rect(P.white, 32, 33, 32, 7); for (let x = 35; x < 62; x += 4) K.rect(P.red, x, 35, 2 + (x % 3), 3);
        K.rect(P.glass[0], 14, 42, 68, 8); K.wins(P.glass[3], 15, 43, 66, 6, 3, 2); K.road();
      },
      // 11 Gardens Street: shops under green trees
      (K) => { const P = K.P; K.sky(P.sky); K.cloud(16, 8, 16); K.cloud(60, 12, 22); ammanHill(K, 18, 27); shopRow(K, 11, true); K.ground(null, null, 52); K.road(); }
    ],
    dubai: [
      // 0 Dubai Frame: two gold towers joined at the top by the glass bridge
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(48, 40, 6); K.skyline(GY, 3, 12); K.ground();
        K.rect(P.gold, 24, 8, 9, 42); K.rect(P.gold, 63, 8, 9, 42); K.rect(P.gold, 24, 6, 48, 7); K.rect(P.gold, 24, 46, 48, 4);
        K.rect(P.glass[2], 33, 8, 30, 3); K.checker('#c79a35', 25, 14, 7, 31); K.checker('#c79a35', 64, 14, 7, 31);
      },
      // 1 World Trade Centre: the cream tower with its grid of windows, on a wide base
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(76, 38, 5); K.skyline(GY, 9, 10); K.ground();
        K.rect(P.stone[0], 38, 4, 18, 40); K.rect(P.stone[2], 52, 4, 4, 40); K.wins(P.shade, 40, 6, 14, 36, 2, 2);
        K.rect(P.stone[1], 24, 40, 46, 10); K.wins(P.win, 26, 42, 42, 6, 3, 3); K.road();
      },
      // 2 Museum of the Future: 3/4 metallic torus with recessed inner rim & glowing Arabic calligraphy ribbons
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(14, 36, 5); K.skyline(GY, 13, 14); K.ground();
        K.oval(P.green[1], 48, 54, 34, 7); K.oval(P.green[0], 48, 52, 30, 7);
        K.oval(P.silver[2], 50, 27, 21, 23); K.oval(P.silver[1], 48, 27, 20, 22); K.oval(P.silver[0], 45, 25, 16, 19);
        // deep 3/4 metallic inner bevel before the sky void
        K.oval(P.silver[2], 49, 27, 10, 13);
        K.raw = true; K.oval(K.lock ? LOCK_SKY[3] : P.sky[3], 47, 27, 8.5, 11.5); K.oval(K.lock ? LOCK_SKY[2] : P.sky[2], 47, 24, 7.5, 8.5); K.raw = false;
        if (!K.lock) {
          for (let k = 0; k < 28; k++) {
            const a = k / 28 * Math.PI * 2, r = k % 2 ? 13.5 : 16.5;
            K.rect(P.glow, 47 + Math.cos(a) * r * 0.88 - 1, 27 + Math.sin(a) * r - 0.5, 2 + (k % 3 === 0), 1);
            if (k % 4 === 0) K.px(P.white, 47 + Math.cos(a) * r * 0.88, 27 + Math.sin(a) * r);
          }
        }
      },
      // 3 Emirates Towers: the two glass towers with sharp triangle tops
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 40, 5); K.skyline(GY, 21, 8); K.ground();
        K.rect(P.glass[1], 28, 12, 14, 38); K.poly(P.glass[1], [28, 12, 42, 12, 34, 0]); K.rect(P.glass[0], 36, 12, 6, 38); K.poly(P.glass[0], [36, 12, 42, 12, 34, 0]);
        K.rect(P.glass[1], 54, 20, 12, 30); K.poly(P.glass[1], [54, 20, 66, 20, 60, 10]); K.rect(P.glass[0], 61, 20, 5, 30); K.poly(P.glass[0], [61, 20, 66, 20, 60, 10]);
        K.wins(P.win, 30, 14, 5, 34, 2, 3, (i, j) => (i * 7 + j) % 5 === 0); K.wins(P.win, 56, 22, 4, 26, 2, 3, (i, j) => (i * 3 + j) % 4 === 0);
        K.road();
      },
      // 4 Burj Khalifa: slender soaring stepped needle with bright spire and red aviation beacon
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 42, 5); K.skyline(GY, 31, 14); K.ground();
        const st = [[20, 10], [15, 9], [11, 8], [8, 7], [5, 6], [3, 5]];
        let y = GY;
        st.forEach(([w, h], i) => { y -= h; K.rect(P.glass[2], 48 - w / 2, y, w, h); K.rect(P.glass[1], 48, y, Math.ceil(w / 2), h); K.rect(P.silver[0], 48 - w / 2 - (i ? 0 : 1), y, w + (i ? 0 : 2), 1); });
        K.rect(P.silver[1], 47.5, 2, 1, y - 2); K.px(P.silver[0], 47.5, 1); K.px(P.red, 47.5, 0);
      },
      // 5 Mall of the Emirates: the long mall with the ski slope rising beside it
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 38, 5); K.skyline(GY, 41, 8); K.ground();
        K.poly(P.silver[1], [52, 36, 92, 14, 96, 14, 96, 26, 58, 44]); K.poly(P.silver[0], [52, 36, 92, 14, 94, 16, 54, 38]);
        K.rect(P.stone[0], 6, 34, 62, 16); K.rect(P.stone[2], 6, 34, 62, 2); K.rect(P.glass[2], 20, 30, 24, 4);
        K.rect(P.white, 20, 38, 26, 5); for (let x = 22; x < 44; x += 4) K.rect('#6b4b1f', x, 39, 2 + (x % 3 === 0), 3);
        K.rect(P.glass[0], 8, 44, 58, 6); K.wins(P.win, 9, 45, 56, 4, 3, 2); K.road();
      },
      // 6 Dubai Marina: the tall towers around the water, the twisted tower among them
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(48, 40, 6);
        for (const [x, w, h, c] of [[2, 10, 30, 0], [12, 9, 40, 2], [24, 10, 34, 1], [54, 11, 44, 0], [66, 9, 30, 2], [76, 10, 38, 1], [87, 9, 26, 0]]) glassTower(K, P.glass[c], x, 44 - h, w, h, P.glass[3]);
        for (let k = 0; k < 20; k++) { const off = Math.round(Math.sin(k * 0.45) * 2); K.rect(P.silver[1], 38 + off, 6 + k * 2, 11, 2); K.rect(P.glass[1], 40 + off, 6 + k * 2, 6, 1); }
        K.rect(P.sea[0], 0, 44, W, 20); K.checker(P.sea[1], 0, 46, W, 3);
        for (let r = 0; r < 6; r++) K.rect(P.sea[2], 42 + r, 45 + r * 2, Math.max(4, 14 - r * 2), 1);
        K.rect(P.white, 14, 52, 10, 2); K.rect(P.white, 17, 49, 1, 3); K.rect(P.white, 64, 56, 12, 2); K.rect(P.white, 68, 52, 1, 4);
      },
      // 7 Ain Dubai: the great wheel with its cabins over the sea
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 40, 6);
        K.rect(P.sea[0], 0, 44, W, 20); K.checker(P.sea[1], 0, 46, W, 4); K.rect(P.sand, 30, 48, 40, 4);
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; K.line(P.silver[1], 52, 24, 52 + Math.cos(a) * 21, 24 + Math.sin(a) * 21); }
        K.ring(P.silver[0], 52, 24, 21, 140); K.ring(P.silver[0], 52, 24, 20, 120);
        for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; K.rect(P.white, 51 + Math.cos(a) * 22.5, 23 + Math.sin(a) * 22.5, 2, 2); }
        K.oval(P.silver[0], 52, 24, 2, 2); K.line(P.silver[1], 52, 24, 44, 50); K.line(P.silver[1], 52, 24, 60, 50); K.line(P.silver[2], 53, 24, 61, 50);
      },
      // 8 Burj Al Arab: the white sail on its island in the sea (tapered sun shimmer)
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(72, 40, 7);
        K.rect(P.sea[0], 0, 46, W, 18); K.checker(P.sea[1], 0, 48, W, 4);
        for (let r = 0; r < 6; r++) K.rect(P.sea[2], 64 + r * 1.5, 47 + r * 2, Math.max(4, 18 - r * 3), 1);
        K.oval(P.sand, 46, 47, 18, 3);
        K.rect(P.silver[2], 34, 4, 2, 42); K.rect(P.silver[1], 37, 2, 1, 44);
        K.poly(P.white, [36, 46, 36, 4, 40, 4, 52, 14, 58, 28, 57, 40, 54, 46]);
        K.poly(P.silver[0], [44, 46, 50, 16, 56, 28, 56, 40, 53, 46]);
        for (const y of [16, 26, 36]) K.line(P.silver[2], 37, y, 55, y + 4);
        K.oval(P.white, 56, 12, 4, 1.5); K.rect(P.glass[2], 48, 9, 6, 2);
      },
      // 9 Jumeirah Mosque: the cream mosque with its dome and two minarets among palms
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 36, 5); K.ground();
        for (const x of [24, 72]) { K.rect(P.stone[0], x - 2, 12, 4, 38); K.rect(P.stone[2], x + 1, 12, 1, 38); K.poly(P.stone[0], [x - 2, 12, x + 2, 12, x, 6]); K.rect(P.stone[2], x - 2, 22, 4, 1); }
        K.rect(P.stone[0], 30, 36, 36, 14); K.rect(P.stone[2], 30, 36, 36, 1); for (let x = 33; x < 64; x += 5) K.rect(P.shade, x, 40, 2, 5);
        K.oval(P.stone[0], 48, 36, 10, 10, 'top'); K.checker(P.stone[1], 50, 28, 7, 8); K.oval(P.stone[0], 37, 36, 4, 4, 'top'); K.oval(P.stone[0], 59, 36, 4, 4, 'top');
        K.rect(P.gold, 47.5, 23, 1, 3);
        K.palm(8, 50, 16); K.palm(88, 50, 14);
      }
    ],
    nairobi: [
      // 0 KICC: the round ribbed tower with its flat crown, and the cone roofed hall beside it
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 10, 18); K.skyline(GY, 41, 8); K.ground();
        K.rect(P.stone[1], 46, 10, 14, 40); K.rect(P.terra[1], 57, 10, 3, 40); for (let x = 47; x < 58; x += 2) K.rect(P.terra[1], x, 10, 1, 40);
        K.rect(P.terra[0], 43, 7, 20, 3); K.rect(P.stone[0], 46, 5, 14, 2); K.rect(P.stone[2], 52, 0, 1, 5);
        K.rect(P.stone[1], 14, 40, 28, 10); K.poly(P.terra[0], [10, 41, 46, 41, 28, 26]); K.poly(P.terra[1], [28, 41, 46, 41, 28, 26]);
        for (const x of [16, 22, 34, 40]) K.line(P.terra[1], 28, 26, x, 41);
        K.rect(P.stone[2], 6, 50, 84, 2); K.jac(80, 50, 8); K.jac(90, 52, 6);
      },
      // 1 Uhuru Park: the lake, the lawns and the monument of the hand with the rungu
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.skyline(GY - 6, 9, 14); K.ground(P.green[0], P.green[1]);
        K.oval(P.water, 30, 54, 22, 4); K.checker(P.foam, 16, 53, 26, 2);
        K.rect(P.stone[1], 62, 44, 8, 6); K.rect(P.stone[0], 64, 16, 4, 28); K.rect(P.stone[2], 67, 16, 1, 28); K.oval(P.bronze, 66, 14, 3, 3); K.rect(P.bronze, 65, 6, 2, 7);
        K.acacia(84, 50, 9); K.jac(10, 48, 7);
      },
      // 2 Nyayo Stadium: the oval of red and green stands with floodlights at the corners
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 8, 16); K.ground();
        K.oval(P.stone[1], 48, 46, 40, 14); K.oval(P.red, 48, 45, 36, 11); K.oval(P.kgreen, 48, 46, 34, 8, 'top'); K.oval(P.terra[0], 48, 48, 26, 6); K.oval(P.green[0], 48, 48, 20, 4);
        for (const x of [10, 86]) { K.rect(P.stone[2], x, 14, 2, 34); K.rect(P.white, x - 3, 12, 8, 3); }
      },
      // 3 Wilson Airport: control tower, curved hangar and side-view bush plane climbing over the runway
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(30, 12, 20); K.ground();
        K.oval(P.stone[2], 68, 50, 18, 14, 'top'); K.rect(P.dark, 62, 42, 12, 8);
        K.rect(P.white, 16, 22, 4, 28); K.rect(P.glass[3], 13, 16, 10, 6); K.rect(P.white, 12, 14, 12, 2);
        // side-view climbing bush plane (nose tilted up-left, swept wing, tail fin & spinning prop)
        K.poly(P.white, [38, 20, 56, 25, 55, 28, 37, 23]);
        K.poly(P.red, [53, 24, 58, 19, 60, 20, 57, 26]);
        K.line(P.white, 43, 20, 51, 17); K.line(P.stone[2], 43, 21, 51, 18);
        K.px(P.glass[3], 42, 21); K.px(P.glass[3], 45, 22); K.line(P.dark, 36, 18, 36, 24);
        K.road();
      },
      // 4 Nairobi National Park: giraffes and acacias on the plain, the city's towers right behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.skyline(GY - 4, 23, 16); K.ground(P.savanna[0], P.savanna[1]);
        K.acacia(16, 50, 12); K.acacia(84, 52, 9);
        for (const [x, s] of [[42, 1], [60, 0.8]]) K.giraffe(x, 54, s);
      },
      // 5 Bomas of Kenya: round homesteads with mud walls and tall thatch roofs
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 18); K.ground();
        for (const [x, w] of [[16, 10], [44, 14], [74, 11]]) {
          K.rect(P.terra[1], x - w / 2, GY - 6, w, 8); K.rect(P.dark, x - 1, GY - 3, 2, 5);
          K.poly(P.thatch[0], [x - w / 2 - 3, GY - 5, x + w / 2 + 3, GY - 5, x, GY - 6 - w]); K.poly(P.thatch[1], [x, GY - 5, x + w / 2 + 3, GY - 5, x, GY - 6 - w]);
        }
        for (let x = 2; x < W; x += 4) K.rect(P.wood, x, GY + 4, 1, 4);
      },
      // 6 The Junction: red terracotta canopy entrance with courtyard arches & jacarandas
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 9, 4); K.skyline(GY, 51, 6); K.ground();
        K.rect(P.stone[0], 8, 32, 80, 18); K.rect(P.terra[0], 8, 29, 80, 3);
        K.poly(P.red, [26, 29, 70, 29, 64, 22, 32, 22]); K.rect(P.white, 34, 33, 28, 5); K.rect(P.red, 37, 35, 22, 2);
        for (let x = 14; x < 80; x += 10) K.oval(P.glass[0], x + 3, 50, 3.5, 7, 'top');
        K.jac(4, 50, 8); K.jac(92, 50, 7); K.road();
      },
      // 7 Upper Hill: the Britam tower's sloping glass face beside the pyramid topped tower
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 14, 18); K.skyline(GY, 61, 9); K.ground();
        K.poly(P.glass[1], [36, GY, 36, 2, 40, 2, 56, 18, 56, GY]); K.poly(P.glass[0], [48, GY, 48, 10, 56, 18, 56, GY]); K.wins(P.glass[3], 38, 20, 16, 28, 2, 3);
        K.rect(P.glass[2], 64, 20, 12, 30); K.poly(P.stone[2], [64, 20, 76, 20, 70, 12]); K.wins(P.glass[3], 66, 23, 8, 25, 2, 3);
      },
      // 8 Westlands: the tall towers of the Global Trade Centre with their slanted crowns
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(14, 10, 4); K.ground();
        for (const [x, w, h, c] of [[10, 12, 26, 2], [26, 12, 40, 0], [44, 14, 46, 1], [64, 12, 34, 3], [80, 12, 22, 0]]) { glassTower(K, P.glass[c], x, GY - h, w, h); K.poly(P.glass[c], [x, GY - h, x + w, GY - h, x + w, GY - h - 5]); }
        K.rect(P.stone[1], 4, 44, 88, 6);
      },
      // 9 National Museum: the long stone hall, the white entrance roof and the elephant outside
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 9, 18); K.ground();
        K.rect(P.stone[1], 8, 30, 80, 18); K.wins(P.win, 12, 34, 72, 10, 4, 4); K.rect(P.white, 34, 26, 30, 3); for (const x of [36, 46, 52, 62]) K.rect(P.white, x, 29, 1, 19);
        K.oval(P.grey, 22, 50, 8, 5); K.oval(P.grey, 15, 47, 4, 4); K.rect(P.grey, 12, 47, 2, 8); for (const x of [17, 20, 25, 28]) K.rect(P.grey, x, 52, 2, 6); K.px(P.white, 13, 51);
      }
    ],
    johannesburg: [
      // 0 Carlton Centre: the tall dark ribbed block over the city
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 18); K.skyline(GY, 71, 18); K.ground();
        K.rect(P.brown[0], 38, 2, 20, 48); for (let x = 39; x < 58; x += 2) K.rect(P.brown[1], x, 2, 1, 48); K.rect(P.brown[2], 37, 1, 22, 2);
        K.rect(P.stone[1], 20, 40, 56, 10); K.wins(P.win, 22, 42, 52, 6, 3, 2); K.road();
      },
      // 1 Nelson Mandela Bridge: the white deck hung from two masts by fans of cables
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 10, 4); K.skyline(GY - 10, 33, 18); K.ground(P.rail[0], P.rail[1]);
        K.rect(P.white, 0, 36, W, 3); K.rect(P.stone[2], 0, 39, W, 1);
        for (const [px, top] of [[34, 6], [68, 18]]) { K.rect(P.white, px, top, 2, 36 - top); for (let k = 1; k <= 6; k++) { K.line(P.stone[0], px + 1, top + 2, px + 1 - k * 5, 36); K.line(P.stone[0], px + 1, top + 2, px + 1 + k * 5, 36); } }
        for (let y = 52; y < H; y += 4) K.rect(P.stone[3], 0, y, W, 1);
      },
      // 2 Hillbrow Tower: the tall concrete shaft with its stacked decks and the red and white mast
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 22, 20); K.skyline(GY, 13, 14); K.ground();
        K.poly(P.stone[0], [44, GY, 46, 16, 50, 16, 52, GY]); K.poly(P.stone[2], [48, GY, 48, 16, 50, 16, 52, GY]);
        for (const [y, w] of [[18, 14], [14, 16], [10, 14]]) { K.rect(P.stone[1], 48 - w / 2, y, w, 2); K.rect(P.dark, 48 - w / 2 + 1, y + 2, w - 2, 1); }
        for (let k = 0; k < 5; k++) K.rect(k % 2 ? P.white : P.red, 47, 9 - k * 2, 2, 2);
      },
      // 3 Ponte City: the round tower of flats with the red sign on its crown
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(14, 9, 4); K.skyline(GY, 27, 12); K.ground();
        K.rect(P.stone[1], 34, 12, 28, 38); K.rect(P.stone[2], 54, 12, 8, 38); K.oval(P.stone[1], 48, 50, 14, 2);
        K.wins(P.win, 36, 18, 18, 30, 2, 2); K.rect(P.red, 34, 8, 28, 5); K.rect(P.white, 38, 10, 20, 1);
      },
      // 4 Sandton: the Leonardo and the Michelangelo among the glass towers
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 10, 16); K.ground();
        for (const [x, w, h, c] of [[4, 12, 22, 2], [18, 10, 30, 0], [70, 12, 26, 3], [84, 10, 20, 1]]) glassTower(K, P.glass[c], x, GY - h, w, h);
        glassTower(K, P.glass[1], 38, 2, 14, 48); K.rect(P.glass[1], 41, 0, 8, 2);
        K.rect(P.sand, 56, 16, 12, 34); K.poly(P.sand, [56, 16, 68, 16, 62, 8]); K.wins(P.brown[1], 58, 19, 8, 29, 2, 3);
      },
      // 5 Nelson Mandela Square: clear silhouetted dancing Madiba bronze on tall pedestal against bright colonnade
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.ground(P.stone[1], P.stone[2]);
        K.rect(P.stone[0], 4, 26, 88, 16); K.wins(P.win, 6, 29, 32, 6, 4, 3); K.wins(P.win, 58, 29, 32, 6, 4, 3);
        for (let x = 8; x < 88; x += 16) if (Math.abs(x - 44) > 8) K.rect([P.red, P.green[0], P.gold, P.blue][(x / 16 | 0) % 4], x, 37, 10, 2);
        K.rect(P.stone[2], 41, 44, 14, 8); K.rect(P.stone[0], 42, 44, 12, 1);
        K.rect(P.bronze, 46, 34, 2, 10); K.rect(P.bronze, 49, 35, 2, 9);
        K.rect(P.bronze, 45, 25, 7, 10); K.oval(P.bronze, 48.5, 21.5, 2.5, 2.8);
        K.line(P.bronze, 45, 27, 39, 21); K.line(P.bronze, 52, 27, 58, 21);
        K.px('#7a6244', 47, 26); K.px('#7a6244', 48, 21);
      },
      // 6 Orlando Towers: cylindrical-shaded painted cooling towers in Soweto with skybridge
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(48, 6, 14); K.ground(); K.houses(GY + 2, 3);
        for (const [x, cols] of [[28, P.paint1], [68, P.paint2]]) {
          for (let y = 8; y < GY; y++) {
            const f = (y - 8) / (GY - 8), w = 9 + Math.abs(f - 0.55) * 7 + f * 2;
            const col = cols[Math.floor(y / 7) % cols.length];
            K.rect(col, x - w, y, w * 2, 1);
            // right-edge cylindrical shadow + left rim specular
            if (!K.lock) { K.rect('rgba(0,0,0,0.28)', x + w * 0.45, y, w * 0.55, 1); K.rect('rgba(255,255,255,0.22)', x - w * 0.85, y, Math.max(1, w * 0.22), 1); }
          }
        }
        K.rect(P.dark, 36, 11, 24, 2);
      },
      // 7 FNB Stadium: calabash bowl clamped cleanly on right edge with earth mosaic & ring of fire
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 8, 4); K.ground();
        for (let y = 20; y < GY; y++) {
          const f = (y - 20) / (GY - 20), w = 40 - (f - 0.3) * (f - 0.3) * 30;
          const x0 = Math.round(48 - w), x1 = Math.round(48 + w);
          for (let x = x0; x < x1; x += 4) K.rect(P.earth[((x / 4 | 0) + (y / 4 | 0)) % P.earth.length], x, y, Math.min(4, x1 - x), 1);
        }
        K.rect(P.dark, 12, 19, 72, 2); K.rect(P.fire, 14, GY - 3, 68, 2);
      },
      // 8 Gold Reef City: mine headgear and continuous rollercoaster loop + full track
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 10, 16); K.ground();
        K.line(P.brown[1], 18, GY, 24, 12); K.line(P.brown[1], 30, GY, 24, 12); K.line(P.brown[1], 38, GY, 25, 12);
        for (let y = 20; y < GY; y += 8) K.line(P.brown[1], 20 + (GY - y) * 0.1, y, 29 - (GY - y) * 0.1, y);
        K.ring(P.brown[0], 24, 10, 3);
        K.ring(P.red, 66, 29, 13, 120); K.ring(P.red, 66, 29, 12, 110);
        K.rect(P.red, 38, 42, 58, 2); K.line(P.red, 38, 42, 48, 34); K.line(P.red, 86, 42, 96, 32);
        for (let x = 42; x < 94; x += 8) K.rect(P.white, x, 44, 1, 6);
      },
      // 9 Mine Dumps: the flat topped yellow hills left by the gold mines
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.skyline(GY - 16, 87, 8); K.ground();
        K.poly(P.dump[1], [6, GY, 22, 26, 62, 26, 80, GY]); K.poly(P.dump[0], [10, GY, 24, 28, 60, 28, 74, GY]); K.rect(P.dump[2], 22, 26, 40, 2);
        K.poly(P.dump[1], [70, GY, 80, 38, 92, 38, 98, GY]);
        for (let x = 4; x < W; x += 8) K.rect(P.stone[2], x, 54, 5, 1);
      }
    ],
    riyadh: [
      // 0 Masmak Fort: the mud fort with round corner towers, a tall watchtower and the wooden gate
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.ground();
        K.rect(P.mud[1], 30, 10, 12, 30); K.merlons(P.mud[1], 30, 42, 10);
        K.rect(P.mud[1], 16, 28, 64, 22); K.merlons(P.mud[1], 16, 80, 28);
        for (const x of [12, 76]) { K.rect(P.mud[0], x, 20, 9, 30); K.rect(P.mud[2], x + 6, 20, 3, 30); K.rect(P.mud[2], x - 1, 20, 11, 1); K.merlons(P.mud[0], x, x + 9, 20); }
        K.rect(P.mud[2], 16, 36, 64, 1);
        for (let x = 24; x < 72; x += 6) if (Math.abs(x - 46) > 5) K.poly(P.dark, [x, 33, x + 2, 33, x + 1, 31]);
        K.rect(P.wood, 43, 40, 8, 10); K.rect(P.mud[3], 47, 40, 1, 10);
        K.palm(90, 50, 14);
      },
      // 1 Grand Mosque: the long mud coloured hall with its two square minarets
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(30, 8, 16); K.ground();
        for (const x of [14, 82]) { K.rect(P.mud[1], x - 3, 10, 6, 40); K.rect(P.mud[2], x - 4, 10, 8, 2); K.rect(P.mud[1], x - 2, 4, 4, 6); K.poly(P.mud[2], [x - 3, 4, x + 3, 4, x, 0]); K.rect(P.mud[2], x + 2, 12, 1, 38); }
        K.rect(P.mud[0], 17, 32, 62, 18); K.merlons(P.mud[0], 17, 79, 32); K.rect(P.mud[2], 17, 37, 62, 1);
        for (let x = 22; x < 76; x += 5) K.rect(P.mud[3], x, 40, 2, 6);
      },
      // 2 Murabba Palace: the square mud palace with corner towers, the museum's curved wall beside it
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.ground();
        K.poly(P.stone[2], [56, GY, 56, 30, 74, 27, 96, 28, 96, GY]); K.rect(P.stone[3], 56, 30, 40, 1);
        K.rect(P.mud[1], 10, 30, 42, 20); K.merlons(P.mud[1], 10, 52, 30); K.rect(P.mud[2], 10, 38, 42, 1);
        for (const x of [6, 48]) { K.rect(P.mud[0], x, 24, 7, 26); K.rect(P.mud[2], x + 5, 24, 2, 26); K.merlons(P.mud[0], x, x + 7, 24); }
        for (let x = 17; x < 46; x += 6) K.rect(P.dark, x, 42, 2, 4);
        K.palm(60, 50, 13); K.palm(76, 50, 15); K.palm(90, 50, 12);
      },
      // 3 Water Tower: the white column holding up a wide cup with a blue band
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 20); K.skyline(GY, 5, 7); K.ground();
        K.rect(P.white, 45, 20, 6, 30); K.rect(P.stone[2], 49, 20, 2, 30); K.rect(P.stone[3], 41, 48, 14, 2);
        K.poly(P.white, [28, 10, 68, 10, 51, 24, 45, 24]); K.poly(P.stone[1], [50, 10, 68, 10, 51, 24]);
        K.rect(P.teal, 28, 7, 40, 3); K.rect(P.white, 29, 5, 38, 2);
      },
      // 4 TV Tower: the tall concrete shaft, the round pod and the mast
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 26, 20); K.skyline(GY, 17, 6); K.ground();
        K.poly(P.stone[0], [43, GY, 46, 18, 50, 18, 53, GY]); K.poly(P.stone[2], [48, GY, 48, 18, 50, 18, 53, GY]);
        K.rect(P.stone[1], 40, 16, 16, 2); K.rect(P.glass[3], 39, 12, 18, 4); K.wins(P.glass[2], 40, 13, 16, 2, 2, 2); K.rect(P.stone[1], 41, 10, 14, 2);
        K.rect(P.stone[3], 47, 0, 2, 10);
      },
      // 5 Al Faisaliah: the glass pyramid tower with its golden globe under the spire
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 18, 18); K.skyline(GY, 25, 8); K.ground();
        K.poly('#c6b58e', [30, 46, 66, 46, 50, 12, 46, 12]); K.poly('#a8986f', [48, 46, 66, 46, 50, 12, 48, 12]);
        K.line(P.stone[1], 30, 46, 46, 8); K.line(P.stone[1], 66, 46, 50, 8);
        K.wins('#8f8160', 38, 22, 20, 22, 2, 3, (i) => Math.abs(i - 48) < 10);
        K.oval(P.gold, 48, 9, 4, 4); K.rect(P.white, 47, 1, 2, 5); K.rect(P.stone[2], 26, 44, 44, 6);
      },
      // 6 Kingdom Centre: the tall tower whose top opens in a curve, the Sky Bridge across it
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.skyline(GY, 33, 8); K.ground();
        const body = [32, 44, 32, 22, 34, 8, 40, 0, 42, 0, 48, 22, 54, 0, 56, 0, 62, 8, 64, 22, 64, 44];
        K.poly(P.glass[1], body); K.poly(P.glass[0], [52, 44, 52, 16, 54, 0, 56, 0, 62, 8, 64, 22, 64, 44]);
        K.wins(P.glass[3], 34, 22, 28, 20, 2, 3);
        K.rect(P.white, 41, 12, 14, 2); K.rect(P.stone[2], 20, 42, 56, 8); K.wins(P.win, 22, 44, 52, 4, 3, 2); K.road();
      },
      // 7 KAFD: the cluster of new towers led by the tall cut crystal tower
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 8, 16); K.ground();
        for (const [x, w, h, c] of [[4, 11, 26, 0], [16, 9, 34, 3], [62, 12, 30, 2], [76, 9, 38, 0], [86, 10, 22, 1]]) glassTower(K, P.glass[c], x, GY - h, w, h, P.glass[2]);
        K.oval(P.glass[0], 33, 34, 5, 16); K.rect(P.glass[0], 28, 34, 10, 16);
        K.rect(P.glass[2], 40, 10, 16, 40); K.rect(P.glass[1], 48, 10, 8, 40); K.poly(P.glass[2], [40, 10, 56, 10, 48, 0]); K.poly(P.glass[1], [48, 10, 56, 10, 48, 0]);
        K.wins(P.white, 42, 12, 12, 36, 3, 4);
      },
      // 8 Riyadh Park: curved modern glass wave roof + glowing plaza fountain
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 9, 4); K.skyline(GY, 37, 6); K.ground();
        K.rect(P.stone[0], 6, 32, 84, 18); K.poly(P.glass[1], [16, 32, 34, 21, 62, 21, 80, 32]); K.checker(P.glass[3], 32, 22, 32, 9);
        K.rect(P.white, 34, 34, 28, 6); for (let x = 37; x < 60; x += 4) K.rect('#1f6e43', x, 36, 2 + (x % 3 === 1), 3);
        K.rect(P.glass[0], 14, 42, 68, 8); K.oval('#5fc8e8', 48, 52, 10, 2); K.palm(4, 50, 14); K.palm(92, 50, 13); K.road();
      },
      // 9 Boulevard City: bright glowing neon arch, giant LED billboards & night plaza
      (K) => {
        const P = K.P; K.sky(P.night);
        if (!K.lock) for (const [x, y] of [[10, 4], [30, 9], [70, 5], [86, 12], [52, 3], [20, 16]]) K.px(P.white, x, y);
        for (let k = 0; k < 6; k++) { const x = k * 16, h = 15 + (k * 7) % 12; K.rect('#3c354c', x, GY - h, 15, h); K.rect(P.neon[k % 5], x + 2, GY - h + 3, 11, 3); }
        K.ground('#3a3446', '#2a2436');
        for (let k = 0; k <= 44; k++) {
          const a = Math.PI * k / 44, x = 48 - Math.cos(a) * 23, y = GY - Math.sin(a) * 27;
          K.rect('#4a3875', x - 2, y - 2, 4, 4); K.rect(P.neon[2], x - 1, y - 1, 2, 2);
        }
        for (const x of [12, 84]) { K.rect('#8a9099', x, 28, 1, 22); K.oval('#fff1c2', x + 0.5, 27, 2.5, 2.5); }
      },
      // 10 Diriyah: mud brick houses and towers stacked on the low hill by the wadi
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 9, 4); K.ground();
        K.poly('#b0915f', [0, GY, 10, 36, 86, 34, 96, 44, 96, GY]);
        for (const [x, y, w, h, c] of [[8, 30, 14, 10, 1], [22, 26, 12, 14, 0], [40, 22, 16, 18, 1], [58, 28, 12, 12, 2], [70, 24, 14, 14, 0], [32, 34, 12, 8, 2]]) {
          K.rect(P.mud[c], x, y, w, h); K.merlons(P.mud[c], x, x + w, y); K.rect(P.mud[3], x + 2, y + 3, 1, 2); K.rect(P.mud[3], x + w - 4, y + 3, 1, 2);
        }
        for (const [x, y, h] of [[36, 12, 12], [62, 16, 12], [18, 20, 8]]) { K.rect(P.mud[0], x, y, 5, h); K.rect(P.mud[2], x + 3, y, 2, h); K.rect(P.mud[3], x - 1, y, 7, 1); }
        K.palm(4, 50, 10); K.palm(88, 52, 14); K.palm(78, 54, 11);
      }
    ],
    karachi: [
      // 0 Mazar-e-Quaid: the white tomb with tall pointed arches and its dome, on the terraced garden
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(78, 9, 16); K.skyline(GY, 81, 6); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[2], 18, 44, 60, 6); K.rect(P.white, 26, 40, 44, 4);
        K.rect(P.white, 32, 22, 32, 18); K.rect(P.stone[1], 60, 22, 4, 18);
        for (const x of [36, 54]) { K.rect(P.shade, x, 28, 3, 12); K.poly(P.shade, [x, 28, x + 3, 28, x + 1.5, 25]); }
        K.rect(P.shade, 44, 26, 8, 14); K.poly(P.shade, [44, 26, 52, 26, 48, 21]);
        K.oval(P.white, 48, 22, 13, 13, 'top'); K.oval(P.stone[1], 53, 20, 6, 9, 'top'); K.rect(P.stone[2], 47.5, 6, 1, 4);
      },
      // 1 Empress Market: the long stone hall with arches and its tall clock tower
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(14, 10, 4); K.skyline(GY, 13, 8); K.ground();
        K.rect(P.sand[0], 8, 34, 80, 16); K.poly(P.roof, [6, 34, 90, 34, 80, 28, 16, 28]);
        for (let x = 11; x < 86; x += 6) { K.rect(P.dark, x, 40, 3, 7); K.px(P.dark, x + 1, 39); }
        K.rect(P.sand[0], 42, 8, 12, 26); K.rect(P.sand[1], 51, 8, 3, 26); K.oval(P.white, 48, 16, 3, 3); K.px(P.dark, 48, 15); K.px(P.dark, 49, 16);
        K.poly(P.roof, [40, 8, 56, 8, 48, 0]); for (const x of [41, 54]) K.rect(P.sand[0], x, 5, 1, 3);
        for (let x = 12; x < 86; x += 10) { K.poly(P.awn[(x / 10 | 0) % P.awn.length], [x, 52, x + 8, 52, x + 4, 49]); K.rect(P.stone[3], x + 4, 52, 1, 3); }
      },
      // 2 Frere Hall: the Venetian Gothic hall and its square tower over the lawns
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 10, 18); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 22, 30, 46, 20); for (const y of [36, 42]) K.rect(P.stone[3], 22, y, 46, 1);
        for (let x = 25; x < 66; x += 5) { K.rect(P.dark, x, 38, 2, 4); K.rect(P.dark, x, 44, 2, 5); }
        K.poly(P.roof, [20, 30, 70, 30, 62, 24, 28, 24]);
        K.rect(P.stone[1], 40, 10, 10, 20); K.rect(P.stone[2], 47, 10, 3, 20); K.rect(P.dark, 44, 16, 2, 5); K.poly(P.roof, [38, 10, 52, 10, 45, 2]);
        for (const [x, r] of [[10, 8], [80, 9], [90, 6]]) { K.rect(P.wood, x, GY - 4, 1, 4); K.oval(P.green[1], x, GY - r, r * 0.8, r * 0.7); }
      },
      // 3 Mohatta Palace: pink stone, arched windows, a dome in the middle and little domed pavilions on the corners
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 9, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.pink[0], 16, 28, 64, 22); K.rect(P.pink[1], 16, 38, 64, 1); K.rect(P.pink[1], 16, 27, 64, 2);
        for (let x = 20; x < 78; x += 7) { K.rect(P.dark, x, 31, 3, 5); K.px(P.dark, x + 1, 30); K.rect(P.dark, x, 42, 3, 7); K.px(P.dark, x + 1, 41); }
        K.rect(P.pink[0], 42, 20, 12, 7); K.oval(P.pink[1], 48, 20, 7, 8, 'top'); K.rect(P.pink[2], 47.5, 9, 1, 3);
        for (const x of [17, 73]) { K.rect(P.pink[1], x, 22, 1, 5); K.rect(P.pink[1], x + 5, 22, 1, 5); K.oval(P.pink[1], x + 3, 22, 4, 4, 'top'); }
      },
      // 4 Teen Talwar: three white swords on a roundabout in Clifton
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 10, 18); K.skyline(GY, 31, 14); K.ground();
        K.oval(P.green[0], 48, 52, 30, 4); K.rect(P.stone[2], 40, 44, 16, 6);
        for (const [x, lean] of [[42, -2], [48, 0], [54, 2]]) { K.line(P.white, x, 44, x + lean, 8); K.line(P.white, x + 1, 44, x + 1 + lean, 8); K.rect(P.white, x - 2, 38, 6, 1); K.px(P.white, x + lean + 0.5, 6); }
        K.road();
      },
      // 5 Bahria Icon Tower: the tallest tower in Pakistan, slim glass that narrows towards the top, by the sea
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.skyline(GY, 51, 16); K.ground();
        K.rect(P.glass[1], 40, 14, 12, 36); K.rect(P.glass[0], 48, 14, 4, 36); K.wins(P.glass[3], 41, 16, 6, 33, 2, 3);
        K.rect(P.glass[1], 42, 4, 8, 10); K.poly(P.glass[1], [42, 4, 50, 4, 46, 0]); K.rect(P.glass[2], 58, 24, 8, 26); K.wins(P.glass[3], 59, 26, 6, 23, 2, 3);
        K.rect(P.stone[1], 34, 44, 36, 6); K.road();
      },
      // 6 Sea View: camels on the sand, bright stalls and the waves of the Arabian Sea
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(78, 12, 5); K.cloud(24, 8, 16);
        if (!K.lock) { K.rect(P.sea[0], 0, 34, W, 8); K.checker(P.foam, 0, 41, W, 1); K.rect(P.sea[1], 0, 37, W, 1); }
        K.ground(P.sand[0], P.sand[1], 42);
        const camelPx = (x, y, c) => { K.rect(P.camel, x, y - 7, 8, 3); K.rect(P.camel, x + 2, y - 9, 4, 2); K.rect(c, x + 1, y - 8, 6, 1); for (const dx of [0, 2, 5, 7]) K.rect(P.camel, x + dx, y - 4, 1, 4); K.line(P.camel, x + 8, y - 6, x + 10, y - 10); K.rect(P.camel, x + 9, y - 11, 3, 2); };
        camelPx(20, 56, P.red); camelPx(52, 58, P.awn[1]);
        for (const [x, c] of [[70, 0], [82, 2]]) { K.rect(P.stone[0], x, 46, 9, 5); K.rect(P.awn[c], x - 1, 44, 11, 2); }
      },
      // 7 Masjid-e-Tooba: one great shallow white dome and a single tall minaret
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 10, 18); K.skyline(GY, 17, 6); K.ground();
        K.rect(P.stone[1], 14, 40, 56, 10); for (let x = 17; x < 68; x += 5) K.rect(P.shade, x, 43, 2, 4);
        K.oval(P.white, 42, 40, 29, 12, 'top'); K.oval(P.stone[0], 48, 38, 18, 7, 'top');
        K.rect(P.white, 78, 8, 3, 42); K.rect(P.stone[2], 77, 22, 5, 2); K.poly(P.white, [78, 8, 81, 8, 79.5, 2]);
      },
      // 8 Merewether Tower: the Gothic clock tower of yellow stone at the end of the old business street
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.skyline(GY, 91, 10); K.ground();
        K.rect(P.sand[0], 42, 18, 12, 32); K.rect(P.sand[1], 51, 18, 3, 32); K.rect(P.sand[0], 39, 42, 18, 8);
        K.rect(P.dark, 46, 44, 4, 6); K.px(P.dark, 47, 43); K.rect(P.dark, 47, 30, 2, 6);
        K.oval(P.white, 48, 23, 3, 3); K.px(P.dark, 48, 22); K.px(P.dark, 49, 23);
        K.poly(P.sand[1], [41, 18, 55, 18, 48, 4]); for (const x of [41, 54]) K.rect(P.sand[0], x, 14, 1, 4);
        K.road();
      }
    ],
    mumbai: [
      // 0 Gateway of India: the yellow stone arch on the harbour, the red domes of the Taj hotel behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 10, 4);
        if (!K.lock) { K.rect(P.sea[0], 0, 40, W, 10); K.rect(P.sea[1], 0, 44, W, 1); }
        K.ground(P.stone[2], P.stone[3], 48);
        K.rect(P.stone[1], 50, 18, 40, 22); K.wins(P.shade, 52, 21, 36, 17, 2, 3);
        K.oval(P.redDome, 70, 18, 7, 8, 'top'); for (const x of [54, 86]) K.oval(P.redDome, x, 18, 3, 4, 'top');
        K.rect(P.basalt[0], 10, 16, 32, 32); K.rect(P.basalt[1], 38, 16, 4, 32);
        K.rect(P.shade, 20, 28, 12, 20); K.oval(P.shade, 26, 28, 6, 6, 'top');
        for (const x of [12, 37]) { K.rect(P.basalt[0], x, 10, 3, 6); K.oval(P.basalt[0], x + 1.5, 10, 2, 3, 'top'); }
        K.oval(P.basalt[0], 26, 16, 6, 4, 'top');
      },
      // 1 CSMT: the Gothic railway terminus with its ribbed dome and turrets
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 8, 16); K.ground();
        K.rect(P.basalt[0], 6, 32, 84, 18); for (const y of [38, 44]) K.rect(P.redDome, 6, y, 84, 1);
        for (let x = 9; x < 88; x += 5) { K.rect(P.shade, x, 40, 2, 4); K.rect(P.shade, x, 46, 2, 4); }
        K.rect(P.basalt[0], 38, 20, 20, 12); K.rect(P.basalt[1], 54, 20, 4, 12);
        K.oval(P.stone[2], 48, 20, 9, 11, 'top'); for (const x of [42, 48, 54]) K.line(P.redDome, 48, 9, x, 20);
        K.rect(P.basalt[1], 47.5, 4, 1, 5);
        for (const x of [6, 36, 59, 88]) { K.rect(P.basalt[0], x, 24, 2, 8); K.poly(P.stone[2], [x - 1, 24, x + 3, 24, x + 1, 19]); }
      },
      // 2 Rajabai Clock Tower: the slim Gothic tower over the university gardens
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 8, 38, 34, 12); for (let x = 10; x < 40; x += 4) K.rect(P.shade, x, 42, 2, 5);
        K.rect(P.stone[1], 48, 14, 10, 36); K.rect(P.stone[2], 55, 14, 3, 36); for (const y of [24, 34]) K.rect(P.basalt[1], 48, y, 10, 1);
        K.oval(P.white, 53, 18, 3, 3); K.px(P.dark, 53, 17); K.px(P.dark, 54, 18);
        K.rect(P.stone[1], 49, 8, 8, 6); K.rect(P.shade, 52, 9, 2, 4); K.poly(P.basalt[1], [48, 8, 58, 8, 53, 0]);
        for (const [x, r] of [[70, 7], [82, 9], [92, 6]]) { K.rect(P.wood, x, GY - 4, 1, 4); K.oval(P.green[1], x, GY - r, r * 0.8, r * 0.7); }
      },
      // 3 Wankhede Stadium: the white sail roofs of the cricket ground and its floodlights
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(30, 9, 18); K.ground();
        K.rect(P.stone[2], 12, 34, 72, 16); K.rect(P.glass[2], 12, 38, 72, 6);
        for (let x = 12; x < 84; x += 9) K.poly(P.white, [x, 34, x + 9, 34, x + 4.5, 28]);
        for (const x of [8, 88]) { K.rect(P.stone[3], x, 8, 1, 42); K.rect('#fff6d8', x - 2, 6, 5, 3); }
        K.road();
      },
      // 4 Chowpatty: the city beach, stalls with bright awnings and kites over the sand
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 14, 5);
        if (!K.lock) { K.rect(P.sea[0], 0, 32, W, 8); K.checker(P.foam, 0, 39, W, 1); K.rect(P.sea[1], 0, 35, W, 1); }
        K.ground(P.sand[0], P.sand[1], 40);
        for (const [x, c] of [[10, 0], [26, 1], [42, 4], [58, 2], [74, 3]]) { K.rect(P.stone[0], x, 46, 10, 5); K.rect(P.awn[c], x - 1, 44, 12, 2); }
        for (const [x, y, c] of [[20, 10, 0], [54, 6, 1], [70, 14, 2]]) { K.poly(P.awn[c], [x, y - 2, x + 2, y, x, y + 2, x - 2, y]); K.line(P.stone[3], x, y + 2, x + 4, y + 10); }
      },
      // 5 Antilia: floors stacked out of line, with gardens hanging off the terraces
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(74, 10, 16); K.skyline(GY, 103, 10); K.ground();
        let y = 50;
        [[36, 22, 6], [40, 18, 4], [34, 22, 5], [38, 20, 6], [35, 22, 4], [39, 18, 5], [36, 20, 4]].forEach(([x, w, h], i) => {
          y -= h; K.rect(P.glass[i % 2], x, y, w, h - 1); K.rect(P.stone[2], x - 2, y + h - 1, w + 4, 1); if (i % 2) K.rect(P.green[0], x - 1, y + h - 2, w + 2, 1);
        });
        K.rect(P.stone[2], 58, 20, 3, 30); K.road();
      },
      // 6 Haji Ali: the white shrine on its rock in the sea, at the end of the causeway
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 12, 5); K.cloud(70, 8, 16);
        if (!K.lock) { K.rect(P.sea[0], 0, 34, W, H - 34); K.rect(P.sea[1], 0, 40, W, 1); K.rect(P.sea[1], 0, 46, W, 1); K.rect(P.sea[1], 0, 54, W, 1); }
        else K.ground(P.sea[0], P.sea[1], 34);
        K.rect(P.stone[3], 30, 36, 40, 3); K.rect(P.stone[2], 48, 39, 4, 11);
        K.rect(P.white, 36, 28, 28, 8); K.oval(P.white, 50, 28, 6, 8, 'top'); for (const x of [39, 61]) K.oval(P.white, x, 28, 2.5, 3, 'top');
        K.rect(P.white, 66, 14, 2, 22); K.poly(P.white, [66, 14, 68, 14, 67, 10]);
      },
      // 7 Sea Link: the long bridge over the bay with cables fanning from its towers
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 16, 5);
        if (!K.lock) { K.rect(P.sea[0], 0, 38, W, 12); K.rect(P.sea[1], 0, 44, W, 1); }
        K.ground(P.sea[0], P.sea[1], 46);
        K.rect(P.stone[2], 0, 34, W, 2); for (let x = 4; x < W; x += 10) K.rect(P.stone[3], x, 36, 1, 8);
        for (const t of [30, 66]) { K.rect(P.stone[1], t, 6, 2, 28); for (let k = 1; k <= 6; k++) { K.line(P.stone[0], t + 1, 8 + k, t + 1 - k * 4, 34); K.line(P.stone[0], t + 1, 8 + k, t + 1 + k * 4, 34); } }
      },
      // 8 Worli: the new white and glass towers over the old mill district
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(14, 10, 4); K.ground();
        for (const [x, y, w, c] of [[26, 4, 12, 0], [44, 12, 10, 1], [60, 20, 10, 2], [12, 22, 9, 1], [76, 26, 9, 0]]) { K.rect(P.glass[c], x, y, w, GY - y); K.wins(P.glass[3], x + 1, y + 2, w - 2, GY - y - 3, 2, 3); K.rect(P.stone[1], x + 2, y - 2, w - 4, 2); }
        K.rect(P.stone[2], 0, 44, W, 6); K.road();
      }
    ],
    dhaka: [
      // 0 Sangsad Bhaban: Kahn's concrete parliament with its round and triangle holes, over the lake
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 9, 16);
        if (!K.lock) { K.rect(P.water[0], 0, 42, W, 8); K.rect(P.water[1], 0, 45, W, 1); }
        K.ground(P.green[0], P.green[1], 50);
        for (const [x, w, h, tri] of [[8, 22, 26, 1], [30, 16, 34, 0], [46, 18, 30, 1], [64, 24, 26, 0]]) {
          K.rect(P.stone[2], x, 42 - h, w, h); K.rect(P.stone[3], x + w - 2, 42 - h, 2, h);
          const cx = x + w / 2, cy = 42 - h * 0.55; if (tri) K.poly(P.dark, [cx - 4, cy + 3, cx + 4, cy + 3, cx, cy - 4]); else K.oval(P.dark, cx, cy, 3.5, 3.5);
        }
      },
      // 1 Shaheed Minar: white columns, the middle one bent forward, before a red sun
      (K) => {
        const P = K.P; K.sky(P.sky); K.skyline(GY, 37, 6); K.ground();
        K.oval(P.red, 48, 26, 11, 11); K.rect(P.stone[2], 16, 44, 64, 6); K.rect(P.stone[1], 22, 41, 52, 3);
        const col = (x, top, w) => { K.rect(P.white, x, top, 1, 41 - top); K.rect(P.white, x + w, top, 1, 41 - top); for (let y = top + 4; y < 40; y += 5) K.rect(P.white, x, y, w + 1, 1); };
        col(44, 16, 8); K.line(P.white, 44, 16, 42, 10); K.line(P.white, 52, 16, 50, 10); K.rect(P.white, 42, 10, 9, 1);
        col(34, 22, 5); col(57, 22, 5); col(26, 28, 4); col(66, 28, 4);
      },
      // 2 Curzon Hall: the red brick hall with Mughal arches and little domed kiosks
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 9, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.brick[0], 12, 30, 72, 20); for (const y of [38, 30]) K.rect(P.stone[1], 12, y, 72, 1);
        for (let x = 15; x < 82; x += 5) { K.rect(P.dark, x, 42, 2, 6); K.px(P.dark, x + 0.5, 41); K.rect(P.dark, x, 33, 2, 4); }
        K.rect(P.brick[0], 40, 22, 16, 28); K.rect(P.dark, 45, 38, 6, 12); K.oval(P.dark, 48, 38, 3, 3, 'top'); K.oval(P.stone[1], 48, 22, 5, 6, 'top');
        for (const x of [14, 36, 58, 80]) { K.rect(P.stone[1], x, 26, 1, 4); K.rect(P.stone[1], x + 2, 26, 1, 4); K.oval(P.stone[1], x + 1.5, 26, 2.5, 3, 'top'); }
      },
      // 3 Hatirjheel: the lake with its curved white bridges
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.skyline(GY - 12, 59, 12);
        K.ground(P.water[0], P.water[1], 36); if (!K.lock) { K.rect(P.water[1], 0, 42, W, 1); K.rect(P.water[1], 0, 48, W, 1); }
        for (const [x, w] of [[6, 40], [52, 40]]) { for (let k = 0; k <= w; k++) { const f = k / w, y = 36 - Math.sin(f * Math.PI) * 8; K.rect(P.white, x + k, y, 1, 2); } }
        for (const x of [44, 48]) K.rect(P.foam, x, 30, 1, 6);
      },
      // 4 Gulshan: glass towers by the lake
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 8, 18);
        for (const [x, y, w, c] of [[30, 6, 12, 0], [46, 14, 10, 1], [62, 20, 10, 2], [14, 22, 10, 3], [78, 28, 9, 0]]) { K.rect(P.glass[c], x, y, w, 42 - y); K.wins(P.stone[0], x + 1, y + 2, w - 2, 40 - y - 3, 2, 3); }
        K.ground(P.water[0], P.water[1], 42); if (!K.lock) K.rect(P.green[0], 0, 42, W, 2);
      },
      // 5 Baitul Mukarram: the plain white cube of the national mosque
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.skyline(GY, 47, 8); K.ground();
        K.rect(P.white, 32, 14, 32, 30); K.rect(P.stone[2], 31, 13, 34, 2); K.rect(P.stone[1], 58, 15, 6, 29);
        for (let y = 18; y < 40; y += 6) for (let x = 35; x < 58; x += 5) K.rect(P.shade, x, y, 2, 3);
        K.rect(P.stone[1], 16, 44, 64, 6); for (let x = 19; x < 78; x += 5) K.rect(P.shade, x, 46, 2, 4);
      },
      // 6 Ahsan Manzil: the Pink Palace on the river, its tall dome over a wide stair
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 9, 16);
        K.ground(P.water[0], P.water[1], 46);
        K.rect(P.pink[0], 10, 26, 76, 18); for (const y of [34, 26]) K.rect(P.stone[0], 10, y, 76, 1);
        for (let x = 13; x < 84; x += 5) { K.rect(P.dark, x, 37, 2, 5); K.rect(P.dark, x, 29, 2, 4); }
        K.rect(P.pink[0], 42, 18, 12, 8); K.oval(P.pink[1], 48, 18, 6, 10, 'top'); K.rect(P.stone[0], 47.5, 5, 1, 3);
        K.poly(P.stone[1], [36, 46, 60, 46, 54, 40, 42, 40]);
      },
      // 7 Lalbagh Fort: the Mughal fort of red brick and the domed tomb of Pari Bibi
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 36, 24, 24, 20); for (const x of [40, 52]) { K.rect(P.dark, x, 32, 4, 10); K.oval(P.dark, x + 2, 32, 2, 2, 'top'); }
        K.oval('#b8a070', 48, 24, 7, 8, 'top'); for (const x of [37, 59]) K.oval(P.stone[1], x, 24, 2, 3, 'top');
        K.rect(P.brick[0], 0, 42, W, 8); K.rect(P.brick[1], 0, 42, W, 1);
        K.rect(P.brick[0], 74, 32, 14, 18); K.rect(P.dark, 79, 40, 4, 10); K.oval(P.dark, 81, 40, 2, 2, 'top');
        for (const x of [72, 88]) { K.rect(P.brick[0], x, 28, 2, 22); K.oval(P.stone[1], x + 1, 28, 2, 3, 'top'); }
      },
      // 8 Shapla Chattar: the white water lily fountain in Motijheel
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(74, 10, 16); K.skyline(GY, 89, 14); K.ground();
        K.oval(P.green[0], 48, 50, 34, 4); K.rect(P.stone[2], 26, 44, 44, 4); K.rect(P.water[1], 28, 44, 40, 2);
        K.rect(P.white, 47, 30, 2, 14);
        for (const [x, y, w, h] of [[38, 18, 6, 12], [52, 18, 6, 12], [44, 14, 8, 14], [32, 24, 6, 8], [58, 24, 6, 8]]) K.oval(P.white, x + w / 2, y + h / 2, w / 2, h / 2);
        K.oval('#f2d060', 48, 26, 2, 2); K.road();
      }
    ],
    tehran: [
      // 0 Azadi Tower: the white marble arch that sweeps up from four legs, in its great square
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(78, 9, 16); K.skyline(GY, 113, 6); K.ground();
        for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const y = 46 - k * 3, f = k / 9, x = 48 + s * (14 - f * f * 8), w = 8 - f * 3; K.rect(k % 2 ? P.stone[0] : P.shade, x - w / 2, y, w, 3); }
        K.rect(P.stone[0], 38, 14, 20, 6); K.rect(P.shade, 42, 10, 12, 4);
        for (let k = 0; k < 6; k++) { const y = 26 - k * 2, hw = 8 - k * 1.4; K.rect(P.stone[0], 40, y, 8 - hw + 0.01, 2); K.rect(P.stone[0], 56 - (8 - hw), y, 8 - hw, 2); }
        K.rect(P.tile[0], 44, 16, 2, 2); K.rect(P.tile[0], 50, 16, 2, 2);
        K.rect(P.stone[2], 0, 48, W, 2);
      },
      // 1 Milad Tower: the slim concrete shaft, the big pod and the mast
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.skyline(GY, 127, 10); K.ground();
        K.rect(P.stone[2], 46, 18, 4, 32); K.rect(P.stone[3], 49, 18, 1, 32);
        K.oval(P.glass[2], 48, 16, 8, 3); K.rect(P.stone[0], 40, 13, 16, 3); K.oval(P.glass[2], 48, 12, 7, 2);
        K.rect(P.stone[0], 47.5, 0, 1, 11); K.rect(P.stone[2], 40, 46, 16, 4);
      },
      // 2 Tabiat Bridge: the walking bridge over the highway on its tree-like legs
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(30, 10, 18); K.ground(P.green[0], P.green[1]); K.road();
        K.rect(P.wood, 0, 24, W, 2); K.rect(P.wood, 0, 31, W, 2); K.rect(P.stone[1], 0, 22, W, 1);
        for (const x of [12, 36, 60, 84]) { K.rect(P.stone[1], x, 33, 2, 15); K.line(P.stone[1], x + 1, 38, x - 4, 33); K.line(P.stone[1], x + 1, 38, x + 6, 33); K.line(P.stone[1], x + 1, 31, x - 3, 26); K.line(P.stone[1], x + 1, 31, x + 5, 26); }
        for (const [x, h] of [[4, 12], [92, 10]]) K.poly(P.green[1], [x - 3, GY, x + 3, GY, x, GY - h]);
      },
      // 3 Golestan Palace: tiled walls round the garden pool and the Shams-ol-Emareh tower
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 9, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.tile[0], 6, 30, 60, 16); for (let x = 8; x < 64; x += 4) K.rect(P.yellow, x, 32, 1, 12);
        K.rect(P.stone[0], 28, 26, 16, 20); K.rect(P.dark, 32, 32, 8, 14); K.oval(P.dark, 36, 32, 4, 4, 'top');
        K.rect(P.stone[0], 70, 12, 14, 34); for (let y = 16; y < 44; y += 6) K.rect(P.tile[0], 72, y, 10, 3);
        for (const x of [70, 80]) { K.rect(P.stone[0], x, 6, 4, 6); K.poly(P.tile[0], [x - 1, 6, x + 5, 6, x + 2, 2]); }
        K.rect(P.water, 30, 47, 12, 3);
      },
      // 4 Grand Bazaar: brick halls under rows of little domes, and the tiled gate
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 8, 16); K.ground();
        for (const [y, c] of [[30, 1], [36, 0]]) { K.rect(P.brick[c], 0, y, W, 14); for (let x = 3; x < W; x += 8) K.oval(P.brick[c], x + 2, y, 3.5, 3, 'top'); }
        K.rect(P.tile[0], 38, 26, 20, 24); K.rect(P.dark, 43, 36, 10, 14); K.oval(P.dark, 48, 36, 5, 5, 'top');
        for (let x = 40; x < 57; x += 4) K.rect(P.yellow, x, 28, 2, 2);
      },
      // 5 Bagh-e Melli: the blue tiled gate with its tall pillars and crown of arches
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.skyline(GY, 131, 8); K.ground();
        K.rect(P.tile[0], 30, 20, 36, 30); K.rect(P.dark, 40, 30, 16, 20); K.oval(P.dark, 48, 30, 8, 7, 'top');
        for (const x of [24, 66]) { K.rect(P.tile[1], x, 12, 6, 38); K.rect(P.stone[1], x - 1, 10, 8, 2); for (let y = 16; y < 46; y += 7) K.rect(P.stone[1], x + 2, y, 2, 2); }
        for (let x = 32; x < 64; x += 8) { K.rect(P.tile[0], x, 14, 6, 6); K.oval(P.tile[1], x + 3, 16, 2, 2, 'top'); }
      },
      // 6 City Theatre: the round brick drum ringed by tall columns
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 10, 18); K.ground(P.green[0], P.green[1]);
        K.rect(P.brick[1], 24, 22, 48, 26); K.rect(P.tile[2], 24, 22, 48, 5); K.rect(P.stone[1], 22, 20, 52, 2);
        for (let x = 24; x <= 72; x += 5) K.rect(P.stone[0], x, 27, 2, 21);
        for (const x of [10, 86]) { K.rect(P.wood, x, GY - 4, 1, 4); K.oval(P.green[1], x, GY - 7, 5, 4); }
      },
      // 7 Alborz: the snowy wall of mountains behind the city, Damavand alone in the east
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(20, 8, 4);
        K.poly(P.rock[0], [0, 40, 10, 22, 20, 30, 32, 16, 44, 28, 56, 18, 68, 30, 80, 24, 96, 34, 96, 44, 0, 44]);
        if (!K.lock) for (const [x, y] of [[10, 22], [32, 16], [56, 18], [80, 24]]) K.poly(P.snow, [x - 4, y + 4, x + 4, y + 4, x, y]);
        K.poly(P.rock[1], [70, 44, 86, 8, 96, 30, 96, 44]); if (!K.lock) K.poly(P.snow, [82, 14, 90, 14, 86, 8]);
        K.skyline(GY, 137, 12); K.ground();
      }
    ],
    havana: [
      // 0 El Capitolio: the white capitol with its tall dome over the portico, an old American car in front
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 8, 14); K.ground();
        K.rect(P.stone[1], 4, 32, 88, 14); K.rect(P.stone[2], 4, 31, 88, 1); for (let x = 7; x < 90; x += 4) if (Math.abs(x - 48) > 9) K.rect(P.dark, x, 36, 1, 6);
        for (let x = 40; x <= 56; x += 2) K.rect(P.stone[0], x, 34, 1, 12); K.poly(P.stone[0], [38, 34, 58, 34, 48, 29]);
        K.rect(P.stone[1], 40, 22, 16, 8); for (let x = 41; x < 56; x += 2) K.rect(P.stone[2], x, 23, 1, 6);
        K.oval(P.stone[0], 48, 22, 8, 13, 'top'); K.rect(P.stone[1], 46.5, 6, 3, 4); K.rect(P.shade, 47.5, 3, 1, 3);
        K.rect(P.stone[2], 30, 46, 36, 4);
        K.rect(P.car[0], 66, 48, 16, 4); K.rect(P.stone[0], 70, 46, 7, 2); K.oval(P.black, 69, 52, 2, 2); K.oval(P.black, 79, 52, 2, 2); K.rect(P.stone[0], 81, 49, 2, 1);
      },
      // 1 the Cathedral: the wavy coral stone front between two bell towers
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.coral[0], 34, 22, 28, 28); for (let k = 0; k < 5; k++) K.oval(P.coral[0], 37 + k * 5.5, 22, 2.8, 2 + Math.sin(k / 4 * Math.PI) * 5, 'top');
        for (const x of [40, 56]) { K.rect(P.coral[1], x, 26, 1, 24); }
        K.rect(P.dark, 46, 40, 4, 10); K.oval(P.dark, 48, 40, 2, 2, 'top'); K.rect(P.dark, 47, 28, 2, 4);
        for (const [x, top] of [[24, 10], [62, 14]]) { K.rect(P.coral[0], x, top, 10, 50 - top); K.rect(P.dark, x + 3, top + 3, 4, 5); K.oval(P.coral[1], x + 5, top, 4, 4, 'top'); }
        for (const [x, c] of [[2, 0], [80, 2]]) K.rect(P.pastel[c], x, 34, 14, 16);
      },
      // 2 El Morro: the castle on the rocks at the harbour mouth, and its lighthouse
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(24, 10, 16);
        if (!K.lock) { K.rect(P.sea[0], 0, 36, W, H - 36); K.rect(P.sea[1], 0, 42, W, 1); K.rect(P.sea[1], 0, 50, W, 1); K.checker(P.foam, 0, 56, W, 1); }
        else K.ground(P.sea[0], P.sea[1], 36);
        K.poly('#6a6258', [8, 44, 20, 34, 84, 34, 92, 44]);
        K.poly(P.coral[0], [18, 34, 24, 24, 76, 24, 80, 34]); K.rect(P.coral[1], 30, 18, 30, 6);
        for (let x = 25; x < 76; x += 6) K.rect(P.coral[0], x, 22, 3, 2);
        K.rect(P.white, 68, 4, 4, 20); K.rect(P.dark, 67, 4, 6, 1); K.rect('#fff2c0', 69, 1, 2, 3); K.px(P.red, 69.5, 0);
      },
      // 3 Hotel Nacional: cream walls, two towers with red tile roofs, palms in front
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.cream, 14, 26, 68, 22); K.wins(P.dark, 18, 29, 60, 17, 2, 3);
        for (const x of [36, 54]) { K.rect(P.cream, x, 12, 8, 36); K.poly(P.tile, [x - 1, 12, x + 9, 12, x + 4, 7]); K.wins(P.dark, x + 2, 15, 4, 30, 2, 3); }
        for (const x of [14, 70]) K.poly(P.tile, [x - 1, 26, x + 13, 26, x + 6, 22]);
        for (const x of [10, 28, 64, 86]) K.palm(x, GY + 1, 16);
      },
      // 4 Habana Libre: the tall 1950s hotel slab and the round Coppelia ice cream hall
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 9, 16); K.skyline(GY, 151, 8); K.ground();
        K.rect(P.stone[1], 30, 4, 18, 40); for (let y = 6; y < 44; y += 3) K.rect(P.glass[2], 30, y, 18, 1);
        K.rect(P.stone[0], 22, 38, 34, 12); K.rect('#e89a40', 24, 41, 30, 3);
        K.rect(P.stone[0], 70, 40, 3, 10); K.oval(P.stone[0], 71.5, 40, 12, 2.5); K.oval(P.green[1], 60, 46, 4, 4); K.oval(P.green[1], 84, 46, 4, 4);
      },
      // 5 Plaza de la Revolución: the star-shaped Martí tower and the steel face of Che on the ministry
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[2], 20, 6, 6, 40); K.rect(P.stone[1], 18, 8, 2, 38); K.rect(P.stone[1], 26, 8, 2, 38); K.rect(P.stone[3], 21, 2, 4, 4);
        K.rect(P.stone[2], 12, 44, 22, 6);
        K.rect(P.stone[1], 44, 18, 48, 30);
        K.line(P.steel, 56, 22, 80, 22); K.line(P.steel, 56, 22, 56, 32); K.line(P.steel, 80, 22, 78, 36); K.line(P.steel, 60, 40, 74, 40);
        K.line(P.steel, 62, 28, 66, 28); K.line(P.steel, 70, 28, 74, 28); K.line(P.steel, 67, 30, 67, 35); K.line(P.steel, 58, 34, 62, 40); K.line(P.steel, 78, 36, 74, 40);
      },
      // 6 FOCSA: the white 1950s apartment tower with its two wings
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(26, 10, 16); K.skyline(GY, 157, 10); K.ground();
        K.poly(P.stone[0], [30, 50, 30, 10, 46, 6, 46, 50]); K.poly(P.stone[1], [46, 50, 46, 6, 62, 10, 62, 50]);
        K.wins(P.win, 32, 12, 12, 36, 2, 3); K.wins(P.win, 48, 12, 12, 36, 2, 3);
        K.rect(P.stone[2], 42, 2, 8, 4); K.rect(P.stone[2], 24, 44, 46, 6);
      },
      // 7 the University: the wide stair up to the columned hall and the Alma Mater
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 24, 14, 48, 14); K.poly(P.stone[0], [34, 18, 62, 18, 48, 12]);
        for (let x = 36; x <= 60; x += 3) K.rect(P.stone[0], x, 18, 1, 10);
        for (let k = 0; k < 11; k++) K.rect(k % 2 ? P.stone[0] : P.stone[2], 30 - k, 28 + k * 2, 36 + k * 2, 2);
        K.rect('#6a5a3a', 47, 22, 2, 4); K.px('#6a5a3a', 47.5, 21);
        for (const x of [12, 84]) K.palm(x, GY + 1, 18);
      }
    ],
    paris: [
      // 0 the Louvre: the glass pyramid in the courtyard, the old palace wings behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(78, 9, 16); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[1], 0, 26, W, 22); K.wins(P.win, 2, 30, W - 4, 14, 3, 5); K.rect(P.zinc[0], 0, 22, W, 4);
        for (const x of [6, 44, 82]) { K.rect(P.stone[0], x, 18, 10, 30); K.poly(P.zinc[1], [x - 1, 18, x + 11, 18, x + 5, 13]); K.wins(P.win, x + 2, 22, 7, 22, 3, 5); }
        K.poly(P.glass[1], [26, 50, 70, 50, 48, 26]); K.poly(P.glass[2], [48, 26, 70, 50, 52, 50]);
        for (let k = 1; k < 6; k++) { const y = 26 + k * 4; K.line(P.glass[3], 48 - k * 3.7, y, 48 + k * 3.7, y); }
        K.line(P.white, 48, 26, 48, 50);
      },
      // 1 the Arc de Triomphe: the great arch on its roundabout with the flag inside
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 10, 4); K.skyline(GY, 211, 6); K.road(54);
        K.rect(P.stone[1], 26, 12, 44, 40); K.rect(P.stone[0], 24, 8, 48, 6); K.rect(P.stone[2], 24, 14, 48, 1);
        K.rect(P.sky[2], 40, 26, 16, 26); K.oval(P.sky[2], 48, 26, 8, 8, 'top');
        K.rect(P.stone[2], 30, 30, 6, 10); K.rect(P.stone[2], 60, 30, 6, 10);
        if (!K.lock) { K.rect(P.blue, 45, 34, 2, 6); K.rect(P.white, 47, 34, 2, 6); K.rect(P.red, 49, 34, 2, 6); }
      },
      // 2 La Défense: the hollow cube of the Grande Arche among glass towers
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 10, 14); K.ground(P.stone[2], P.stone[3]);
        glassTower(K, P.glass[0], 4, 8, 12, 42); glassTower(K, P.glass[1], 78, 4, 14, 46); glassTower(K, P.glass[2], 66, 20, 10, 30);
        K.rect(P.white, 26, 12, 40, 36); K.rect(P.sky[3], 32, 18, 28, 30); K.rect(P.stone[1], 60, 12, 6, 36);
        K.poly(P.cloud, [36, 26, 56, 26, 52, 22, 40, 22]); K.rect(P.stone[2], 20, 46, 52, 4);
      },
      // 3 the Eiffel Tower: iron lattice legs, two decks and the tip, over the Champ de Mars
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 12, 16); K.cloud(80, 18, 12); K.ground(P.green[0], P.green[1]);
        K.poly(P.iron[0], [26, 50, 34, 50, 44, 26, 52, 26, 62, 50, 70, 50, 54, 22, 42, 22]);
        K.oval(P.sky[3], 48, 50, 12, 10, 'top');
        K.rect(P.iron[1], 34, 32, 28, 2); K.rect(P.iron[1], 41, 20, 14, 2);
        K.poly(P.iron[0], [42, 20, 54, 20, 50, 4, 46, 4]); K.rect(P.iron[1], 45, 6, 6, 1); K.rect(P.iron[0], 47.5, 0, 1, 4);
        for (let y = 24; y < 48; y += 4) { K.line(P.iron[1], 32 + (48 - y) * 0.15, y, 44, y + 2); K.line(P.iron[1], 64 - (48 - y) * 0.15, y, 52, y + 2); }
        for (let y = 8; y < 20; y += 3) K.line(P.iron[1], 45, y, 51, y + 2);
      },
      // 4 Les Invalides: the gold dome over the long front, and the lawn
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 2, 36, 92, 14); K.wins(P.win, 4, 39, 88, 8, 3, 4); K.rect(P.zinc[0], 2, 33, 92, 3);
        K.rect(P.stone[0], 36, 26, 24, 24); for (let x = 38; x < 60; x += 3) K.rect(P.stone[2], x, 30, 1, 18);
        K.rect(P.stone[0], 40, 18, 16, 8); K.oval(P.gold, 48, 18, 9, 10, 'top'); for (const x of [42, 46, 50, 54]) K.rect(P.iron[1], x, 9, 1, 9);
        K.rect(P.gold, 47, 3, 2, 6); K.px(P.gold, 47.5, 1);
      },
      // 5 the Montparnasse tower: one dark slab over the roofs of the left bank
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 9, 16); K.ground();
        for (let x = 0; x < W; x += 12) { K.rect(P.stone[x % 24 ? 1 : 0], x, 38, 11, 12); K.rect(P.zinc[0], x, 35, 11, 3); K.wins(P.win, x + 2, 40, 8, 8, 3, 4); }
        K.oval(P.dark, 48, 8, 12, 4); K.rect(P.dark, 36, 8, 24, 42); K.rect('#3a3e48', 54, 8, 6, 42);
        K.wins(P.glass[2], 38, 10, 15, 38, 2, 2);
      },
      // 6 Notre-Dame: the twin towers of the west front, the rose window, and the river
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(82, 10, 12);
        if (!K.lock) { K.rect(P.water, 0, 50, W, H - 50); K.checker(P.foam, 0, 54, W, 1); } else K.ground(null, null, 50);
        K.rect(P.stone[2], 0, 46, W, 4);
        K.rect(P.stone[1], 28, 14, 40, 32); K.rect(P.stone[0], 28, 8, 14, 38); K.rect(P.stone[0], 54, 8, 14, 38);
        for (const x of [30, 34, 38, 56, 60, 64]) K.rect(P.dark, x, 12, 2, 8);
        K.oval(P.blue, 48, 26, 5, 5); K.oval(P.stone[2], 48, 26, 2, 2);
        for (const x of [32, 44, 58]) { K.rect(P.dark, x, 36, 6, 10); K.oval(P.dark, x + 3, 36, 3, 3, 'top'); }
        K.rect(P.stone[2], 28, 30, 40, 2); K.line(P.zinc[0], 78, 28, 80, 4);
      },
      // 7 Bastille: the green column with the golden spirit on top, and the glass opera house
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 12, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.glass[1], 54, 26, 40, 24); K.rect(P.glass[2], 54, 26, 40, 2); for (let x = 56; x < 94; x += 4) K.rect(P.glass[3], x, 28, 1, 22);
        K.rect(P.stone[1], 38, 44, 20, 6); K.rect(P.stone[0], 41, 40, 14, 4);
        K.rect('#2f5a3a', 46, 10, 4, 30); for (let y = 14; y < 40; y += 6) K.rect('#3f7a4a', 46, y, 4, 1);
        K.rect(P.gold, 45, 8, 6, 2); K.rect(P.gold, 47, 3, 2, 5); K.line(P.gold, 45, 4, 51, 2);
      },
      // 8 Sacré-Cœur: the white domes on top of the Montmartre hill
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 9, 14); K.ground(P.green[0], P.green[1]);
        K.poly(P.green[1], [0, 50, 20, 40, 76, 40, 96, 50]); K.poly(P.green[0], [10, 50, 30, 44, 66, 44, 86, 50]);
        K.rect(P.white, 30, 26, 36, 14); K.oval(P.white, 48, 22, 9, 12, 'top'); K.rect(P.white, 46, 4, 4, 6); K.px(P.white, 47.5, 2);
        for (const x of [34, 62]) K.oval(P.white, x, 26, 4, 5, 'top');
        K.rect(P.white, 66, 12, 6, 28); K.oval(P.white, 69, 12, 3, 4, 'top');
        for (const x of [36, 44, 52]) { K.rect(P.shade, x, 32, 4, 8); K.oval(P.shade, x + 2, 32, 2, 2, 'top'); }
      },
      // 9 the Opéra Garnier: the gold statues, the green dome and the arched front
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[1], 14, 26, 68, 24); K.rect(P.stone[0], 14, 22, 68, 4);
        for (let x = 18; x < 80; x += 8) { K.rect(P.dark, x, 40, 5, 10); K.oval(P.dark, x + 2.5, 40, 2.5, 2.5, 'top'); K.rect(P.stone[2], x + 6, 28, 1, 12); }
        K.rect(P.gold, 14, 20, 4, 4); K.rect(P.gold, 78, 20, 4, 4);
        K.oval('#4f9a7a', 48, 22, 16, 10, 'top'); K.rect(P.gold, 47, 8, 2, 4);
        K.poly('#4f9a7a', [58, 22, 74, 22, 66, 14]);
      }
    ],
    madrid: [
      // 0 the Royal Palace: the long white palace with its columns and the statues on the roof line
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 9, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[0], 4, 22, 88, 28); K.rect(P.stone[2], 4, 36, 88, 1);
        K.wins(P.win, 7, 25, 82, 22, 4, 5); for (let x = 6; x < 92; x += 4) K.rect(P.stone[1], x, 22, 1, 14);
        for (let x = 5; x < 92; x += 4) K.rect(P.stone[1], x, 19, 2, 3);
        K.rect(P.stone[1], 38, 14, 20, 8); K.rect(P.stone[0], 44, 11, 8, 3);
        K.rect(P.dark, 44, 42, 8, 8);
      },
      // 1 Puerta del Sol: the old post office clock tower, the bear and tree statue, the Tío Pepe sign
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 10, 14); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.brick[0], 22, 26, 52, 24); K.wins(P.stone[0], 25, 29, 46, 18, 4, 5);
        K.rect(P.stone[0], 42, 14, 12, 12); K.oval(P.white, 48, 19, 3, 3); K.px(P.dark, 48, 18); K.rect(P.stone[1], 44, 9, 8, 5); K.rect(P.slate, 47, 4, 2, 5);
        if (!K.lock) { K.rect(P.red, 76, 16, 18, 4); K.rect(P.yellow, 80, 14, 10, 2); }
        K.rect(P.stone[3], 10, 44, 6, 6); K.oval(P.green[1], 13, 38, 5, 6); K.oval(P.iron || '#5a3a24', 13, 42, 3, 2);
      },
      // 2 Cibeles: the goddess on her lion chariot in the fountain, the white palace behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.white, 10, 18, 76, 26); K.wins(P.win, 13, 22, 70, 18, 3, 4);
        K.rect(P.white, 42, 4, 12, 18); K.poly(P.slate, [41, 4, 55, 4, 48, 0]); for (const x of [10, 78]) { K.rect(P.white, x, 10, 8, 12); K.poly(P.slate, [x - 1, 10, x + 9, 10, x + 4, 6]); }
        K.oval(P.stone[2], 48, 50, 22, 4.5); K.oval(P.water, 48, 49.5, 20, 3.5); K.checker(P.foam, 32, 48, 32, 2);
        K.rect(P.stone[1], 42, 40, 12, 8); K.rect(P.shade, 39, 43, 4, 5); K.rect(P.shade, 53, 43, 4, 5); K.rect(P.stone[0], 46, 34, 4, 6);
      },
      // 3 the Puerta de Alcalá: the granite gate with three arches on the green roundabout
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 16); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 12, 24, 72, 26); K.rect(P.stone[2], 12, 22, 72, 2);
        for (const x of [32, 44, 56]) { K.rect(P.sky[2], x, 34, 8, 16); K.oval(P.sky[2], x + 4, 34, 4, 4, 'top'); }
        for (const x of [16, 72]) K.rect(P.sky[2], x, 38, 7, 12);
        K.rect(P.stone[0], 34, 14, 28, 8); K.poly(P.stone[0], [32, 14, 64, 14, 48, 9]); for (const x of [14, 80]) K.rect(P.stone[2], x, 18, 3, 4);
        for (let x = 27; x < 70; x += 12) K.rect(P.stone[2], x, 26, 2, 22);
        if (!K.lock) for (const x of [6, 88]) K.oval(P.red, x, 50, 4, 2);
      },
      // 4 El Retiro: the lake, the rowing boats and the column of King Alfonso
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.ground(P.green[0], P.green[1]);
        for (const x of [4, 14, 76, 88]) K.oval(P.green[1], x, 28, 7, 10);
        K.rect(P.stone[1], 20, 22, 56, 14); for (let x = 22; x < 74; x += 4) K.rect(P.stone[0], x, 24, 2, 12);
        K.rect(P.stone[0], 44, 8, 8, 14); K.rect(P.stone[2], 46, 4, 4, 4); K.rect(P.dark, 47, 0, 2, 4);
        if (!K.lock) { K.rect(P.water, 0, 38, W, 12); K.checker(P.foam, 0, 44, W, 1); for (const x of [20, 46, 70]) { K.rect(P.blue || '#1f4e9c', x, 41, 7, 2); K.px(P.dark, x + 3, 40); } }
      },
      // 5 Atocha: the glass and iron train shed over the brick front, with palm trees inside
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(22, 9, 14); K.ground(P.stone[2], P.stone[3]);
        K.oval(P.glass[2], 48, 34, 36, 18, 'top'); K.oval(P.glass[1], 48, 34, 33, 15, 'top'); for (let x = 18; x < 80; x += 6) K.line(P.dark, x, 34, 48 + (x - 48) * 0.4, 18);
        K.rect(P.brick[0], 10, 34, 76, 16); for (const x of [10, 80]) K.rect(P.brick[1], x, 22, 6, 28);
        for (let x = 16; x < 80; x += 8) { K.rect(P.dark, x, 40, 5, 10); K.oval(P.dark, x + 2.5, 40, 2.5, 2.5, 'top'); }
        K.rect(P.stone[0], 40, 34, 16, 4); K.oval(P.white, 48, 30, 3, 3);
        K.palm(30, 34, 10); K.palm(66, 34, 10);
      },
      // 6 Cuatro Torres: the four tall towers of the business park
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 10, 14); K.skyline(GY, 221, 6); K.ground();
        glassTower(K, P.glass[0], 12, 6, 12, 44, P.stone[0]); K.rect(P.sky[2], 15, 9, 6, 3);
        glassTower(K, P.stone[1], 32, 2, 12, 48); glassTower(K, P.glass[2], 52, 4, 12, 46, P.dark);
        glassTower(K, P.glass[1], 72, 0, 12, 50); K.rect(P.glass[3], 72, 0, 12, 1);
      },
      // 7 Plaza de Castilla: the two towers leaning toward each other and the gold obelisk between them
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(48, 6, 3); K.ground(P.stone[2], P.stone[3]);
        K.poly(P.glass[1], [12, 50, 30, 50, 44, 10, 26, 10]); K.poly(P.glass[2], [84, 50, 66, 50, 52, 10, 70, 10]);
        for (let y = 14; y < 50; y += 4) { const d = (50 - y) * 0.35; K.line(P.glass[3], 14 + d, y, 28 + d, y); K.line(P.glass[3], 68 - d, y, 82 - d, y); }
        if (!K.lock) { K.rect(P.red, 26, 8, 18, 2); K.rect(P.red, 52, 8, 18, 2); }
        K.poly(P.gold || P.yellow, [47, 50, 49, 50, 48.5, 12, 47.5, 12]); K.oval(P.stone[1], 48, 50, 6, 2);
      },
      // 8 the Bernabéu: the stadium in its new skin of silver steel bands
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 10, 16); K.road(54);
        K.rect(P.stone[0], 6, 22, 84, 30); K.oval(P.stone[0], 6, 37, 6, 15); K.oval(P.stone[0], 90, 37, 6, 15);
        for (let y = 24; y < 52; y += 3) K.rect(P.glass[3], 2, y, 92, 1);
        K.rect(P.stone[1], 6, 18, 84, 4); K.rect(P.white, 40, 26, 16, 6);
        if (!K.lock) { K.oval(P.yellow, 44, 29, 2, 2); K.rect('#1f3f8a', 49, 27, 5, 4); }
      },
      // 9 Plaza de España: the stepped Edificio España, the tall Torre de Madrid and the Cervantes monument
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 9, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.brick[0], 10, 18, 34, 32); K.rect(P.brick[0], 16, 10, 22, 8); K.rect(P.brick[0], 22, 4, 10, 6);
        K.wins(P.stone[0], 12, 20, 30, 28, 3, 3); K.wins(P.stone[0], 18, 11, 18, 6, 3, 3);
        K.rect(P.stone[1], 58, 2, 18, 48); K.wins(P.win, 60, 4, 14, 44, 2, 3); K.rect(P.stone[0], 62, 0, 10, 2);
        K.rect(P.stone[2], 42, 40, 14, 10); K.rect(P.stone[1], 46, 30, 6, 10); K.rect('#5a4a2c', 47, 26, 4, 4);
      }
    ],
    milan: [
      // 0 the Duomo: the white marble front and its forest of spires, with the gold Madonnina on top
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 10, 14); K.ground(P.stone[2], P.stone[3]);
        K.poly(P.stone[0], [14, 50, 14, 26, 48, 14, 82, 26, 82, 50]); K.rect(P.stone[1], 14, 44, 68, 6);
        for (let x = 14; x <= 82; x += 6) { K.rect(P.stone[0], x - 1, 18 + Math.abs(x - 48) * 0.25, 2, 32); K.px(P.stone[0], x - 0.5, 15 + Math.abs(x - 48) * 0.25); }
        for (const x of [24, 40, 56, 72]) { K.rect(P.dark, x - 2, 38, 4, 12); K.oval(P.dark, x, 38, 2, 2, 'top'); }
        K.oval(P.glass[2], 48, 28, 3, 4);
        K.rect(P.stone[0], 46, 4, 4, 12); K.poly(P.stone[0], [45, 4, 51, 4, 48, 0]); K.rect(P.gold, 47, 0, 2, 2);
      },
      // 1 La Scala: the plain opera front with its porch, and the glass roof of the Galleria beside it
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[1], 60, 24, 36, 26); K.oval(P.glass[1], 76, 24, 10, 8, 'top'); K.wins(P.win, 62, 28, 32, 18, 3, 4);
        K.rect(P.stone[1], 8, 20, 50, 30); K.wins(P.win, 11, 23, 44, 12, 4, 4);
        K.rect(P.stone[0], 18, 36, 30, 14); for (let x = 20; x < 48; x += 4) K.rect(P.stone[2], x, 38, 1, 12);
        K.poly(P.stone[0], [16, 36, 50, 36, 33, 30]); K.rect(P.stone[2], 8, 18, 50, 2);
      },
      // 2 the Sforza Castle: red brick walls, round corner towers and the tall Filarete gate tower
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 10, 14); K.ground(P.green[0], P.green[1]);
        K.rect(P.brick[0], 6, 30, 84, 20); for (let x = 6; x < 90; x += 4) K.rect(P.brick[0], x, 28, 2, 2);
        for (const x of [6, 90]) { K.oval(P.brick[1], x, 34, 8, 4); K.rect(P.brick[1], x - 8, 34, 16, 16); }
        K.rect(P.brick[1], 40, 8, 16, 42); K.rect(P.brick[0], 42, 2, 12, 6); K.rect(P.stone[0], 46, 0, 4, 2);
        K.rect(P.dark, 44, 40, 8, 10); K.oval(P.dark, 48, 40, 4, 3, 'top'); K.oval(P.white, 48, 18, 3, 3);
      },
      // 3 the Arco della Pace: the white triumphal arch topped by the bronze chariot and six horses
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[0], 20, 18, 56, 32); K.rect(P.stone[1], 20, 16, 56, 3);
        K.rect(P.sky[2], 40, 26, 16, 24); K.oval(P.sky[2], 48, 26, 8, 6, 'top');
        for (const x of [26, 62]) { K.rect(P.sky[2], x, 34, 8, 16); K.oval(P.sky[2], x + 4, 34, 4, 3, 'top'); }
        for (const x of [24, 36, 58, 70]) K.rect(P.stone[2], x, 20, 2, 30);
        K.rect('#4a4a3a', 38, 10, 20, 6); for (const x of [36, 42, 52, 58]) K.rect('#4a4a3a', x, 12, 3, 4); K.rect('#4a4a3a', 46, 6, 4, 4);
      },
      // 4 CityLife: the twisting tower, the straight one and the curved one over the park
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 8, 14); K.ground(P.green[0], P.green[1]);
        glassTower(K, P.glass[1], 10, 6, 12, 44); K.rect(P.stone[0], 10, 4, 12, 2);
        for (let y = 2; y < 50; y += 2) { const o = Math.sin(y / 8) * 2; K.rect(P.glass[0], 42 + o, y, 12, 2); K.rect(P.glass[2], 52 + o, y, 2, 2); }
        K.poly(P.glass[1], [70, 50, 82, 50, 86, 30, 88, 6, 78, 6, 74, 30]); K.line(P.glass[3], 80, 8, 76, 48);
        K.oval(P.green[1], 30, 48, 6, 4); K.oval(P.green[1], 64, 48, 6, 4);
      },
      // 5 San Siro: the round towers of ramps at the corners and the red roof beams
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 9, 4); K.road(54);
        K.rect(P.stone[2], 6, 22, 84, 30); for (let x = 8; x < 90; x += 3) K.line(P.stone[3], x, 22, x + 3, 52);
        for (const x of [4, 32, 60, 86]) { K.rect(P.stone[1], x, 16, 8, 36); for (let y = 18; y < 52; y += 4) K.rect(P.stone[3], x, y, 8, 1); }
        if (!K.lock) K.rect(P.red, 2, 12, 92, 4); else K.rect(P.dark, 2, 12, 92, 4);
      },
      // 6 the Navigli: the canal between the old coloured houses, a bridge and moored boats
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(48, 8, 18); K.ground(P.stone[2], P.stone[3]);
        for (let i = 0; i < 6; i++) { const x = i * 16, s = 1 - Math.abs(i - 2.5) * 0.06; K.rect(P.houses[i % 4], x, 22 + i % 2 * 3, 15, 28); K.wins(P.dark, x + 2, 26 + i % 2 * 3, 12, 18, 3, 4); K.rect(P.brick[1], x, 20 + i % 2 * 3, 15, 2); }
        if (!K.lock) { K.poly(P.water, [30, 64, 66, 64, 52, 46, 44, 46]); K.checker(P.foam, 38, 56, 20, 1); }
        K.poly(P.stone[1], [36, 46, 60, 46, 58, 42, 38, 42]); K.rect(P.dark, 26, 56, 8, 2); K.rect(P.dark, 62, 56, 8, 2);
      },
      // 7 Fondazione Prada: the white tower, the low halls and the gold Haunted House
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[1], 4, 34, 88, 16); K.rect(P.stone[2], 4, 33, 88, 1);
        K.rect(P.white, 62, 4, 16, 46); for (let y = 6; y < 48; y += 7) K.rect(P.glass[2], 62, y, 16, 2); K.rect(P.white, 56, 20, 6, 8);
        K.rect(P.gold, 24, 24, 16, 26); K.poly(P.gold, [22, 24, 42, 24, 32, 16]); K.checker('#b88a20', 24, 26, 16, 24);
      },
      // 8 the Central Station: the huge stone front with its arches and the iron train sheds behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 9, 14); K.ground(P.stone[2], P.stone[3]);
        for (let k = 0; k < 5; k++) { const x = 10 + k * 16; K.oval(P.glass[2], x + 8, 22, 8, 8, 'top'); K.oval(P.shade, x + 8, 22, 7, 6, 'top'); }
        K.rect(P.stone[1], 4, 22, 88, 28); K.rect(P.stone[0], 4, 20, 88, 3);
        for (let x = 14; x < 84; x += 14) { K.rect(P.dark, x, 34, 8, 16); K.oval(P.dark, x + 4, 34, 4, 4, 'top'); }
        K.rect(P.stone[2], 4, 30, 88, 1); for (const x of [6, 84]) K.rect(P.stone[0], x, 12, 6, 10);
      },
      // 9 Porta Nuova: the two Bosco Verticale towers full of trees, and the UniCredit tower with its spire
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 9, 14); K.ground();
        K.rect(P.glass[1], 62, 10, 20, 40); K.rect(P.glass[2], 76, 14, 6, 36); K.rect(P.white, 71, 0, 1, 10); K.px(P.red, 71, 0);
        for (const [x, top] of [[10, 6], [36, 18]]) {
          K.rect(P.stone[2], x, top, 18, 50 - top);
          for (let y = top + 1; y < 50; y += 3) for (let i = 0; i < 18; i += 3) K.oval(P.leaf[(i + y) % 2], x + i + 1, y, 2, 1.5);
        }
      }
    ],
    losangeles: [
      // 0 Walt Disney Concert Hall: curling sails of shining steel, palms in front
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 9, 4); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[2], 10, 36, 76, 14);
        K.poly(P.steel[0], [12, 40, 18, 18, 34, 22, 36, 40]); K.poly(P.steel[1], [30, 40, 36, 10, 52, 8, 50, 40]);
        K.poly(P.steel[0], [46, 40, 56, 14, 72, 20, 66, 40]); K.poly(P.steel[1], [62, 40, 74, 24, 86, 30, 84, 40]);
        K.line(P.white, 36, 10, 46, 9); K.line(P.white, 56, 14, 66, 17);
        K.palm(6, GY + 1, 16); K.palm(90, GY + 1, 16);
      },
      // 1 Capitol Records: the round tower like a stack of records, with the needle on top
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(24, 10, 14); K.ground();
        K.poly(P.hill[0], [0, 30, 20, 20, 40, 28, 40, 50, 0, 50]);
        K.rect(P.white, 34, 44, 28, 6);
        for (let y = 14; y < 44; y += 3) { K.rect(P.white, 38, y, 20, 1); K.rect(P.dark, 39, y + 1, 18, 2); }
        K.rect(P.white, 44, 10, 8, 4); K.rect(P.white, 47.5, 0, 1, 10); if (!K.lock) K.px(P.red, 47.5, 0);
        K.palm(20, GY + 1, 14); K.palm(76, GY + 1, 18);
      },
      // 2 the Chinese Theatre: the green pagoda roof between two red columns, stars on the pavement
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.stone[1], P.stone[2]);
        K.rect(P.stone[0], 14, 30, 68, 20); K.rect(P.dark, 38, 36, 20, 14);
        for (const x of [36, 58]) K.rect(P.red, x, 22, 3, 28);
        K.poly('#2f6a4a', [24, 26, 72, 26, 62, 14, 34, 14]); K.poly('#2f6a4a', [36, 14, 60, 14, 48, 4]); K.rect(P.red, 30, 26, 36, 2);
        if (!K.lock) for (const x of [10, 24, 72, 86]) { K.rect(P.pink, x - 2, 54, 5, 2); K.px(P.yellow, x, 55); }
      },
      // 3 the Hollywood Sign: the white letters across the brown hill
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(82, 8, 14);
        K.poly(P.hill[1], [0, 50, 0, 30, 14, 22, 30, 12, 50, 8, 70, 14, 86, 18, 96, 24, 96, 50]); K.poly(P.hill[0], [0, 50, 0, 38, 30, 30, 60, 32, 96, 36, 96, 50]);
        const L = [[1, 1, 1], [1, 0, 1]]; let x = 14;
        for (let k = 0; k < 9; k++) { K.rect(P.white, x, 18 - k * 0.4, 6, 9); K.rect(P.hill[1], x + 2, 20 - k * 0.4, 2, k % 3 === 0 ? 3 : 2); x += 8; }
        K.ground(P.green[0], P.green[1]); K.palm(8, GY + 1, 14); K.palm(88, GY + 1, 14);
      },
      // 4 Beverly Hills: the palm lined drive and a white villa with a red tile roof
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.ground(P.green[0], P.green[1]);
        K.rect(P.white, 26, 30, 44, 16); K.poly(P.tile, [22, 30, 74, 30, 66, 22, 30, 22]); K.wins(P.dark, 30, 34, 36, 8, 4, 4);
        K.rect(P.dark, 44, 38, 8, 8);
        for (let x = 4; x < W; x += 12) K.palm(x, GY - 2, 26);
        if (!K.lock) { K.rect(P.stone[0], 0, 50, W, 4); K.rect('#7ac8e0', 74, 44, 16, 4); }
      },
      // 5 the Santa Monica Pier: the Ferris wheel and the roller coaster over the beach
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 12, 5);
        if (!K.lock) { K.rect(P.sea[0], 0, 34, W, 16); K.checker(P.foam, 0, 46, W, 1); K.rect(P.stone[0], 0, 50, W, H - 50); } else K.ground(null, null, 34);
        K.rect(P.wood, 0, 34, W, 2); for (let x = 2; x < W; x += 6) K.rect(P.wood, x, 36, 1, 10);
        K.ring(P.yellow, 30, 18, 14); K.ring(P.red, 30, 18, 10); for (let a = 0; a < 8; a++) K.line(P.white, 30, 18, 30 + Math.cos(a * 0.785) * 14, 18 + Math.sin(a * 0.785) * 14);
        K.line(P.white, 26, 34, 30, 18); K.line(P.white, 34, 34, 30, 18);
        for (let x = 52; x < 92; x++) K.px(P.steel[1], x, 22 + Math.sin(x / 4) * 6); for (let x = 54; x < 92; x += 4) K.rect(P.steel[1], x, 24 + Math.sin(x / 4) * 6, 1, 10);
      },
      // 6 LAX: the white Theme Building with its crossed arches like a flying saucer
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(76, 8, 14); K.ground(P.stone[2], P.stone[3]);
        K.oval(P.white, 48, 26, 22, 3); K.oval(P.glass[2], 48, 27, 6, 4);
        K.line(P.white, 14, 50, 48, 20); K.line(P.white, 82, 50, 48, 20); K.line(P.white, 15, 50, 49, 20); K.line(P.white, 81, 50, 47, 20);
        K.line(P.white, 26, 50, 48, 22); K.line(P.white, 70, 50, 48, 22);
        K.rect(P.white, 46, 30, 4, 20);
        if (!K.lock) { K.rect(P.white, 70, 8, 14, 2); K.rect(P.white, 75, 6, 2, 6); }
      },
      // 7 SoFi Stadium: the huge glass canopy roof floating over the bowl
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(84, 9, 4); K.road(54);
        K.rect(P.stone[2], 10, 36, 76, 14); K.oval(P.dark, 48, 36, 30, 6);
        K.poly(P.glass[3], [2, 34, 94, 30, 88, 24, 8, 26]); K.poly(P.white, [2, 34, 94, 30, 94, 32, 2, 36]);
        for (const x of [8, 30, 66, 88]) K.rect(P.white, x, 30, 1, 20);
      },
      // 8 the LA Coliseum: the arches of the peristyle, the Olympic torch and the two statues
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(18, 9, 14); K.ground(P.green[0], P.green[1]);
        K.rect(P.stone[1], 4, 26, 88, 24); K.rect(P.stone[0], 4, 22, 88, 4);
        for (let x = 8; x < 90; x += 8) { K.rect(P.dark, x, 32, 5, 18); K.oval(P.dark, x + 2.5, 32, 2.5, 3, 'top'); }
        K.rect(P.stone[0], 40, 10, 16, 14); K.rect(P.dark, 44, 14, 8, 10); K.rect('#5a4a2c', 46, 6, 4, 4); if (!K.lock) K.oval('#ff8a2a', 48, 4, 2, 2);
      },
      // 9 downtown: the round crown of the US Bank Tower among the glass towers
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground();
        glassTower(K, P.glass[1], 4, 14, 14, 36); glassTower(K, P.glass[2], 74, 8, 14, 42, P.dark);
        K.rect(P.glass[0], 54, 4, 14, 46); K.poly(P.glass[0], [54, 4, 68, 4, 61, 0]);
        K.rect(P.stone[1], 32, 6, 18, 44); for (let y = 8; y < 50; y += 3) K.rect(P.win, 33, y, 16, 1);
        K.rect(P.glass[3], 30, 2, 22, 4); K.rect(P.stone[0], 32, 0, 18, 2);
      }
    ],
    newyork: [
      // 0 One World Trade Center: the tall glass tower with its faceted sides and the spire
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(80, 10, 14); K.skyline(GY, 307, 12); K.ground();
        K.poly(P.glass[1], [36, 50, 60, 50, 54, 8, 42, 8]); K.poly(P.glass[2], [48, 50, 60, 50, 54, 8, 48, 8]);
        K.line(P.glass[3], 36, 50, 54, 8); K.line(P.glass[3], 60, 50, 42, 8); K.rect(P.dark, 36, 44, 24, 6);
        K.rect(P.steel[0], 47.5, 0, 1, 8);
      },
      // 1 Hudson Yards: the copper honeycomb of the Vessel and the glass towers behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4); K.ground(P.stone[2], P.stone[3]);
        glassTower(K, P.glass[1], 10, 2, 16, 48); glassTower(K, P.glass[0], 64, 6, 16, 44); K.poly(P.glass[2], [80, 6, 84, 6, 84, 20, 80, 20]);
        K.poly('#b8653a', [30, 50, 66, 50, 74, 22, 22, 22]);
        for (let y = 24; y < 50; y += 5) for (let x = 24 + (y % 2) * 4; x < 72; x += 8) K.poly('#7a3a1e', [x, y + 2, x + 3, y, x + 6, y + 2, x + 3, y + 4]);
      },
      // 2 Central Park: the lake and the trees, and the tall thin towers of Billionaires' Row behind
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(50, 8, 16); K.ground(P.green[0], P.green[1]);
        for (const [x, h] of [[12, 48], [28, 40], [62, 46], [80, 36]]) { K.rect(P.glass[2], x, 50 - h, 6, h); K.rect(P.glass[3], x, 50 - h, 1, h); }
        for (let x = 0; x < W; x += 7) K.oval(P.green[(x / 7) % 2 | 0], x, 38, 5, 5);
        if (!K.lock) { K.oval(P.water[1], 48, 50, 26, 5); K.checker(P.foam, 30, 49, 36, 1); }
        K.rect(P.stone[1], 2, 44, 18, 2);
      },
      // 3 Times Square: bright screens on every building, a yellow cab in the street
      (K) => {
        const P = K.P; K.sky(P.sky); K.road(52);
        K.rect(P.stone[2], 0, 4, 26, 48); K.rect(P.stone[3], 70, 0, 26, 52); K.poly(P.stone[1], [36, 52, 60, 52, 58, 2, 38, 2]);
        const L = P.lights; let k = 0;
        for (const [x, w] of [[2, 22], [72, 22]]) for (let y = 10; y < 46; y += 8) { K.rect(L[k++ % L.length], x, y, w, 5); }
        for (let y = 8; y < 46; y += 7) K.rect(L[k++ % L.length], 39, y, 18, 4);
        if (!K.lock) { K.rect(P.taxi, 30, 54, 14, 4); K.rect(P.dark, 33, 53, 8, 1); K.oval(P.black, 33, 58, 1.5, 1.5); K.oval(P.black, 41, 58, 1.5, 1.5); }
      },
      // 4 the Empire State Building: the stepped Art Deco tower and its mast
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(82, 10, 4); K.skyline(GY, 311, 10); K.ground();
        K.rect(P.stone[1], 30, 38, 36, 12); K.rect(P.stone[1], 36, 20, 24, 20); K.rect(P.stone[1], 40, 10, 16, 12); K.rect(P.stone[1], 43, 6, 10, 4);
        for (let x = 38; x < 58; x += 3) K.rect(P.stone[3], x, 20, 1, 20); for (let x = 42; x < 56; x += 3) K.rect(P.stone[3], x, 10, 1, 10);
        K.rect(P.stone[0], 46, 2, 4, 4); K.rect(P.steel[0], 47.5, 0, 1, 2);
      },
      // 5 the Chrysler Building: the steel crown of stacked arches with triangle windows, and its spire
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(20, 10, 14); K.skyline(GY, 313, 10); K.ground();
        K.rect(P.stone[1], 36, 22, 24, 28); K.wins(P.win, 38, 24, 20, 24, 2, 2);
        for (let k = 0; k < 4; k++) { const w = 22 - k * 5, y = 22 - k * 4; K.oval(P.steel[0], 48, y, w / 2, 4, 'top'); for (let x = 48 - w / 2 + 2; x < 48 + w / 2 - 1; x += 3) K.px(P.dark, x, y - 1); }
        K.poly(P.steel[0], [46, 8, 50, 8, 48, 0]);
      },
      // 6 the United Nations: the tall green glass slab by the river and the low dome hall
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(16, 10, 4);
        if (!K.lock) { K.rect(P.water[0], 0, 46, W, H - 46); K.checker(P.foam, 0, 52, W, 1); } else K.ground(null, null, 46);
        K.rect(P.stone[1], 0, 42, W, 4);
        K.rect('#4f8a7a', 40, 4, 22, 38); K.wins('#6fae9a', 42, 6, 18, 34, 1, 2); K.rect(P.white, 38, 4, 2, 38); K.rect(P.white, 62, 4, 2, 38);
        K.rect(P.white, 8, 34, 28, 8); K.oval(P.stone[0], 22, 34, 4, 2, 'top');
        if (!K.lock) for (let x = 66; x < 94; x += 4) { K.rect(P.white, x, 30, 1, 12); K.rect(P.lights[x % 5], x + 1, 30, 2, 2); }
      },
      // 7 the Brooklyn Bridge: the stone towers with their pointed arches and the web of cables
      (K) => {
        const P = K.P; K.sky(P.sky); K.cloud(70, 8, 14);
        if (!K.lock) { K.rect(P.water[0], 0, 40, W, H - 40); K.checker(P.foam, 0, 50, W, 1); } else K.ground(null, null, 40);
        K.skyline(40, 317, 10);
        K.rect(P.stone[1], 0, 32, W, 3);
        for (const x of [20, 64]) { K.rect(P.stone[2], x, 6, 14, 34); for (const dx of [2, 8]) { K.rect(P.sky[2], x + dx, 12, 4, 14); K.poly(P.sky[2], [x + dx, 12, x + dx + 4, 12, x + dx + 2, 9]); } }
        // the main cables sag between the towers and run down to the shore on each side
        const cab = (x) => x < 27 ? 6 + (27 - x) * 0.85 : x <= 71 ? 6 + 18 * (1 - Math.pow((x - 49) / 22, 2)) : 6 + (x - 71) * 0.85;
        for (let x = 0; x < W; x++) { K.px(P.dark, x, Math.min(31, cab(x))); if (x % 3 === 0 && cab(x) < 31) K.rect(P.shade, x, cab(x) + 1, 1, 31 - cab(x)); }
      },
      // 8 Wall Street: the Stock Exchange columns behind the big flag, and the Charging Bull
      (K) => {
        const P = K.P; K.sky(P.sky); K.skyline(GY, 319, 14); K.ground(P.stone[2], P.stone[3]);
        K.rect(P.stone[0], 18, 14, 60, 36); K.poly(P.stone[0], [16, 14, 80, 14, 48, 6]);
        if (!K.lock) { for (let k = 0; k < 7; k++) K.rect(k % 2 ? P.white : P.red, 26, 18 + k * 3, 44, 3); K.rect(P.blue, 26, 18, 18, 12); K.wins(P.white, 27, 19, 16, 10, 2, 2); }
        for (let x = 22; x < 78; x += 6) K.rect(P.stone[1], x, 16, 2, 2);
        K.rect(P.stone[1], 14, 46, 68, 4);
        K.rect('#6a4a2a', 70, 52, 14, 5); K.rect('#6a4a2a', 82, 50, 4, 4); K.line('#6a4a2a', 85, 50, 88, 48);
      },
      // 9 the Statue of Liberty: the copper green lady with her torch on the star shaped fort
      (K) => {
        const P = K.P; K.sky(P.sky); K.sun(80, 10, 4); K.cloud(22, 12, 14);
        if (!K.lock) { K.rect(P.water[1], 0, 44, W, H - 44); K.checker(P.foam, 0, 52, W, 1); } else K.ground(null, null, 44);
        K.poly(P.green[1], [20, 48, 76, 48, 66, 42, 30, 42]);
        K.poly(P.stone[1], [36, 42, 60, 42, 56, 36, 40, 36]); K.rect(P.stone[0], 41, 26, 14, 10);
        K.poly(P.copper[0], [44, 26, 52, 26, 50, 10, 46, 10]); K.oval(P.copper[0], 48, 9, 2, 2);
        for (let k = -2; k <= 2; k++) K.line(P.copper[1], 48, 7, 48 + k * 2, 4);
        K.line(P.copper[0], 50, 12, 53, 2); K.line(P.copper[0], 51, 12, 54, 2); K.rect(P.copper[1], 52, 1, 3, 2); if (!K.lock) K.oval('#f2c400', 53.5, 0, 1.5, 1.5);
        K.rect(P.copper[1], 44, 14, 2, 4);
      }
    ]
  };

  const cache = new Map();
  // the picture for landmark idx of the given city, as a data URL; lock draws the dark shape instead
  function url(city, idx, lock) {
    const key = city + ':' + idx + ':' + (lock ? 1 : 0);
    if (cache.has(key)) return cache.get(key);
    const draw = ART[city] && ART[city][idx];
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    if (draw) draw(kit(g, PAL[city], !!lock));
    else { g.fillStyle = '#3a4250'; g.fillRect(0, 0, W, H); }
    const u = cv.toDataURL('image/png'); cache.set(key, u); return u;
  }
  return { url, W, H, has: (city, idx) => !!(ART[city] && ART[city][idx]) };
})();
