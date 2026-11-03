// Procedural 32x32 autumn tiles. Tall things (trees, lamps) also get a 32x64 "top" drawn over characters.
import { T, makeCanvas, rng } from './engine.js';

const P = {
  grass: '#8f9c4c', grassD: '#7b8a3f', grassL: '#a3b05d', leafO: '#d07a2c', leafR: '#b04a24', leafY: '#e0a83a',
  tall: '#6f7f36', tallD: '#58682a', tallL: '#8a9a45',
  path: '#c9a46b', pathD: '#b08d58', pathL: '#dcbb84',
  water: '#4f7fa8', waterL: '#86b4d8', waterD: '#3f6a90',
  trunk: '#6b4a2e', trunkD: '#4e3520', K: '#2a2226',
  soil: '#6e4c2f', soilD: '#583b23', pumpkin: '#e07b22', pumpkinD: '#b85f17', stem: '#5c7a2a',
  wood: '#b9875a', woodD: '#94683f', roof: '#7a3b2a', roofD: '#5e2c1f', door: '#5a3a22',
  floor: '#a57b4f', floorD: '#8c6640', stone: '#8d8a80', stoneD: '#6f6c63', stoneL: '#a8a59b',
  bush: '#5e7f34', bushD: '#4a6628', bushL: '#78994a', rock: '#8c8a84', rockD: '#6a6862', rockL: '#aaa8a0',
};

function dots(x, r, n, colors, size = 1) {
  for (let i = 0; i < n; i++) { x.fillStyle = colors[Math.floor(r() * colors.length)]; x.fillRect(Math.floor(r() * 32), Math.floor(r() * 32), size, size); }
}
function grassBase(x, r, leaves = true) {
  x.fillStyle = P.grass; x.fillRect(0, 0, 32, 32);
  dots(x, r, 26, [P.grassD, P.grassL]);
  for (let i = 0; i < 5; i++) { const gx = Math.floor(r() * 30), gy = Math.floor(r() * 29); x.fillStyle = P.grassD; x.fillRect(gx, gy, 1, 3); x.fillRect(gx + 2, gy + 1, 1, 2); }
  if (leaves) for (let i = 0; i < 2; i++) if (r() < 0.6) { x.fillStyle = [P.leafO, P.leafR, P.leafY][Math.floor(r() * 3)]; const lx = Math.floor(r() * 29), ly = Math.floor(r() * 30); x.fillRect(lx, ly, 3, 2); x.fillRect(lx + 1, ly - 1, 1, 1); }
}

const DRAW = {
  g: (x, r) => grassBase(x, r),
  flowers: (x, r) => {
    grassBase(x, r, false);
    for (let i = 0; i < 4; i++) { const fx = 3 + Math.floor(r() * 26), fy = 3 + Math.floor(r() * 26), c = ['#f2e4a0', '#e8a0b4', '#f4f0e8', '#d9b0e8'][Math.floor(r() * 4)]; x.fillStyle = c; x.fillRect(fx - 1, fy, 3, 1); x.fillRect(fx, fy - 1, 1, 3); x.fillStyle = '#e0a83a'; x.fillRect(fx, fy, 1, 1); }
  },
  leaves: (x, r) => { grassBase(x, r, false); dots(x, r, 30, [P.leafO, P.leafR, P.leafY, P.trunk], 2); },
  tg: (x, r) => {
    x.fillStyle = P.tall; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 14; i++) { const bx = Math.floor(r() * 30), by = 6 + Math.floor(r() * 24); x.fillStyle = r() < 0.5 ? P.tallD : P.tallL; x.fillRect(bx, by - 6, 1, 7); x.fillRect(bx + 1, by - 4, 1, 5); x.fillRect(bx - 1, by - 3, 1, 4); }
  },
  p: (x, r) => { x.fillStyle = P.path; x.fillRect(0, 0, 32, 32); dots(x, r, 20, [P.pathD, P.pathL], 2); if (r() < 0.3) { x.fillStyle = P.leafO; x.fillRect(Math.floor(r() * 28), Math.floor(r() * 28), 3, 2); } },
  w: (x, r, f) => {
    x.fillStyle = P.water; x.fillRect(0, 0, 32, 32); dots(x, r, 8, [P.waterD], 2);
    x.fillStyle = P.waterL; for (let i = 0; i < 3; i++) { const wy = 6 + i * 10, wx = ((i * 11 + f * 4) % 24); x.fillRect(wx, wy, 6, 1); x.fillRect(wx + 1, wy - 1, 4, 1); }
  },
  soil: (x, r) => { x.fillStyle = P.soil; x.fillRect(0, 0, 32, 32); x.fillStyle = P.soilD; for (let y = 4; y < 32; y += 8) x.fillRect(0, y, 32, 2); dots(x, r, 10, ['#7d5a3a'], 2); },
  pk: (x, r) => {
    DRAW.soil(x, r);
    const s = 9 + Math.floor(r() * 3);
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 20, s + 1, s * 0.75 + 1, 0, 0, 7); x.fill();
    x.fillStyle = P.pumpkin; x.beginPath(); x.ellipse(16, 20, s, s * 0.75, 0, 0, 7); x.fill();
    x.fillStyle = P.pumpkinD; x.fillRect(11, 14, 1, 12); x.fillRect(16, 13, 1, 14); x.fillRect(21, 14, 1, 12);
    x.fillStyle = P.stem; x.fillRect(15, 10, 3, 4);
  },
  b: (x, r) => {
    grassBase(x, r, false);
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 18, 15, 13, 0, 0, 7); x.fill();
    x.fillStyle = P.bush; x.beginPath(); x.ellipse(16, 18, 14, 12, 0, 0, 7); x.fill();
    dots(x, r, 30, [P.bushD, P.bushL, P.leafO], 2);
  },
  r: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 19, 14, 11, 0, 0, 7); x.fill();
    x.fillStyle = P.rock; x.beginPath(); x.ellipse(16, 19, 13, 10, 0, 0, 7); x.fill();
    x.fillStyle = P.rockL; x.fillRect(9, 12, 8, 3); x.fillStyle = P.rockD; x.fillRect(10, 24, 14, 3);
  },
  s: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(5, 9, 22, 19);
    x.fillStyle = P.trunk; x.fillRect(6, 13, 20, 14);
    x.fillStyle = '#c99d6a'; x.beginPath(); x.ellipse(16, 13, 10, 4, 0, 0, 7); x.fill();
    x.strokeStyle = '#a07a4e'; x.beginPath(); x.ellipse(16, 13, 5, 2, 0, 0, 7); x.stroke();
  },
  f: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(0, 9, 32, 6); x.fillRect(0, 18, 32, 5);
    x.fillStyle = P.woodD; x.fillRect(0, 10, 32, 4); x.fillRect(0, 19, 32, 3);
    for (const px of [3, 26]) { x.fillStyle = P.K; x.fillRect(px - 1, 5, 6, 24); x.fillStyle = P.wood; x.fillRect(px, 6, 4, 22); }
  },
  wall: (x, r) => {
    x.fillStyle = P.wood; x.fillRect(0, 0, 32, 32); x.fillStyle = P.woodD;
    for (let y = 0; y < 32; y += 8) x.fillRect(0, y, 32, 1);
    dots(x, r, 6, [P.woodD], 2);
  },
  win: (x, r) => {
    DRAW.wall(x, r);
    x.fillStyle = P.K; x.fillRect(8, 6, 16, 16); x.fillStyle = '#f2d27a'; x.fillRect(10, 8, 12, 12);
    x.fillStyle = P.K; x.fillRect(15, 8, 2, 12); x.fillRect(10, 13, 12, 2);
  },
  roof: (x, r) => {
    x.fillStyle = P.roof; x.fillRect(0, 0, 32, 32); x.fillStyle = P.roofD;
    for (let y = 0; y < 32; y += 6) for (let i = (y / 6) % 2 * 4; i < 32; i += 8) x.fillRect(i, y, 1, 6);
    for (let y = 5; y < 32; y += 6) x.fillRect(0, y, 32, 1);
  },
  door: (x, r) => {
    DRAW.wall(x, r);
    x.fillStyle = P.K; x.fillRect(6, 2, 20, 30); x.fillStyle = P.door; x.fillRect(8, 4, 16, 28);
    x.fillStyle = '#e8b93a'; x.fillRect(20, 18, 2, 2);
  },
  floor: (x, r) => { x.fillStyle = P.floor; x.fillRect(0, 0, 32, 32); x.fillStyle = P.floorD; for (let y = 0; y < 32; y += 8) x.fillRect(0, y, 32, 1); x.fillRect(Math.floor(r() * 32), 0, 1, 8); x.fillRect(Math.floor(r() * 32), 16, 1, 8); },
  iwall: (x) => { x.fillStyle = '#d9c4a0'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#b89e74'; x.fillRect(0, 26, 32, 6); x.fillStyle = P.K; x.fillRect(0, 31, 32, 1); },
  board: (x) => { DRAW.iwall(x); x.fillStyle = P.K; x.fillRect(1, 4, 30, 18); x.fillStyle = '#2f4a3a'; x.fillRect(2, 5, 28, 16); x.fillStyle = '#e8e4d8'; x.fillRect(5, 9, 8, 1); x.fillRect(5, 13, 14, 1); x.fillRect(16, 9, 9, 1); },
  desk: (x, r) => {
    DRAW.floor(x, r);
    x.fillStyle = P.K; x.fillRect(3, 8, 26, 16); x.fillStyle = '#8a5a34'; x.fillRect(4, 9, 24, 10); x.fillStyle = '#6b4426'; x.fillRect(4, 19, 24, 4);
    x.fillStyle = P.K; x.fillRect(5, 23, 3, 7); x.fillRect(24, 23, 3, 7);
  },
  table: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(1, 9, 30, 14); x.fillStyle = '#6e2a1c'; x.fillRect(2, 10, 28, 8); x.fillStyle = '#9a4430'; x.fillRect(3, 11, 20, 2);
    x.fillStyle = '#4e1d13'; x.fillRect(2, 18, 28, 4); x.fillStyle = P.K; x.fillRect(4, 22, 3, 8); x.fillRect(25, 22, 3, 8);
  },
  GW: (x, r) => {
    x.fillStyle = P.stone; x.fillRect(0, 0, 32, 32);
    x.fillStyle = P.stoneD; for (let y = 0; y < 32; y += 8) { x.fillRect(0, y, 32, 1); for (let i = (y / 8) % 2 * 8; i < 32; i += 16) x.fillRect(i, y, 1, 8); }
    dots(x, r, 10, [P.stoneL, '#5f7a3a'], 2);
  },
  GD: (x) => {
    x.fillStyle = P.stone; x.fillRect(0, 0, 32, 32);
    x.fillStyle = P.K; x.beginPath(); x.moveTo(3, 32); x.lineTo(3, 12); x.quadraticCurveTo(16, -2, 29, 12); x.lineTo(29, 32); x.fill();
    x.fillStyle = '#5a3a22'; x.beginPath(); x.moveTo(5, 32); x.lineTo(5, 13); x.quadraticCurveTo(16, 1, 27, 13); x.lineTo(27, 32); x.fill();
    x.fillStyle = '#3e2816'; x.fillRect(15, 6, 2, 26);
    x.fillStyle = '#2a1b10'; for (const [sx, sy] of [[8, 14], [19, 14], [8, 22], [19, 22]]) x.fillRect(sx, sy, 5, 5);
  },
  fire: (x, r, f) => {
    grassBase(x, r, false);
    x.fillStyle = P.K; x.fillRect(5, 22, 22, 6); x.fillStyle = P.trunk; x.fillRect(6, 23, 20, 4);
    const h = f ? 16 : 13;
    x.fillStyle = '#e8592a'; x.beginPath(); x.moveTo(8, 24); x.quadraticCurveTo(16, 24 - h * 2, 24, 24); x.fill();
    x.fillStyle = '#f2b23a'; x.beginPath(); x.moveTo(11, 24); x.quadraticCurveTo(16 + (f ? 1 : -1), 24 - h * 1.3, 21, 24); x.fill();
    x.fillStyle = '#fff1b0'; x.fillRect(15, 19, 2, 4);
  },
  doorL: (x, r) => DRAW.door(x, r),
  thatch: (x, r) => {
    x.fillStyle = '#c8873a'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#a86a2a';
    for (let y = 0; y < 32; y += 5) for (let i = (y / 5) % 2 * 3; i < 32; i += 6) x.fillRect(i, y, 1, 4);
    for (let y = 4; y < 32; y += 5) x.fillRect(0, y, 32, 1);
    dots(x, r, 8, ['#e0a85a'], 2);
  },
  pkg: (x, r) => {
    grassBase(x, r);
    for (const [cx, cy, s] of [[11, 21, 7], [22, 23, 6]]) {
      x.fillStyle = P.K; x.beginPath(); x.ellipse(cx, cy, s + 1, s * 0.75 + 1, 0, 0, 7); x.fill();
      x.fillStyle = P.pumpkin; x.beginPath(); x.ellipse(cx, cy, s, s * 0.75, 0, 0, 7); x.fill();
      x.fillStyle = P.pumpkinD; x.fillRect(cx - 3, cy - 4, 1, 8); x.fillRect(cx + 2, cy - 4, 1, 8);
      x.fillStyle = P.stem; x.fillRect(cx - 1, cy - s * 0.75 - 2, 2, 3);
    }
  },
  hay: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 20, 15, 11, 0, 0, 7); x.fill();
    x.fillStyle = '#e0c060'; x.beginPath(); x.ellipse(16, 20, 14, 10, 0, 0, 7); x.fill();
    x.fillStyle = '#c8a040'; for (let i = 0; i < 9; i++) x.fillRect(5 + i * 3, 13 + (i % 3) * 2, 1, 10);
    x.fillStyle = '#f2dc8a'; x.fillRect(9, 13, 10, 2);
  },
  mush: (x, r) => {
    grassBase(x, r, false);
    for (const [mx, my, c] of [[9, 18, '#c0392b'], [20, 12, '#e07b22'], [22, 24, '#c0392b']]) {
      x.fillStyle = '#efe6d0'; x.fillRect(mx - 1, my, 3, 5);
      x.fillStyle = P.K; x.fillRect(mx - 5, my - 4, 11, 5); x.fillStyle = c; x.fillRect(mx - 4, my - 3, 9, 3);
      x.fillStyle = '#fff'; x.fillRect(mx - 2, my - 3, 1, 1); x.fillRect(mx + 2, my - 2, 1, 1);
    }
  },
  logs: (x, r) => {
    grassBase(x, r);
    for (const [lx, ly] of [[4, 18], [16, 18], [10, 9]]) {
      x.fillStyle = P.K; x.fillRect(lx - 1, ly - 1, 14, 12); x.fillStyle = P.trunk; x.fillRect(lx, ly, 12, 10);
      x.fillStyle = '#c99d6a'; x.beginPath(); x.ellipse(lx + 9, ly + 5, 3, 5, 0, 0, 7); x.fill();
      x.fillStyle = '#a07a4e'; x.fillRect(lx + 9, ly + 4, 1, 2);
    }
  },
  well: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(4, 3, 2, 18); x.fillRect(26, 3, 2, 18); x.fillRect(2, 1, 28, 4);
    x.fillStyle = P.roof; x.fillRect(3, 2, 26, 2);
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 22, 13, 8, 0, 0, 7); x.fill();
    x.fillStyle = P.stone; x.beginPath(); x.ellipse(16, 22, 12, 7, 0, 0, 7); x.fill();
    x.fillStyle = '#1e2a3a'; x.beginPath(); x.ellipse(16, 20, 8, 3.5, 0, 0, 7); x.fill();
    x.fillStyle = P.stoneD; x.fillRect(6, 25, 20, 2);
    x.fillStyle = P.wood; x.fillRect(5, 6, 1, 14); x.fillRect(26, 6, 1, 14); x.fillStyle = '#8a8680'; x.fillRect(15, 5, 1, 12);
  },
  barrel: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(8, 6, 16, 24); x.fillStyle = P.wood; x.fillRect(9, 7, 14, 22);
    x.fillStyle = P.woodD; x.fillRect(13, 7, 1, 22); x.fillRect(18, 7, 1, 22);
    x.fillStyle = '#5a5650'; x.fillRect(9, 10, 14, 2); x.fillRect(9, 24, 14, 2);
    x.fillStyle = '#c99d6a'; x.fillRect(9, 7, 14, 2);
  },
  cart: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(2, 12, 28, 12); x.fillStyle = P.wood; x.fillRect(3, 13, 26, 10);
    x.fillStyle = P.woodD; x.fillRect(3, 17, 26, 1);
    for (const cx of [8, 16, 23]) { x.fillStyle = P.K; x.beginPath(); x.ellipse(cx, 11, 5, 4, 0, 0, 7); x.fill(); x.fillStyle = P.pumpkin; x.beginPath(); x.ellipse(cx, 11, 4, 3, 0, 0, 7); x.fill(); }
    for (const wx of [7, 25]) { x.fillStyle = P.K; x.beginPath(); x.arc(wx, 25, 5, 0, 7); x.fill(); x.fillStyle = P.woodD; x.beginPath(); x.arc(wx, 25, 3, 0, 7); x.fill(); }
  },
  picnic: (x, r) => {
    grassBase(x, r, false);
    x.fillStyle = P.K; x.fillRect(1, 6, 30, 22);
    for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 7; xx++) { x.fillStyle = (xx + yy) % 2 ? '#e8e0d0' : '#c0392b'; x.fillRect(2 + xx * 4, 7 + yy * 4, 4, 4); }
    x.fillStyle = P.K; x.fillRect(19, 9, 9, 8); x.fillStyle = '#a8653a'; x.fillRect(20, 10, 7, 6);
    x.fillStyle = '#f2e4a0'; x.fillRect(6, 18, 6, 4); x.fillStyle = '#3a9bd0'; x.fillRect(14, 19, 3, 6);
  },
  bench: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(2, 10, 28, 12); x.fillStyle = P.wood; x.fillRect(3, 11, 26, 4); x.fillRect(3, 16, 26, 3);
    x.fillStyle = P.K; x.fillRect(5, 22, 3, 7); x.fillRect(24, 22, 3, 7);
  },
  mailbox: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(14, 16, 4, 14); x.fillRect(7, 6, 18, 12); x.fillStyle = P.wood; x.fillRect(15, 17, 2, 13);
    x.fillStyle = '#3a6ea8'; x.fillRect(8, 7, 16, 10); x.fillStyle = '#2a4e78'; x.fillRect(8, 12, 16, 1);
    x.fillStyle = '#c0392b'; x.fillRect(24, 4, 2, 7); x.fillRect(26, 4, 3, 3);
  },
  stall: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(1, 2, 30, 8); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#f4ead2' : '#c0392b'; x.fillRect(2 + i * 6, 3, 6, 6); }
    x.fillStyle = P.K; x.fillRect(3, 10, 2, 12); x.fillRect(27, 10, 2, 12); x.fillRect(1, 18, 30, 12);
    x.fillStyle = P.wood; x.fillRect(2, 19, 28, 10);
    x.fillStyle = P.pumpkin; x.fillRect(6, 15, 6, 4); x.fillRect(14, 16, 4, 3); x.fillStyle = '#d9b28f'; x.fillRect(20, 14, 6, 5);
  },
  sign: (x, r) => {
    grassBase(x, r);
    x.fillStyle = P.K; x.fillRect(14, 16, 4, 14); x.fillRect(5, 6, 22, 13);
    x.fillStyle = P.wood; x.fillRect(15, 17, 2, 13); x.fillRect(6, 7, 20, 11); x.fillStyle = P.woodD; x.fillRect(8, 10, 16, 1); x.fillRect(8, 13, 12, 1);
  },
};

// tops for tall tiles (32x64, bottom half sits on the tile)
const TOP = {
  T: (x, r) => {
    x.fillStyle = P.K; x.fillRect(11, 40, 10, 24); x.fillStyle = P.trunk; x.fillRect(12, 40, 8, 24); x.fillStyle = P.trunkD; x.fillRect(13, 44, 2, 18);
    const cols = [['#c8642a', '#a8471f', '#e08a3a'], ['#d99a2b', '#b8742a', '#efc05a'], ['#b5502a', '#8f3a1c', '#d8743a']][Math.floor(r() * 3)];
    x.fillStyle = P.K; x.beginPath(); x.ellipse(16, 26, 16, 19, 0, 0, 7); x.fill();
    x.fillStyle = cols[0]; x.beginPath(); x.ellipse(16, 26, 15, 18, 0, 0, 7); x.fill();
    for (let i = 0; i < 40; i++) { x.fillStyle = cols[1 + Math.floor(r() * 2)]; const a = r() * 6.3, d = r() * 13; x.fillRect(16 + Math.cos(a) * d * 1.0 - 1, 26 + Math.sin(a) * d * 1.2 - 1, 3, 3); }
    x.fillStyle = cols[1]; x.fillRect(3, 34, 26, 2);
  },
  clock: (x, r) => {
    TOP.T(x, rng(77));
    x.fillStyle = P.K; x.beginPath(); x.arc(16, 50, 8, 0, 7); x.fill();
    x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(16, 50, 7, 0, 7); x.fill();
    x.fillStyle = P.K; x.fillRect(16, 45, 1, 5); x.fillRect(16, 50, 4, 1);
  },
  corn: (x, r) => {
    for (const cx of [7, 16, 25]) {
      x.fillStyle = P.K; x.fillRect(cx - 1, 14, 4, 50); x.fillStyle = '#9a8a3a'; x.fillRect(cx, 15, 2, 49);
      for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#b8a04a' : '#8a7a30'; x.fillRect(cx + (i % 2 ? 2 : -6), 22 + i * 9, 6, 2); }
      x.fillStyle = '#e8c04a'; x.fillRect(cx + 2, 32, 3, 7); x.fillStyle = '#d8b45a'; x.fillRect(cx - 1, 10, 4, 6);
    }
  },
  lamp: (x, r, f) => {
    x.fillStyle = P.K; x.fillRect(14, 24, 4, 40); x.fillStyle = '#4a3a2e'; x.fillRect(15, 24, 2, 40);
    x.fillStyle = P.K; x.fillRect(9, 12, 14, 16); x.fillStyle = f ? '#ffd36b' : '#ffc94a'; x.fillRect(11, 15, 10, 11);
    x.fillStyle = '#3a2a22'; x.fillRect(9, 10, 14, 3); x.fillRect(12, 28, 8, 2);
  },
};

// tile catalogue: solid = blocks walking; top = also draws a tall overlay; anim = number of frames
export const TILES = {
  g: {}, flowers: {}, leaves: {}, tg: { tall: true }, p: {}, w: { solid: true, anim: 2 }, soil: {}, pk: { solid: true },
  b: { solid: true }, r: { solid: true }, s: { solid: true }, f: { solid: true },
  wall: { solid: true }, win: { solid: true }, roof: { solid: true }, door: {},
  floor: {}, iwall: { solid: true }, board: { solid: true }, desk: { solid: true }, table: { solid: true },
  GW: { solid: true }, GD: { solid: true }, fire: { solid: true, anim: 2 }, sign: { solid: true },
  T: { solid: true, top: 'T' }, clock: { solid: true, top: 'clock' }, lamp: { solid: true, top: 'lamp', anim: 2 },
  doorL: { solid: true }, thatch: { solid: true }, pkg: { solid: true }, hay: { solid: true }, mush: { solid: true }, logs: { solid: true },
  well: { solid: true }, barrel: { solid: true }, cart: { solid: true }, picnic: { solid: true }, bench: { solid: true },
  mailbox: { solid: true }, stall: { solid: true }, corn: { solid: true, top: 'corn' },
};

const cache = new Map();
export function tileCanvas(key, variant, frame = 0) {
  const k = key + ':' + variant + ':' + frame;
  let c = cache.get(k);
  if (c) return c;
  const base = TILES[key] && TILES[key].top ? 'g' : key;
  c = makeCanvas(T, T, x => (DRAW[base] || DRAW.g)(x, rng(variant * 31 + 7), frame));
  cache.set(k, c);
  return c;
}
export function topCanvas(key, variant, frame = 0) {
  const k = 'top:' + key + ':' + variant + ':' + frame;
  let c = cache.get(k);
  if (c) return c;
  c = makeCanvas(T, T * 2, x => TOP[key](x, rng(variant * 17 + 3), frame));
  cache.set(k, c);
  return c;
}
