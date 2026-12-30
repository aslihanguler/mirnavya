import { paw, R, tone } from './brush';
import { hash2, valueNoise } from './color';
import type { PixelCanvas } from './pixel';

// Zeminin üstüne bir kez işlenen, çarpışması olmayan süsler

export type Decor =
  | { kind: 'bed'; x: number; y: number; rx: number; ry: number; plant: 'flowers' | 'veg' }
  | { kind: 'clump'; x: number; y: number; c: 0 | 1 | 2 }
  | { kind: 'petals'; x: number; y: number }
  | { kind: 'puddle'; x: number; y: number; rx: number; ry: number }
  | { kind: 'manhole' | 'step' | 'shroom' | 'shell' | 'star' | 'bone' | 'chalkCat' | 'chalkFish' | 'chalkGame' | 'catYinYang' | 'nazar'; x: number; y: number }
  | { kind: 'paws'; x: number; y: number; n: number; dx: number; dy: number }
  | { kind: 'litter'; x: number; y: number; w: number; h: number; n: number };

const CLUMP = [['#ffffff', '#ffd25e'], ['#f7a8c4', '#fff0c0'], ['#b99cf0', '#fff0c0']];
const LEAF = ['#e68b4a', '#cd6a3e', '#dcb04a', '#f3b3c0'];

/** Zemin pikselini verilen orana göre karartır ya da açar */
function tint(pc: PixelCanvas, x: number, y: number, r: number, g: number, b: number, a: number): void {
  if (!pc.alpha(x, y)) return;
  const i = ((y | 0) * pc.w + (x | 0)) * 4, d = pc.data;
  d[i] += (r - d[i]) * a;
  d[i + 1] += (g - d[i + 1]) * a;
  d[i + 2] += (b - d[i + 2]) * a;
}
/** Taşın üstünde pürüzlü duran tebeşir izi */
const chalk = (pc: PixelCanvas, x: number, y: number, c: 0 | 1 | 2 = 0): void => {
  const [r, g, b] = [[255, 252, 240], [255, 196, 208], [196, 236, 255]][c];
  tint(pc, x, y, r, g, b, hash2(x, y, 33) > 0.22 ? 0.78 : 0.35);
};
const pattern = (rows: string[], x: number, y: number, f: (px: number, py: number, ch: string) => void): void =>
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') f(x + i, y + j, ch); }));

const CHALK_CAT = [
  '.##.............##..',
  '.#.##.........##.#..',
  '.#...##.....##...#..',
  '.#.....#####.....#..',
  '.#...............#..',
  '#.................#.',
  '#....##.....##....#.',
  '#....##.....##....#.',
  '#.................#.',
  '#ooo.....+.....ooo#.',
  '#......#.#.#......#.',
  '##......#.#......##.',
  '..##...........##...',
  '....###########.....',
];
const CHALK_FISH = ['..#####....#.', '.#.....#..##.', '#.#..#..##.#.', '#......##..#.', '.#.....#.###.', '..#####....#.'];

export function drawDecor(pc: PixelCanvas, list: readonly Decor[]): void {
  list.forEach((d, k) => {
    const { x, y } = d;
    switch (d.kind) {
      case 'bed': bed(pc, d.x, d.y, d.rx, d.ry, d.plant, k); break;
      case 'clump': clump(pc, x, y, d.c, k); break;
      case 'petals':
        for (let i = 0; i < 40; i++) {
          const a = hash2(i, k, 91) * 6.28, r = Math.sqrt(hash2(i, k, 92)) * 24;
          pc.px(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.45), i % 3 ? '#f3b3c0' : '#fcdcdc');
        }
        break;
      case 'puddle': puddle(pc, x, y, d.rx, d.ry); break;
      case 'manhole':
        pc.ellipse(x, y, 8, 6, '#3e3c52'); pc.ellipse(x, y - 0.5, 7, 5, '#6c6b7e'); pc.ellipse(x, y - 0.5, 5.6, 3.8, '#57566b');
        paw(pc, x - 1, y - 1, '#9596a2');
        break;
      case 'step':
        pc.ellipse(x + 0.5, y + 1.2, 5, 3.4, R.grass[0]); pc.ellipse(x, y, 4.6, 3, '#ab917c'); pc.ellipse(x - 0.3, y - 0.5, 4.2, 2.4, '#dfc8a6');
        pc.px(x + 1, y, '#ab917c'); pc.px(x + 2, y + 1, '#ab917c');
        break;
      case 'shroom':
        pc.hline(x, x + 2, y + 1, '#d9544f'); pc.px(x + 1, y, '#f07a68'); pc.px(x, y + 1, '#fff3e0'); pc.px(x + 1, y + 2, '#f3dfc4');
        break;
      case 'shell':
        pc.hline(x, x + 3, y + 2, '#c98f86'); pc.hline(x, x + 3, y + 1, '#f7cdb8'); pc.hline(x + 1, x + 2, y, '#fff0e4'); pc.px(x + 1, y + 1, '#e4a596');
        break;
      case 'star':
        for (const [i, j] of [[0, -3], [0, -2], [-1, -1], [0, -1], [1, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-1, 1], [0, 1], [1, 1], [-2, 2], [2, 2]]) pc.px(x + i, y + j, i + j < 0 ? '#ff9f6e' : '#e2704e');
        break;
      case 'bone':
        pc.hline(x, x + 7, y, '#f4ecdf');
        for (const i of [2, 4, 6]) pc.vline(x + i, y - 1, y + 1, '#d9cfc4');
        for (const j of [-1, 0, 1]) pc.px(x - 1, y + j, '#f4ecdf');
        pc.px(x + 8, y - 1, '#f4ecdf'); pc.px(x + 8, y + 1, '#f4ecdf');
        break;
      case 'chalkCat': pattern(CHALK_CAT, x, y, (i, j, ch) => chalk(pc, i, j, ch === '#' ? 0 : 1)); break;
      case 'chalkFish': pattern(CHALK_FISH, x, y, (i, j) => chalk(pc, i, j, 2)); break;
      case 'chalkGame':
        // seksek
        [[0, 0], [0, 9], [-5, 18], [5, 18], [0, 27], [-5, 36], [5, 36]].forEach(([ox, oy], i) => {
          for (let t = 0; t <= 9; t++) { chalk(pc, x + ox + t, y + oy); chalk(pc, x + ox + t, y + oy + 9); chalk(pc, x + ox, y + oy + t); chalk(pc, x + ox + 9, y + oy + t); }
          if (i % 2 === 0) for (const [a, b] of [[4, 5], [5, 5], [4, 6], [5, 6], [3, 4], [6, 4], [4, 3], [5, 3]]) chalk(pc, x + ox + a, y + oy + b, i % 4 ? 2 : 1);
        });
        break;
      case 'catYinYang': yinYang(pc, x, y); break;
      case 'nazar': nazar(pc, x, y); break;
      case 'paws':
        for (let i = 0; i < d.n; i++) {
          const px = Math.round(x + d.dx * i), py = Math.round(y + d.dy * i) + (i % 2) * 3 - 1;
          for (const [a, b] of [[0, 1], [1, 1], [0, 2], [1, 2], [-1, 0], [2, 0], [0, -1], [1, -1]]) tint(pc, px + a, py + b, 74, 60, 78, 0.45);
        }
        break;
      case 'litter':
        for (let i = 0; i < d.n; i++) {
          const px = Math.floor(x + hash2(i, k, 90) * d.w), py = Math.floor(y + hash2(i, k, 93) * d.h), c = LEAF[Math.floor(hash2(i, k, 94) * 4)];
          if (!pc.alpha(px, py) || !pc.alpha(px + 1, py + 1)) continue;
          pc.px(px, py, c); pc.px(px + 1, py, c);
          if (i % 2) pc.px(px + 1, py - 1, c);
          tint(pc, px + 1, py + 1, 40, 36, 60, 0.4);
        }
        break;
    }
  });
}

function clump(pc: PixelCanvas, cx: number, cy: number, c: number, seed: number): void {
  const [petal, eye] = CLUMP[c];
  for (let i = 0; i < 9; i++) {
    const a = hash2(i, seed, 80) * 6.28, d = Math.sqrt(hash2(i, seed, 81)) * 12;
    const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.6);
    pc.px(x, y + 2, R.grass[0]);
    if (i % 3 === 0) {
      pc.px(x + 1, y + 2, R.grass[0]);
      pc.px(x - 1, y, petal); pc.px(x + 1, y, petal); pc.px(x, y - 1, petal); pc.px(x, y + 1, petal); pc.px(x, y, eye);
    } else { pc.px(x, y, petal); pc.px(x, y + 1, R.grass[0]); }
  }
}

function puddle(pc: PixelCanvas, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
    for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) + (valueNoise(x * 0.25, y * 0.4, 44) - 0.5) * 0.45;
      if (d <= 1) pc.px(x, y, d > 0.84 ? '#5c6b88' : d > 0.68 ? '#7c97b8' : (y - x * 0.4 + 4000) % 11 < 2 ? '#c4e2ee' : '#93b8d2');
    }
}

/** Taş kenarlı tarh: çiçek ya da sebze */
function bed(pc: PixelCanvas, cx: number, cy: number, rx: number, ry: number, plant: 'flowers' | 'veg', k: number): void {
  const inner = (x: number, y: number) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
  for (let y = cy - ry - 3; y <= cy + ry + 3; y++)
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const d = inner(x, y);
      if (d > 1.42) continue;
      if (d > 1.02) {
        const a = Math.floor(((Math.atan2(y - cy, (x - cx) * (ry / rx)) + Math.PI) / (Math.PI * 2)) * 22);
        pc.px(x, y, d > 1.34 ? (y > cy ? '#4f6a55' : R.stone[1]) : tone(R.stone, 2 + hash2(a, k, 100) * 2.4 - (y > cy ? 0.6 : 0)));
      } else pc.px(x, y, tone(R.soil, 1 + (hash2(x >> 1, y, 101) > 0.7 ? 1 : 0) - (d > 0.86 && y < cy ? 1 : 0) + ((y + 40) % 5 === 0 ? -1 : 0)));
    }
  const sow = (f: (x: number, y: number, h: number) => void, dx: number, dy: number) => {
    for (let y = cy - ry + 5; y <= cy + ry - 1; y += dy)
      for (let x = cx - rx + 3 + ((y / dy) % 2 < 1 ? 0 : dx / 2); x <= cx + rx - 3; x += dx) if (inner(x, y) < 0.8) f(Math.round(x), y, hash2(x, y, 110 + k));
  };
  if (plant === 'veg') sow((x, y, h) => {
    if (y < cy - 2) {
      // havuç
      for (const [dx, dy] of [[-1, -3], [0, -4], [1, -3], [0, -2], [-1, -1], [1, -1]]) pc.px(x + dx, y + dy, dy < -2 ? R.ivy[3] : R.ivy[1]);
      pc.hline(x - 1, x + 1, y, '#e6853e'); pc.px(x, y + 1, '#b85a34');
    } else if (h > 0.45) {
      // lahana
      pc.ellipse(x, y - 1, 3.6, 2.9, '#4d8852'); pc.ellipse(x, y - 1.4, 2.8, 2.1, '#8cbf63'); pc.ellipse(x, y - 1.6, 1.6, 1.2, '#cfe59a'); pc.px(x - 2, y - 1, '#cfe59a');
    } else {
      // balkabağı
      pc.ellipse(x, y - 1, 3.8, 2.9, '#c96a34'); pc.ellipse(x - 0.6, y - 1.5, 2.9, 2.1, '#ee9440'); pc.vline(x, y - 3, y, '#d57a38'); pc.px(x - 2, y - 3, '#ffc574'); pc.px(x, y - 4, '#4d8852'); pc.px(x + 1, y - 5, '#4d8852');
    }
  }, 8, 6);
  else sow((x, y, h) => {
    if ((x + y + k * 5) % 14 < 5) {
      // lavanta
      for (const dx of [-1, 1, 3]) { const t = y - 7 + (dx === 1 ? 0 : 1); pc.vline(x + dx, y - 3, y, '#5f8f5e'); pc.vline(x + dx, t, y - 4, '#9a78d8'); pc.px(x + dx, t, '#cdb6f5'); pc.px(x + dx, y - 4, '#7657b4'); }
    } else {
      // lale
      const [a, b] = h < 0.3 ? ['#e4536a', '#ff9aa4'] : h < 0.6 ? ['#efae3e', '#ffe08a'] : h < 0.8 ? ['#e98ab0', '#ffd0e0'] : ['#e8dcd0', '#ffffff'];
      pc.vline(x, y - 3, y, '#3f7a4e'); pc.px(x - 1, y - 1, '#5f9c55'); pc.px(x + 1, y - 2, '#8cbf63'); pc.px(x - 1, y, '#3f7a4e');
      pc.rect(x - 1, y - 6, 3, 3, a); pc.px(x - 1, y - 7, a); pc.px(x + 1, y - 7, a); pc.px(x - 1, y - 6, b); pc.px(x, y - 6, b);
    }
  }, 6, 5);
}

/** Birbirine kıvrılmış ak ve kara iki kediden yin yang mozaiği */
function yinYang(pc: PixelCanvas, cx: number, cy: number): void {
  const r = 22, sq = 0.72;
  const joint = (x: number, y: number) => hash2(x >> 1, y >> 1, 57) > 0.86;
  for (let y = -Math.ceil(r * sq) - 6; y <= r * sq + 5; y++)
    for (let x = -r - 5; x <= r + 5; x++) {
      const u = x + 0.5, v = (y + 0.5) / sq, d = Math.hypot(u, v);
      if (d > r + 5) continue;
      let c: string;
      if (d > r) c = d > r + 4 ? '#7c5a3a' : Math.floor(((Math.atan2(v, u) + Math.PI) / (Math.PI * 2)) * 28) % 2 ? '#d9a23c' : '#b8443a';
      else {
        const top = Math.hypot(u, v + r / 2), bot = Math.hypot(u, v - r / 2);
        let white = u < 0;
        if (top < r / 2) white = true;
        if (bot < r / 2) white = false;
        // gözler
        if (top < 3.2) white = false;
        if (bot < 3.2) white = true;
        c = white ? (joint(x, y) ? '#d8cdc4' : '#f4ece0') : joint(x, y) ? '#51475c' : '#3c3448';
      }
      pc.px(cx + x, cy + y, c);
    }
  // gözler birer kedi başı: kulaklarını ekle
  for (const [oy, c] of [[-8, '#3c3448'], [8, '#f4ece0']] as const)
    for (const [x, y] of [[-3, -3], [-3, -4], [-2, -3], [2, -3], [2, -4], [1, -3]]) pc.px(cx + x, cy + oy + y, c);
}

/** Kedi gözlü nazar boncuğu mozaiği, çevresinde çini yaprakları */
function nazar(pc: PixelCanvas, cx: number, cy: number): void {
  const r = 20, sq = 0.7;
  for (let y = -16; y <= 16; y++)
    for (let x = -r - 2; x <= r + 2; x++) {
      const u = x + 0.5, v = (y + 0.5) / sq, d = Math.hypot(u, v), a = Math.atan2(v, u);
      const petal = r - 3 + Math.cos(a * 12) * 2.4;
      if (d > petal) continue;
      const g = hash2(x >> 1, y >> 1, 58) > 0.85;
      let c = d > petal - 1.6 ? '#2b5f7a' : d > 14 ? (g ? '#d8cfc0' : '#f5ecdc') : d > 12.6 ? '#c9943e' : d > 8.4 ? (g ? '#27507f' : '#2f62a0') : d > 5.4 ? '#f7f3ea' : '#7cc3dd';
      if (d <= 5.4 && Math.abs(u) < 1.4 * Math.sqrt(Math.max(0, 1 - (v / 5) ** 2))) c = '#2a2338';
      if (d > 14.4 && d < petal - 1.6 && Math.cos(a * 12) > 0.86) c = '#3f9aa0';
      pc.px(cx + x, cy + y, c);
    }
}
