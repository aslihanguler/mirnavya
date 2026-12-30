import { fillTri, groundShadow, INK, leaves, paw, PETALS, R, type Ramp, softOutline, stoneColor, type StoneStyle, tone } from './brush';
import { hash2, Rng } from './color';
import { awning, beam } from './houseKit';
import { renderHouses } from './houses';
import { PixelCanvas, stampAscii } from './pixel';

// Kasabanın dekorları: ağaçlar, bahçe eşyaları, pazar, park ve liman

const LEAF_OUT = '#1e3a3c', LEAF_SOFT = '#2f5a48';
const PINK = '#f4b0a8';

// ——— bitkiler ———

/** 0: geniş yapraklı, 1: elma, 2: çiçek açmış */
function tree(kind: 0 | 1 | 2): PixelCanvas {
  const pc = new PixelCanvas(56, 66);
  const ramp = kind === 2 ? R.blossom : kind === 1 ? R.leafWarm : R.leaf;
  for (let y = 34; y < 64; y++) {
    const w = 3.2 + Math.max(0, y - 56) * 0.55 + Math.max(0, 42 - y) * 0.12, e = Math.sin(y * 0.16 + kind) * 1.1;
    for (let x = Math.floor(28 + e - w); x <= 28 + e + w; x++) {
      const t = (x - 28 - e) / w;
      pc.px(x, y, tone(R.wood, (t < -0.35 ? 3 : t < 0.35 ? 2 : 1) - (hash2(x, y >> 2, 130) > 0.72 ? 1 : 0)));
    }
  }
  for (const [x0, y0, x1, y1] of [[28, 42, 16, 30], [28, 40, 40, 28], [28, 44, 29, 28]]) { pc.line(x0, y0, x1, y1, R.wood[1]); pc.line(x0, y0 - 1, x1, y1 - 1, R.wood[2]); }
  leaves(pc, [[16, 36, 10, 7], [40, 35, 11, 7], [28, 38, 11, 6]], [ramp[0], ramp[0], ramp[1], ramp[1]], 200 + kind);
  const k = kind === 1 ? 1 : 0;
  leaves(pc, [[42, 27, 11, 9], [13, 28, 11, 9], [29, 31, 13, 9], [38, 16 - k, 11, 10], [18, 17, 12, 10], [28, 10, 11, 8], [27, 21, 11, 8]], ramp, 210 + kind);
  if (kind === 0) {
    // kuş evi
    pc.rect(33, 40, 7, 8, R.wood[4]); pc.rect(33, 46, 7, 2, R.wood[3]); pc.circle(36.5, 43.5, 1.6, INK);
    pc.hline(32, 40, 39, R.teal[2]); pc.hline(33, 39, 38, R.teal[3]); pc.hline(35, 37, 37, R.teal[3]); pc.px(36, 47, R.wood[1]);
  }
  if (kind === 1) for (let i = 0; i < 9; i++) {
    const x = 8 + Math.floor(hash2(i, 1, 140) * 40), y = 10 + Math.floor(hash2(i, 2, 140) * 28);
    if (pc.alpha(x, y) && pc.alpha(x + 1, y + 1)) { pc.rect(x, y, 2, 2, '#e4634a'); pc.px(x, y, '#ffb08a'); }
  }
  softOutline(pc, kind === 2 ? '#5c2c55' : LEAF_OUT, kind === 2 ? R.blossom[0] : LEAF_SOFT);
  groundShadow(pc, 28, 63, 14, 3);
  return pc;
}

/** Kuzey sınırındaki sık orman: önde çalılar, arkada gövdeler; yan yana dizilince kesintisiz görünür */
function forestEdge(): PixelCanvas {
  const pc = new PixelCanvas(48, 42);
  pc.rect(4, 0, 40, 22, '#1d3f40');
  for (const [x, w] of [[9, 4], [22, 5], [36, 4]]) for (let y = 0; y < 26; y++) for (let i = 0; i < w; i++) pc.px(x + i, y, i === 0 ? R.wood[2] : i === w - 1 ? R.wood[0] : R.wood[1]);
  leaves(pc, [[10, 6, 9, 6], [26, 4, 10, 6], [40, 7, 7, 6]], [R.leaf[0], R.leaf[0], R.leaf[1], R.leaf[2]], 260);
  leaves(pc, [[9, 28, 9, 9], [24, 25, 10, 10], [39, 28, 9, 9], [16, 33, 10, 7], [32, 33, 10, 7]], R.leaf, 262);
  for (const [x, y, c] of [[8, 24, 0], [21, 19, 2], [36, 25, 0], [15, 31, 3], [29, 30, 0], [41, 32, 2], [25, 36, 3]] as const) { const p = PETALS[c]; pc.px(x, y - 1, p); pc.px(x - 1, y, p); pc.px(x + 1, y, p); pc.px(x, y + 1, p); pc.px(x, y, '#fff6d6'); }
  softOutline(pc, LEAF_OUT, LEAF_SOFT);
  return pc;
}

function bush(): PixelCanvas {
  const pc = new PixelCanvas(28, 21);
  leaves(pc, [[8, 13, 7, 6], [20, 13, 7, 6], [14, 10, 8, 7]], R.leaf, 150);
  for (const [x, y] of [[6, 9], [13, 6], [20, 10], [15, 13], [9, 15]]) { pc.rect(x, y, 3, 3, '#8d9ee8'); pc.px(x, y, '#c9d4ff'); pc.px(x + 1, y, '#c9d4ff'); pc.px(x + 2, y + 2, '#6a72c4'); }
  softOutline(pc, LEAF_OUT, LEAF_SOFT);
  return pc;
}

function sunflowers(): PixelCanvas {
  const pc = new PixelCanvas(26, 34);
  for (const [x, y, h] of [[6, 10, 23], [13, 6, 27], [20, 12, 21]]) {
    pc.vline(x, y, y + h - 1, R.ivy[1]); pc.vline(x + 1, y, y + h - 1, R.ivy[0]);
    for (const [dy, s] of [[9, 1], [14, -1], [18, 1]]) if (dy < h - 2) { pc.ellipse(x + s * 3 + 0.5, y + dy, 2.6, 1.6, R.ivy[2]); pc.px(x + s * 3, y + dy - 1, R.ivy[3]); }
    pc.circle(x + 0.5, y, 4.6, '#eda63a'); pc.circle(x, y - 0.6, 3.8, '#ffd25e'); pc.circle(x + 0.5, y, 2.2, R.wood[1]); pc.px(x, y - 1, '#a8703e');
  }
  softOutline(pc, '#3a3034', '#4a4a3a');
  return pc;
}

/** Yüzü olan saksı */
function flowerpot(): PixelCanvas {
  const pc = new PixelCanvas(16, 21);
  leaves(pc, [[8, 6, 6, 5], [5, 9, 4, 3], [11, 9, 4, 3]], R.ivy, 170);
  for (const [x, y] of [[4, 4], [9, 2], [11, 7], [6, 8]]) { pc.rect(x, y, 2, 2, '#ffd25e'); pc.px(x, y, '#fff0b0'); }
  pc.rect(3, 11, 10, 9, R.tile[2]); pc.vline(3, 12, 19, R.tile[3]); pc.vline(12, 12, 19, R.tile[1]); pc.rect(2, 11, 12, 2, R.tile[3]); pc.hline(2, 13, 12, R.tile[1]);
  pc.px(5, 15, INK); pc.px(10, 15, INK); pc.hline(7, 8, 16, '#f7b9b4'); pc.px(6, 17, INK); pc.px(9, 17, INK);
  softOutline(pc);
  return pc;
}

// ——— bahçe ———

/** Tahtalarının ucu kedi kulağı gibi çatallı çit */
function fenceH(): PixelCanvas {
  const pc = new PixelCanvas(16, 17);
  pc.rect(0, 8, 16, 2, '#d9c3a4'); pc.hline(0, 15, 9, '#b89584'); pc.rect(0, 13, 16, 1, '#b89584');
  for (const x of [1, 9]) {
    pc.rect(x, 3, 6, 13, '#f6ead2'); pc.vline(x + 5, 3, 15, '#cdb49a'); pc.vline(x, 4, 15, '#fffaf0');
    pc.px(x, 2, '#f6ead2'); pc.px(x, 1, '#f6ead2'); pc.px(x + 1, 2, '#f6ead2'); pc.px(x + 5, 2, '#cdb49a'); pc.px(x + 5, 1, '#cdb49a'); pc.px(x + 4, 2, '#f6ead2');
    pc.px(x + 2, 9, '#a5836f'); pc.px(x + 3, 9, '#a5836f'); pc.hline(x + 1, x + 4, 15, '#a8b07c');
  }
  softOutline(pc, '#54394a', '#7c5a62');
  return pc;
}

function fenceV(): PixelCanvas {
  const pc = new PixelCanvas(9, 22);
  pc.vline(4, 4, 21, '#cdb49a'); pc.vline(5, 4, 21, '#a5836f');
  pc.rect(2, 4, 5, 10, '#f6ead2'); pc.vline(6, 4, 13, '#cdb49a'); pc.vline(2, 2, 3, '#f6ead2'); pc.vline(6, 2, 3, '#cdb49a');
  softOutline(pc, '#54394a', '#7c5a62');
  return pc;
}

/** Bahçe kapısı: güllü kemer, kulaklı tepe, sallanan tabela */
function gardenArch(): PixelCanvas {
  const pc = new PixelCanvas(60, 50);
  for (const x of [8, 48]) { pc.rect(x, 18, 4, 31, R.wood[3]); pc.vline(x, 18, 48, R.wood[4]); pc.vline(x + 3, 18, 48, R.wood[1]); pc.rect(x - 1, 45, 6, 4, R.stone[2]); pc.hline(x - 1, x + 4, 45, R.stone[4]); }
  for (let x = 6; x < 54; x++) { const y = 17 - Math.round(Math.sqrt(Math.max(0, 1 - ((x + 0.5 - 30) / 24) ** 2)) * 9); pc.rect(x, y, 1, 4, R.wood[2]); pc.px(x, y, R.wood[4]); }
  for (const s of [-1, 1]) {
    fillTri(pc, [30 + s * 17, 0], [30 + s * 20, 12], [30 + s * 8, 9], R.wood[3]);
    fillTri(pc, [30 + s * 16.5, 4], [30 + s * 18, 11], [30 + s * 12, 9], PINK);
  }
  leaves(pc, [[8, 39, 4, 5], [7, 30, 4, 5], [10, 22, 5, 4], [12, 14, 5, 4], [20, 10, 5, 3], [50, 18, 5, 4], [52, 27, 4, 4]], R.ivy, 160);
  for (const [x, y] of [[6, 38], [8, 30], [4, 25], [11, 20], [10, 12], [18, 8], [49, 16], [53, 23]]) rose(pc, x, y);
  pc.vline(26, 12, 13, '#4a4358'); pc.vline(33, 12, 13, '#4a4358');
  pc.rect(23, 14, 14, 7, '#e9cf9e'); pc.hline(23, 36, 14, '#fbe8bf'); pc.hline(23, 36, 20, R.wood[3]);
  paw(pc, 29, 17, '#8a4a42');
  softOutline(pc, INK, '#54394a');
  return pc;
}
function rose(pc: PixelCanvas, x: number, y: number): void {
  pc.rect(x, y, 3, 3, '#e4536a'); pc.px(x, y, '#ff9aa4'); pc.px(x + 1, y + 1, '#ffd0d0'); pc.px(x + 2, y + 2, '#a8324e');
}

function bench(): PixelCanvas {
  const pc = new PixelCanvas(34, 22);
  for (const x of [3, 28]) { pc.rect(x, 2, 3, 19, R.wood[1]); pc.vline(x, 2, 20, R.wood[2]); pc.px(x, 1, R.wood[1]); pc.px(x + 2, 1, R.wood[1]); }
  for (const y of [4, 8]) { pc.rect(1, y, 32, 3, R.wood[3]); pc.hline(1, 32, y, R.wood[4]); pc.hline(1, 32, y + 2, R.wood[2]); }
  pc.rect(1, 13, 32, 4, R.wood[3]); pc.hline(1, 32, 13, R.wood[4]); pc.hline(1, 32, 16, R.wood[1]);
  pc.rect(6, 7, 9, 7, '#e4736a'); pc.hline(6, 14, 7, '#f7a092'); pc.vline(14, 8, 13, '#b34c55'); paw(pc, 10, 10, '#fbd0c0');
  for (let x = 17; x < 27; x++) for (let y = 12; y < 15; y++) pc.px(x, y, (x + y) % 4 < 2 ? '#6bb0a9' : '#f3e2c0');
  softOutline(pc);
  return pc;
}

/** Direği kedi kuyruğu gibi kıvrılan sokak lambası */
function lamp(): PixelCanvas {
  const pc = new PixelCanvas(20, 42);
  const d = R.iron[1], a = R.iron[2];
  pc.rect(4, 10, 2, 28, d); pc.vline(4, 10, 37, a); pc.rect(2, 37, 6, 4, d); pc.hline(2, 7, 37, a);
  for (const [x, y] of [[4, 9], [4, 8], [4, 7], [5, 6], [5, 5], [6, 4], [7, 3], [8, 2], [9, 2], [10, 2], [11, 2], [12, 3], [13, 4], [13, 5], [12, 6]]) { pc.px(x, y, a); pc.px(x + 1, y, d); }
  pc.px(5, 20, a); pc.rect(3, 19, 4, 2, d); pc.hline(3, 6, 19, a);
  pc.rect(10, 8, 7, 1, d); pc.rect(9, 9, 9, 1, d); pc.rect(10, 10, 7, 7, '#ffe8a0'); pc.hline(11, 12, 11, '#fff8e0'); pc.vline(13, 10, 16, '#f0c060'); pc.rect(10, 17, 7, 1, d); pc.rect(12, 18, 3, 1, d);
  pc.px(10, 7, d); pc.px(16, 7, d);
  softOutline(pc, R.iron[0], R.iron[0]);
  return pc;
}

function mailbox(): PixelCanvas {
  const pc = new PixelCanvas(16, 24);
  pc.rect(7, 12, 3, 12, R.wood[2]); pc.vline(7, 12, 23, R.wood[3]);
  pc.rect(2, 4, 12, 9, '#d9544f'); pc.hline(3, 12, 13, '#a83c48'); pc.hline(2, 13, 4, '#f07a68'); pc.vline(13, 5, 12, '#a83c48');
  for (const [x, y] of [[2, 3], [3, 3], [2, 2], [12, 3], [13, 3], [13, 2]]) pc.px(x, y, '#d9544f');
  pc.vline(4, 7, 8, INK); pc.vline(10, 7, 8, INK); pc.px(7, 9, '#ffd0c8'); pc.hline(5, 9, 11, '#7c2c3c');
  pc.hline(0, 1, 9, '#fff3e0'); pc.hline(14, 15, 9, '#fff3e0');
  pc.rect(9, 0, 3, 3, '#ffd25e');
  softOutline(pc, INK, INK);
  return pc;
}

/** Kedi kulübesi */
function catHut(): PixelCanvas {
  const pc = new PixelCanvas(36, 36);
  for (let y = 15; y < 34; y++) for (let x = 5; x < 31; x++) pc.px(x, y, (y - 15) % 5 === 4 ? R.wood[1] : tone(R.wood, 3 - (x > 27 ? 1 : 0) + (hash2(x >> 2, Math.floor((y - 15) / 5), 180) > 0.75 ? 1 : 0)));
  for (const s of [-1, 1]) {
    fillTri(pc, [18 + s * 13, 1], [18 + s * 14, 15], [18 + s * 3, 9], R.teal[2]);
    fillTri(pc, [18 + s * 12, 5], [18 + s * 13, 13], [18 + s * 7, 10], PINK);
  }
  for (let y = 8; y < 18; y++) for (let x = 0; x < 36; x++) if (Math.abs(x + 0.5 - 18) < 9 + (y - 8) * 0.85) pc.px(x, y, y === 17 ? R.teal[0] : (y - 8) % 3 === 2 ? R.teal[1] : hash2((x + Math.floor(y / 3) * 2) >> 2, Math.floor(y / 3), 181) > 0.7 ? R.teal[3] : R.teal[2]);
  pc.ellipse(18, 27, 7.5, 7.5, R.wood[1]); pc.ellipse(18, 27.5, 6.2, 6.8, '#33213a'); pc.rect(11, 32, 14, 2, '#e4736a'); pc.hline(11, 24, 32, '#f7a092');
  pc.rect(13, 13, 10, 5, '#fbe8bf'); pc.hline(15, 19, 15, '#5f7f9c'); pc.px(20, 14, '#5f7f9c'); pc.px(20, 16, '#5f7f9c');
  pc.rect(4, 33, 28, 2, R.stone[1]); pc.hline(4, 31, 33, R.stone[3]);
  softOutline(pc, INK, '#54394a');
  return pc;
}

function laundry(): PixelCanvas {
  const pc = new PixelCanvas(50, 38);
  for (const x of [2, 45]) { pc.rect(x, 3, 3, 34, R.wood[3]); pc.vline(x + 2, 3, 36, R.wood[1]); pc.rect(x - 1, 5, 5, 2, R.wood[2]); }
  const rope = (x: number) => 7 + Math.round(3 * (1 - ((x - 25) / 21) ** 2));
  for (let x = 5; x < 45; x++) pc.px(x, rope(x), '#efe6d8');
  for (let x = 7; x < 19; x++) for (let j = 1; j < 17; j++) pc.px(x, rope(x) + j, j > 13 && j < 16 ? '#6bb0a9' : x === 18 ? '#dcc9b0' : '#fbf0dc');
  paw(pc, 12, 16, '#e58a92');
  for (let x = 21; x < 35; x++) for (let j = 1; j < 14; j++) if (j < 5 || (x > 23 && x < 32)) pc.px(x, rope(x) + j, x > 30 ? '#c9574c' : j % 4 === 3 ? '#fbd9b8' : '#ea7a62');
  for (let j = 1; j < 10; j++) pc.rect(37, rope(37) + j, 3, 1, j % 3 === 0 ? '#e0d4ff' : '#8d78d0');
  pc.rect(37, rope(37) + 9, 5, 2, '#8d78d0');
  for (const x of [8, 17, 22, 33, 38]) pc.vline(x, rope(x) - 1, rope(x) + 1, '#c98a4a');
  softOutline(pc);
  return pc;
}

function wheelbarrow(): PixelCanvas {
  const pc = new PixelCanvas(36, 26);
  leaves(pc, [[11, 8, 6, 5], [20, 7, 7, 6], [26, 10, 4, 4]], R.ivy, 190);
  for (const [x, y, c, l] of [[8, 5, '#e98ab0', '#ffd0e0'], [14, 3, '#efae3e', '#ffe08a'], [19, 2, '#e4536a', '#ff9aa4'], [24, 5, '#9a78d8', '#cdb6f5'], [17, 8, '#ffffff', '#ffd25e'], [11, 9, '#9a78d8', '#cdb6f5'], [26, 9, '#efae3e', '#ffe08a']] as const) { pc.rect(x, y, 3, 3, c); pc.px(x + 1, y + 1, l); pc.px(x, y, l); }
  for (let y = 12; y < 20; y++) { const i = (y - 12) * 0.6; pc.hline(Math.round(6 + i), Math.round(29 - i), y, y === 12 ? R.wood[4] : y % 3 === 0 ? R.wood[1] : R.wood[3]); }
  pc.line(28, 14, 35, 11, R.wood[2]); pc.line(28, 15, 35, 12, R.wood[1]); pc.rect(24, 19, 2, 6, R.wood[1]);
  pc.circle(10, 20.5, 4.5, R.wood[0]); pc.circle(10, 20.5, 3.2, R.wood[3]); pc.vline(10, 17, 23, R.wood[1]); pc.hline(7, 12, 20, R.wood[1]);
  softOutline(pc);
  return pc;
}

/** İki nokta arasında sarkan ışık ipi; ampuller geceleri ayrıca parlar */
export const LIGHT_ROPE = { w: 45, rise: 24, sag: 11, bulbs: [0.1, 0.26, 0.42, 0.58, 0.74, 0.9] } as const;
/** Ampulün ipin sol ucuna göre yeri */
export function bulbAt(t: number): { x: number; y: number } {
  const { w, rise, sag } = LIGHT_ROPE;
  return { x: Math.round(w * t), y: Math.round(-rise * t + sag * 4 * t * (1 - t)) };
}
function lightRope(): PixelCanvas {
  const { w, rise, sag, bulbs } = LIGHT_ROPE;
  const pc = new PixelCanvas(w + 6, 32);
  for (let i = 0; i <= 80; i++) { const t = i / 80; pc.px(3 + w * t, 4 + rise - rise * t + sag * 4 * t * (1 - t), '#4a3a50'); }
  bulbs.forEach((t, i) => {
    const b = bulbAt(t), x = b.x + 3, y = b.y + rise + 4;
    pc.px(x, y + 1, '#4a3a50'); pc.rect(x - 1, y + 2, 3, 3, ['#ffd25e', '#ff9a7a', '#fff0b0'][i % 3]); pc.px(x - 1, y + 2, '#fffbe8');
  });
  return pc;
}

// ——— sokak ———

/** Kapağı kaymış çöp kovası, içinden balık kılçığı sarkıyor */
function bin(): PixelCanvas {
  const pc = new PixelCanvas(20, 25);
  const m = ['#42525c', '#5c6f76', '#7b9094', '#a3b5b2', '#cbd8cf'];
  for (let y = 9; y < 24; y++) for (let x = 3; x < 17; x++) {
    const t = (x - 3) / 13, rib = x % 3 === 0;
    if (y > 21 && (x === 3 || x === 16)) continue;
    pc.px(x, y, tone(m, (t < 0.18 ? 2 : t < 0.45 ? 3 : t < 0.75 ? 2 : 1) - (rib ? 1 : 0) - (y === 14 || y === 20 ? 1 : 0)));
  }
  pc.ellipse(10, 9, 7.5, 2.4, m[0]);
  // kılçık
  pc.line(12, 9, 15, 1, '#f4ecdf'); for (const [x, y] of [[12, 6], [15, 6], [13, 3], [16, 4]]) pc.px(x, y, '#d9cfc4'); pc.rect(14, 0, 4, 2, '#f4ecdf'); pc.px(16, 0, INK);
  // yan duran kapak
  for (let x = 1; x < 13; x++) { const y = 8 - Math.round((x - 1) * 0.35); pc.px(x, y, m[3]); pc.px(x, y + 1, m[2]); pc.px(x, y - 1, x > 2 && x < 11 ? m[4] : m[3]); }
  pc.rect(5, 3, 3, 2, m[1]);
  paw(pc, 9, 17, m[0]);
  softOutline(pc);
  return pc;
}

/** Kedi kulaklı karton kutu, içinde battaniye */
function box(): PixelCanvas {
  const pc = new PixelCanvas(24, 20);
  const c = ['#8d6238', '#b8864e', '#d3a468', '#e6c08a', '#f3d8a8'];
  // açık arka kapaklar kulak gibi durur
  fillTri(pc, [4, 1], [3, 9], [10, 7], c[2]); fillTri(pc, [20, 1], [21, 9], [14, 7], c[1]);
  fillTri(pc, [5, 4], [5, 8], [9, 7], PINK); fillTri(pc, [19, 4], [19, 8], [15, 7], '#dd8f8c');
  pc.rect(2, 7, 20, 12, c[3]);
  pc.rect(2, 7, 20, 3, '#5b3a34');
  for (let x = 3; x < 21; x++) { const y = 8 + (x % 5 < 2 ? 1 : 0); pc.vline(x, y, 9, x % 6 < 3 ? '#e4736a' : '#fbe3c8'); }
  pc.hline(2, 21, 10, c[4]); pc.vline(21, 10, 18, c[1]); pc.vline(20, 11, 18, c[2]); pc.hline(2, 21, 18, c[1]);
  pc.rect(10, 11, 4, 3, '#f8e6c0'); paw(pc, 6, 14, c[0]); pc.hline(14, 18, 15, c[1]); pc.hline(14, 17, 17, c[1]);
  softOutline(pc);
  return pc;
}

/** Buza yatırılmış balık kasası */
function crate(): PixelCanvas {
  const pc = new PixelCanvas(24, 23);
  pc.ellipse(12, 7, 9.5, 4, '#e6f4f6'); for (let i = 0; i < 14; i++) pc.px(3 + Math.floor(hash2(i, 1, 60) * 18), 4 + Math.floor(hash2(i, 2, 60) * 5), i % 2 ? '#b8dce6' : '#ffffff');
  for (const [x, y, a, b] of [[4, 5, '#6f93b4', '#c4dcea'], [11, 3, '#e4825a', '#ffc79a'], [12, 7, '#6f93b4', '#c4dcea']] as const) { pc.ellipse(x + 3.5, y + 1.5, 4.2, 2, a); pc.hline(x + 1, x + 5, y, b); pc.vline(x + 8, y - 1, y + 4, a); pc.px(x + 1, y + 1, INK); }
  for (const [y, k] of [[10, 0], [15, 1]]) { pc.rect(1, y, 22, 4, R.wood[3]); pc.hline(1, 22, y, R.wood[4]); pc.hline(1, 22, y + 3, R.wood[2]); pc.px(8 + k * 6, y + 1, R.wood[2]); pc.px(9 + k * 6, y + 2, R.wood[2]); }
  pc.hline(2, 21, 14, R.wood[0]); pc.hline(2, 21, 19, R.wood[0]); pc.rect(1, 20, 22, 2, R.wood[2]); pc.hline(1, 22, 20, R.wood[3]);
  for (const x of [1, 20]) { pc.rect(x, 9, 3, 13, R.wood[2]); pc.vline(x, 9, 21, R.wood[4]); pc.vline(x + 2, 9, 21, R.wood[1]); pc.px(x + 1, 11, INK); pc.px(x + 1, 17, INK); }
  softOutline(pc);
  return pc;
}

/** Kuyrukların taştığı balık fıçısı */
function barrel(): PixelCanvas {
  const pc = new PixelCanvas(20, 27);
  for (const [x, y, c, l] of [[6, 1, '#6f93b4', '#c4dcea'], [12, 3, '#e4825a', '#ffc79a']] as const) { pc.vline(x, y + 2, y + 8, c); pc.vline(x + 1, y + 2, y + 8, l); for (const [dx, dy] of [[-2, 0], [-1, 1], [2, 1], [3, 0], [-2, 1], [3, 1], [-1, 2], [2, 2]]) pc.px(x + dx, y + dy, c); }
  for (let y = 8; y < 26; y++) {
    const w = 7 + Math.sin(((y - 8) / 17) * Math.PI) * 2;
    for (let x = Math.floor(10 - w); x < 10 + w; x++) { const t = (x + 0.5 - 10) / w; pc.px(x, y, tone(R.wood, (t < -0.7 ? 2 : t < -0.1 ? 4 : t < 0.5 ? 3 : 2) - ((x + 30) % 4 === 0 ? 1 : 0))); }
  }
  pc.ellipse(10, 8.5, 7, 2.2, R.wood[0]); pc.hline(5, 14, 7, R.wood[4]);
  for (const y of [12, 21]) { const w = 7 + Math.sin(((y - 8) / 17) * Math.PI) * 2; for (let x = Math.floor(10 - w); x < 10 + w; x++) { pc.px(x, y, x < 9 ? '#9aa4b4' : '#5f6a80'); pc.px(x, y + 1, '#454e66'); } }
  softOutline(pc);
  return pc;
}

/** Direğe asılı tabela */
function sign(kind: 'fish' | 'cat' | 'vet'): PixelCanvas {
  const pc = new PixelCanvas(28, 30);
  beam(pc, 3, 3, 3, 27); pc.rect(2, 27, 5, 3, R.stone[2]); pc.hline(2, 6, 27, R.stone[3]);
  beam(pc, 3, 5, 23, 2); pc.line(6, 11, 11, 7, R.wood[1]);
  pc.vline(11, 7, 9, '#4a4358'); pc.vline(22, 7, 9, '#4a4358');
  const b = kind === 'vet' ? ['#cfdcd4', '#f4f8f0', '#ffffff'] : ['#c9a070', '#f0d6a4', '#fff0cc'];
  pc.rect(8, 10, 18, 13, b[1]); pc.hline(8, 25, 10, b[2]); pc.hline(8, 25, 22, b[0]);
  pc.px(8, 9, b[1]); pc.px(9, 9, b[1]); pc.px(8, 8, b[1]); pc.px(25, 9, b[1]); pc.px(24, 9, b[1]); pc.px(25, 8, b[1]);
  if (kind === 'vet') { pc.rect(15, 12, 4, 9, '#3fa36a'); pc.rect(12, 14, 10, 4, '#3fa36a'); paw(pc, 16, 15, '#ffffff'); }
  else if (kind === 'fish') { pc.ellipse(16, 16.5, 5.6, 3, '#4470a0'); pc.ellipse(15.4, 15.6, 4.4, 1.8, '#7fb0d0'); pc.px(13, 15, INK); for (const [x, y] of [[21, 16], [22, 15], [23, 14], [22, 17], [23, 18], [22, 16], [23, 15], [23, 17]]) pc.px(x, y, '#4470a0'); }
  else { stampAscii(pc, ['.i.......i.', '.ii.....ii.', '.iii...iii.', '.iiiiiiiii.', 'iiiiiiiiiii', '.iibiiibii.', 'iiiiipiiiii', '.iiiiiiiii.', '..iiiiiii..'], 11, 12, { i: '#5a3f52', b: '#ffdc7a', p: '#f4a59a' }); }
  softOutline(pc);
  return pc;
}

// ——— pazar ———

type Goods = 'fish' | 'fruit' | 'flower' | 'bread' | 'dumpling' | 'matruska' | 'samovar';
const CREAM: Ramp = ['#c9b49a', '#efe0c4', '#fff6e2'];

/** Kulaklı tenteli tezgâh; ön yüzünde kasalar, üstünde mallar */
function stall(cloth: Ramp, goods: Goods): PixelCanvas {
  const pc = new PixelCanvas(56, 52);
  for (const x of [5, 48]) beam(pc, x, 12, 3, 38);
  pc.rect(8, 13, 40, 15, '#54394a'); pc.hline(8, 47, 27, '#6b4a56');
  // tezgâh
  pc.rect(3, 31, 50, 18, R.wood[2]);
  for (let x = 3; x < 53; x++) for (let y = 34; y < 49; y++) pc.px(x, y, (x - 3) % 7 === 6 ? R.wood[1] : tone(R.wood, 3 - (hash2(Math.floor((x - 3) / 7), 1, 62) > 0.6 ? 1 : 0) + ((x - 3) % 7 === 0 ? 1 : 0)));
  pc.rect(2, 29, 52, 4, R.wood[3]); pc.hline(2, 53, 29, R.wood[4]); pc.hline(2, 53, 32, R.wood[1]); pc.hline(3, 52, 33, R.wood[0]);
  pc.hline(3, 52, 48, R.wood[1]);
  displayGoods(pc, goods);
  // tezgâhın önündeki tabela
  pc.rect(20, 37, 16, 9, R.wood[0]); pc.rect(21, 38, 14, 7, '#4f6a55'); pc.hline(21, 34, 38, '#66826a'); paw(pc, 24, 41, '#fbf0dc'); pc.hline(29, 32, 40, '#fbf0dc'); pc.hline(29, 31, 42, '#cfe0c4');
  // tente ve kulakları
  for (const s of [-1, 1]) {
    fillTri(pc, [28 + s * 23, 0], [28 + s * 25, 10], [28 + s * 11, 7], cloth[1]);
    fillTri(pc, [28 + s * 22, 3], [28 + s * 23.5, 9], [28 + s * 15, 7], PINK);
  }
  awning(pc, 1, 54, 6, 7, cloth, CREAM, 6);
  softOutline(pc);
  return pc;
}

function displayGoods(pc: PixelCanvas, goods: Goods): void {
  const rng = new Rng(goods.length * 13 + 7), y = 29;
  const wickers = (x: number, w: number) => { for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) pc.px(x + i, y - 4 + j, (i + j) % 2 ? '#c99a5c' : '#a8763e'); pc.hline(x, x + w - 1, y - 4, '#e6c08a'); };
  if (goods === 'fish') {
    pc.rect(5, y - 3, 46, 3, '#e6f4f6'); for (let i = 0; i < 20; i++) pc.px(5 + rng.int(0, 45), y - rng.int(1, 3), '#b8dce6');
    [[6, 25], [16, 24], [27, 25], [38, 24]].forEach(([x, fy], i) => { const [c, l] = i === 1 ? ['#e4825a', '#ffc79a'] : i === 3 ? ['#8a9cc0', '#d6e0f0'] : ['#6f93b4', '#c4dcea']; pc.ellipse(x + 4, fy + 1, 4.8, 2.4, c); pc.hline(x + 1, x + 6, fy - 1, l); pc.vline(x + 9, fy - 1, fy + 3, c); pc.px(x + 10, fy - 2, c); pc.px(x + 10, fy + 4, c); pc.px(x + 1, fy, INK); });
    for (const x of [14, 28, 42]) { pc.vline(x, 17, 18, '#8a7a88'); pc.rect(x - 1, 19, 3, 5, '#7f9db8'); pc.px(x - 1, 19, '#d6e4ee'); pc.px(x - 1, 24, '#7f9db8'); pc.px(x + 1, 24, '#7f9db8'); }
  } else if (goods === 'fruit') {
    const lots: [number, string, string][] = [[5, '#d9443f', '#ff9a86'], [17, '#efae3e', '#ffe08a'], [29, '#7fb048', '#cfe59a'], [41, '#8a5ab8', '#cdb6f5']];
    for (const [x, c, l] of lots) { for (const [dx, dy] of [[1, -5], [4, -6], [7, -5], [2, -7], [6, -8]]) { pc.circle(x + dx + 1.5, y + dy + 0.5, 1.9, c); pc.px(x + dx, y + dy - 1, l); } wickers(x, 11); }
  } else if (goods === 'flower') {
    for (let k = 0; k < 6; k++) {
      const x = 5 + k * 8;
      pc.rect(x + 1, y - 4, 5, 4, ['#8aa8b8', '#c87848', '#6f93a4'][k % 3]); pc.hline(x + 1, x + 5, y - 4, '#d8e6ea');
      for (let i = 0; i < 6; i++) { const fx = x + rng.int(0, 5), fy = y - 6 - rng.int(0, 5); pc.vline(fx + 1, fy + 1, y - 5, R.ivy[2]); const c = PETALS[(k + (i > 3 ? 1 : 0)) % 5]; pc.rect(fx, fy, 3, 2, c); pc.px(fx + 1, fy, '#fff6e2'); }
    }
  } else if (goods === 'bread') {
    for (const [x, w] of [[5, 13], [38, 13]]) { for (let i = 0; i < 4; i++) { pc.line(x + 1 + i * 3, y - 4, x + 3 + i * 3, y - 11 + (i % 2), '#c98440'); pc.line(x + 2 + i * 3, y - 4, x + 4 + i * 3, y - 11 + (i % 2), '#edb765'); } wickers(x, w); }
    for (const [x, by] of [[20, 27], [28, 27], [24, 23]]) { pc.ellipse(x + 4, by, 4.4, 2.8, '#b86f36'); pc.ellipse(x + 3.6, by - 0.6, 3.7, 2, '#e2a257'); pc.px(x + 2, by - 2, '#ffe0a0'); pc.px(x + 4, by - 1, '#fff0cc'); pc.px(x + 6, by - 2, '#ffe0a0'); }
  } else if (goods === 'dumpling') {
    for (const x of [6, 21, 36]) {
      for (const j of [0, 1]) { pc.rect(x, y - 4 - j * 5, 13, 4, j ? '#d9b06e' : '#c99a5c'); pc.hline(x, x + 12, y - 4 - j * 5, '#f0d6a4'); pc.hline(x, x + 12, y - 1 - j * 5, '#8d6238'); }
      for (const i of [0, 4, 8]) { pc.ellipse(x + 2.5 + i, y - 10, 2.2, 1.8, '#fbf3e4'); pc.px(x + 2 + i, y - 12, '#e2d2bc'); }
    }
    for (const [x, sy] of [[12, 16], [27, 15], [42, 16]]) { pc.px(x, sy, '#e8e4ea'); pc.px(x + 1, sy + 1, '#e8e4ea'); pc.px(x, sy + 2, '#cfc6d0'); }
  } else if (goods === 'matruska') {
    // kedi matruşkalar: büyükten küçüğe
    let x = 4;
    [13, 11, 9, 7, 5].forEach((h, i) => {
      const w = Math.round(h * 0.72), c = ['#d9443f', '#4470a0', '#eab648', '#5f9c55', '#b58be0'][i], cx = x + w / 2;
      pc.ellipse(cx, y - h * 0.32, w / 2, h * 0.36, c); pc.ellipse(cx, y - h * 0.72, w * 0.4, h * 0.3, c);
      pc.px(Math.floor(cx - w * 0.36), Math.round(y - h), c); pc.px(Math.floor(cx + w * 0.3), Math.round(y - h), c);
      pc.ellipse(cx, y - h * 0.7, w * 0.27, h * 0.18, '#fbe3cc');
      if (h > 6) { pc.px(Math.floor(cx) - 1, Math.round(y - h * 0.72), INK); pc.px(Math.floor(cx) + 1, Math.round(y - h * 0.72), INK); pc.px(Math.floor(cx), Math.round(y - h * 0.3), '#fff0b0'); pc.px(Math.floor(cx) - 1, Math.round(y - h * 0.3) - 1, '#fff6e2'); pc.px(Math.floor(cx) + 1, Math.round(y - h * 0.3) - 1, '#fff6e2'); }
      x += w + 3;
    });
  } else {
    for (const [x, big] of [[7, 0], [22, 1], [39, 0]]) {
      const h = big ? 13 : 10, w = big ? 9 : 7, cx = x + w / 2;
      pc.ellipse(cx, y - h * 0.5, w / 2, h * 0.36, '#c98a34'); pc.ellipse(cx - 0.8, y - h * 0.54, w / 2 - 1.2, h * 0.28, '#ffd25e'); pc.vline(Math.floor(cx - 1.5), Math.round(y - h * 0.7), Math.round(y - h * 0.4), '#fff6d6');
      pc.rect(Math.floor(cx) - 2, y - 2, 4, 2, '#8a5a2c'); pc.rect(Math.floor(cx) - 1, y - h, 3, 2, '#c98a34'); pc.px(Math.floor(cx + w / 2) + 1, y - 5, '#8a5a2c'); pc.px(Math.floor(cx + w / 2) + 1, y - 4, '#8a5a2c');
      pc.px(Math.floor(cx) - 2, y - h + 1, '#c98a34'); pc.px(Math.floor(cx) + 3, y - h + 1, '#c98a34');
    }
    for (const x of [16, 33, 49]) { pc.rect(x, y - 3, 4, 3, '#fbf0dc'); pc.hline(x, x + 3, y - 2, '#4470a0'); pc.px(x + 4, y - 2, '#fbf0dc'); }
  }
}

/** Meydan çeşmesi: tepesinde ağzından su döken taş kedi */
function fountain(): PixelCanvas {
  const pc = new PixelCanvas(84, 78), cx = 42;
  const st: StoneStyle = { cw: 8, ch: 5, seed: 91, ramp: R.stone, joint: '#7a7280', loose: 0.25 };
  // havuz
  for (let y = 44; y < 76; y++) for (let x = 0; x < 84; x++) {
    const u = (x + 0.5 - cx) / 39, rim = 55 + Math.sqrt(Math.max(0, 1 - u * u)) * 13;
    if (Math.abs(u) <= 1 && y > 55 && y < rim + 7) pc.px(x, y, y < rim + 1.5 ? R.stone[4] : y < rim + 2.5 ? R.stone[1] : stoneColor(x, y, st));
  }
  pc.ellipse(cx, 55, 39, 13, R.stone[4]); pc.ellipse(cx, 55, 36, 11.4, R.stone[1]); pc.ellipse(cx, 56, 35, 10.8, '#4b95bd'); pc.ellipse(cx, 57, 33, 9.4, '#5aa7cc');
  for (const [r, c] of [[26, '#8ed3df'], [17, '#b8e8ee']] as const) for (let a = 0; a < 90; a++) if ((a >> 2) % 5 < 3) pc.px(cx + Math.cos((a / 90) * 6.283) * r, 57 + Math.sin((a / 90) * 6.283) * r * 0.28, c);
  for (const [x, y] of [[14, 55], [22, 62], [60, 63], [68, 55], [52, 49]]) { pc.hline(x, x + 3, y, '#c9eef5'); pc.px(x + 1, y - 1, '#f4fdff'); }
  for (const [x, y] of [[26, 60], [57, 58]]) { pc.hline(x, x + 3, y, '#e4825a'); pc.px(x + 4, y - 1, '#e4825a'); pc.px(x + 4, y + 1, '#e4825a'); pc.px(x, y, '#ffc79a'); }
  // sütun ve üst tas
  for (let y = 34; y < 58; y++) { const w = 5 + Math.max(0, y - 52) * 0.8 + Math.max(0, 38 - y) * 0.9; for (let x = Math.floor(cx - w); x < cx + w; x++) { const t = (x + 0.5 - cx) / w; pc.px(x, y, tone(R.stone, (t < -0.4 ? 4 : t < 0.2 ? 3 : t < 0.6 ? 2 : 1) - (y === 46 ? 1 : 0))); } }
  pc.ellipse(cx, 34, 17, 5, R.stone[1]); pc.ellipse(cx, 32.6, 17, 4.6, R.stone[4]); pc.ellipse(cx, 32.8, 14.5, 3.4, '#5aa7cc'); pc.hline(cx - 9, cx - 4, 32, '#c9eef5'); pc.hline(cx + 5, cx + 9, 34, '#8ed3df');
  // kenardan dökülen su
  for (const s of [-1, 1]) for (let y = 35; y < 57; y++) { const x = cx + s * (16 + Math.sqrt(y - 34) * 0.9); pc.px(x, y, y % 4 === 0 ? '#ffffff' : '#c9eef5'); pc.px(x + s, y, '#8ed3df'); if (y > 52) pc.px(x + s * 2, y, '#f4fdff'); }
  // oturan taş kedi
  const [d, m, l, h] = [R.stone[1], R.stone[2], R.stone[3], R.stone[4]];
  pc.ellipse(cx, 26, 6.5, 6.5, m); pc.ellipse(cx - 1, 25, 5, 5.4, l); pc.rect(cx - 5, 28, 10, 4, l); pc.vline(cx, 27, 31, d); pc.rect(cx + 4, 27, 2, 5, d);
  pc.ellipse(cx, 14, 6.6, 5.6, m); pc.ellipse(cx - 0.8, 13.4, 5.6, 4.8, l);
  for (const s of [-1, 1]) { fillTri(pc, [cx + s * 6, 4], [cx + s * 6.4, 13], [cx + s * 1, 9.5], s < 0 ? l : m); fillTri(pc, [cx + s * 5.4, 6.5], [cx + s * 5.6, 11], [cx + s * 3, 9.5], d); }
  pc.px(cx - 5, 11, h); pc.px(cx - 4, 10, h); pc.px(cx - 3, 14, INK); pc.px(cx - 4, 13, INK); pc.px(cx - 2, 13, INK); pc.px(cx + 2, 14, INK); pc.px(cx + 1, 13, INK); pc.px(cx + 3, 13, INK); pc.hline(cx - 1, cx, 16, d);
  for (let i = 0; i < 10; i++) pc.px(cx + 7 + Math.round(Math.sin(i * 0.5) * 1.6), 31 - i, i > 7 ? h : m);
  // ağzından dökülen su
  for (let y = 18; y < 33; y++) { pc.px(cx - 1, y, '#c9eef5'); pc.px(cx, y, y % 3 ? '#f4fdff' : '#8ed3df'); }
  // yosun
  for (const [x, y] of [[8, 66], [9, 67], [12, 68], [70, 66], [71, 67], [40, 74], [41, 74], [30, 73]]) { pc.px(x, y, R.ivy[2]); pc.px(x + 1, y, R.ivy[1]); }
  softOutline(pc);
  groundShadow(pc, cx, 72, 41, 5);
  return pc;
}

/** Çiçekli kapı önü sandığı yerine geçen dev yün yumağı */
function yarnBall(): PixelCanvas {
  const pc = new PixelCanvas(40, 28);
  pc.circle(15, 14, 12.6, '#8a3a72'); pc.circle(14.2, 13, 11.4, '#d0609a');
  for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) {
    if (Math.hypot(x, y) > 11.2) continue;
    const a = x * 0.4 - y > 2 ? x + y * 0.5 : x * 0.6 - y * 1.1, k = ((Math.floor(a) % 4) + 4) % 4;
    if (k === 0) pc.px(14 + x, 13 + y, '#a84880');
    else if (k === 1 && x + y < -3) pc.px(14 + x, 13 + y, '#f5a8c8');
  }
  for (let i = 0; i < 26; i++) { const x = 20 + i * 0.7, y = 25 + Math.sin(i * 0.55) * 1.6; pc.px(x, y, i % 4 === 0 ? '#f5a8c8' : '#d0609a'); }
  softOutline(pc, '#4a2448', '#7a3a68');
  return pc;
}

/** Parktaki dev tırmalama kulesi */
function scratchTower(): PixelCanvas {
  const pc = new PixelCanvas(52, 72);
  const rope = (x: number, y0: number, y1: number, w: number) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const t = i / (w - 1); pc.px(x + i, y, tone(['#8d6238', '#b8864e', '#d9b06e', '#f0d6a4'], (t < 0.25 ? 3 : t < 0.7 ? 2 : 1) - ((y + (i >> 1)) % 3 === 0 ? 1 : 0))); } };
  const shelf = (x: number, y: number, w: number, c: Ramp) => { pc.rect(x, y, w, 5, c[1]); pc.hline(x, x + w - 1, y, c[c.length - 1]); pc.hline(x, x + w - 1, y + 4, c[0]); for (let i = x + 1; i < x + w; i += 3) pc.px(i, y + 5, c[0]); };
  rope(12, 34, 66, 7); rope(32, 18, 66, 7);
  shelf(4, 64, 44, ['#3b5c88', '#5f8ab4', '#a6c8dc']);
  shelf(3, 42, 26, ['#a83c48', '#e4736a', '#ffb0a0']);
  // yuva
  pc.rect(24, 27, 24, 19, '#478a8f'); pc.hline(24, 47, 27, '#8fccc0'); pc.vline(47, 28, 45, '#264a5c'); pc.hline(24, 47, 45, '#264a5c'); pc.circle(36, 37, 6.6, '#264a5c'); pc.circle(36, 37.5, 5.4, '#2a2238'); pc.rect(31, 42, 10, 2, '#f7a092');
  // tepedeki sepet ve kulaklar
  fillTri(pc, [27, 3], [26, 15], [34, 11], '#e6a04e'); fillTri(pc, [45, 3], [46, 15], [38, 11], '#c98440'); fillTri(pc, [28.4, 7], [28, 13], [32, 11], PINK); fillTri(pc, [43.6, 7], [44, 13], [40, 11], PINK);
  shelf(24, 12, 24, ['#8d5a2c', '#e0983e', '#ffd28a']); pc.rect(26, 17, 20, 3, '#c98440');
  // sallanan ponpon ve kuş tüyü
  pc.vline(6, 47, 53, '#4a4358'); pc.circle(6.5, 55.5, 2.8, '#eab648'); pc.px(5, 54, '#fff0b0');
  pc.vline(50, 17, 26, '#4a4358'); for (const [x, y, c] of [[49, 27, '#e4536a'], [50, 28, '#ff9aa4'], [49, 29, '#e4536a'], [51, 30, '#6bb0a9'], [50, 31, '#6bb0a9']] as const) pc.px(x, y, c);
  // tırnak izleri
  for (const [x, y] of [[14, 52], [16, 53], [34, 53], [36, 52]]) pc.vline(x, y, y + 4, '#7a5230');
  softOutline(pc);
  return pc;
}

function rock(): PixelCanvas {
  const pc = new PixelCanvas(24, 17);
  pc.ellipse(9, 10, 8, 6, R.stone[1]); pc.ellipse(8.4, 9, 6.8, 4.8, R.stone[2]); pc.ellipse(7, 7.4, 4.4, 2.6, R.stone[3]); pc.px(5, 6, R.stone[4]); pc.px(6, 6, R.stone[4]);
  pc.ellipse(18, 12.4, 5, 3.6, R.stone[1]); pc.ellipse(17.4, 11.6, 4, 2.6, R.stone[2]); pc.px(16, 10, R.stone[4]);
  pc.line(10, 9, 13, 13, R.stone[0]);
  for (const [x, y, c] of [[2, 13, 2], [3, 14, 1], [4, 13, 3], [11, 5, 2], [12, 5, 3], [13, 6, 2], [14, 14, 1], [15, 14, 2], [21, 14, 2], [20, 15, 1]] as const) pc.px(x, y, R.ivy[c]);
  softOutline(pc);
  return pc;
}

/** Taş kenarlı gölet: nilüferler, sazlar, balıklar ve ortasında kedi adası */
function pond(): PixelCanvas {
  const pc = new PixelCanvas(116, 76), cx = 58, cy = 38;
  const wob = (a: number) => 1 + Math.sin(a * 3 + 0.6) * 0.035 + Math.sin(a * 5) * 0.025;
  for (let y = 0; y < 76; y++) for (let x = 0; x < 116; x++) {
    const u = (x + 0.5 - cx) / 56, v = (y + 0.5 - cy) / 35, a = Math.atan2(v, u), d = Math.hypot(u, v) / wob(a);
    if (d > 1) continue;
    if (d > 0.88) {
      // kenar taşları: her biri ayrı ton
      const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 46), f = ((a + Math.PI) / (Math.PI * 2)) * 46 - seg, h = hash2(seg, 2, 95);
      pc.px(x, y, f < 0.1 || d > 0.985 ? (v > 0 ? '#4f5a58' : R.stone[0]) : h > 0.82 ? R.ivy[2] : tone(R.stone, 2 + h * 2 + (d > 0.95 && v < 0 ? 1 : 0) - (d < 0.905 ? 1.4 : 0)));
    } else {
      const n = Math.sin(x * 0.12 + Math.sin(y * 0.2) * 1.2) + Math.sin(y * 0.33 + x * 0.05);
      pc.px(x, y, d > 0.8 && v < 0 ? '#3f7f9c' : d > 0.76 ? '#6fbcc8' : d < 0.42 ? (n > 1.1 ? '#4a94b8' : '#418ab0') : n > 1.2 ? '#62b2cc' : '#529fc2');
    }
  }
  for (const [x, y, w] of [[26, 24, 7], [70, 17, 6], [84, 46, 8], [36, 54, 7], [56, 60, 6], [18, 40, 5]]) { pc.hline(x, x + w, y, '#a9dfe6'); pc.hline(x + 2, x + w - 2, y - 1, '#e4fbff'); }
  // ada: küçük kayanın üstünde taş kedi
  pc.ellipse(58, 38, 11, 5, '#35789a'); pc.ellipse(58, 36, 9.5, 4.4, R.stone[1]); pc.ellipse(57, 34.8, 8, 3.2, R.stone[2]); pc.ellipse(56, 34, 5, 1.8, R.ivy[2]);
  pc.ellipse(58, 29, 4, 4.6, R.stone[3]); pc.ellipse(58, 22.6, 4, 3.4, R.stone[4]); fillTri(pc, [54.4, 16], [54, 22], [58, 20], R.stone[4]); fillTri(pc, [61.6, 16], [62, 22], [58, 20], R.stone[3]); pc.vline(61, 26, 33, R.stone[1]); pc.px(56, 22, INK); pc.px(59, 22, INK); pc.px(63, 31, R.stone[2]); pc.px(64, 30, R.stone[2]); pc.px(64, 29, R.stone[3]);
  // balıklar
  for (const [x, y, c, l, s] of [[32, 34, '#e4634a', '#ffb08a', 1], [82, 32, '#f4ece0', '#e4825a', -1], [44, 46, '#eab648', '#fff0b0', 1], [74, 56, '#e4634a', '#ffb08a', -1]] as const) { pc.ellipse(x, y, 3.4, 1.4, c); pc.px(x + s, y - 1, l); pc.px(x, y - 1, l); pc.px(x - s * 4, y - 1, c); pc.px(x - s * 4, y + 1, c); pc.px(x - s * 3, y, c); }
  // nilüferler
  [[24, 46, 1], [88, 24, 0], [66, 54, 2], [40, 18, 0], [94, 40, 1], [47, 60, 0], [30, 28, 0]].forEach(([x, y, f]) => {
    pc.ellipse(x, y + 0.8, 5, 2.8, '#35789a'); pc.ellipse(x, y, 5, 2.8, R.ivy[1]); pc.ellipse(x - 0.4, y - 0.4, 4, 2, R.ivy[2]); pc.hline(x + 1, x + 4, y, '#418ab0'); pc.px(x - 2, y - 1, R.ivy[3]);
    if (f) { const [c, l] = f === 1 ? ['#f2a0bc', '#ffd8e4'] : ['#f6efe2', '#ffffff']; pc.rect(x - 2, y - 4, 5, 3, c); pc.px(x, y - 5, l); pc.px(x - 3, y - 3, c); pc.px(x + 3, y - 3, c); pc.hline(x - 1, x + 1, y - 4, l); pc.px(x, y - 3, '#ffd25e'); }
  });
  // sazlar
  for (const [x, y, n] of [[8, 32, 4], [102, 50, 4], [98, 20, 3], [20, 62, 3]]) for (let i = 0; i < n; i++) { const h = 12 + Math.floor(hash2(i, x, 96) * 6), sx = x + i * 2; pc.vline(sx, y - h + 8, y + 8, i % 2 ? R.ivy[1] : R.ivy[2]); if (i % 2 === 0) { pc.vline(sx, y - h + 5, y - h + 9, R.wood[1]); pc.px(sx, y - h + 5, R.wood[3]); } }
  return pc;
}

// ——— liman ———

/** Burnunda kedi başı olan balıkçı teknesi */
function boat(): PixelCanvas {
  const pc = new PixelCanvas(76, 60);
  // direk, yelken yerine asılı bayraklar ve ağ
  beam(pc, 38, 4, 3, 36);
  for (let i = 0; i <= 20; i++) { pc.px(40 + i * 1.3, 6 + i * 1.35, '#4a3a50'); pc.px(38 - i * 1.2, 6 + i * 1.35, '#4a3a50'); }
  [[14, '#e4634a'], [11, '#ffd25e'], [8, '#6bb0a9'], [5, '#f4ece0']].forEach(([i, c]) => { const x = 38 - (i as number) * 1.2, y = 7 + (i as number) * 1.35; fillTri(pc, [x - 3, y + 2.6], [x + 1, y - 1.6], [x - 1, y + 6], c as string); });
  pc.rect(36, 1, 7, 4, '#e4634a'); pc.rect(36, 1, 7, 1, '#f59a78');
  // kamara
  pc.rect(44, 24, 17, 15, '#f3e6cc'); pc.vline(60, 24, 38, '#c9b49a'); pc.rect(42, 21, 21, 4, R.red[2]); pc.hline(42, 62, 21, R.red[4]); pc.hline(42, 62, 24, R.red[0]);
  fillTri(pc, [44, 14], [43.6, 22], [49, 21], R.red[2]); fillTri(pc, [60, 14], [61, 22], [55, 21], R.red[1]);
  pc.circle(49.5, 31, 3.4, '#4470a0'); pc.circle(49.5, 31, 2.3, '#8ccbe8'); pc.px(48, 30, '#d8f2fc'); pc.rect(54, 28, 5, 11, R.wood[2]); pc.vline(54, 28, 38, R.wood[3]);
  // gövde
  for (let y = 34; y < 54; y++) {
    const u = (y - 34) / 20, l = 6 + Math.pow(u, 1.6) * 9 - (y < 38 ? (38 - y) * 0.9 : 0), r = 70 - Math.pow(u, 2) * 7;
    for (let x = Math.floor(l); x < r; x++) {
      if (y < 38 && x > 15 && x < 66) { if (y < 37) continue; }
      const p = Math.floor((y - 37) / 4);
      pc.px(x, y, y <= 38 ? (y === 37 || (y < 37) ? '#fff6e2' : '#d9c3a4') : (y - 37) % 4 === 3 ? '#2c5a70' : p === 1 ? '#f3e6cc' : y > 49 ? '#a83c48' : hash2(x >> 3, p, 63) > 0.7 ? '#5aa0ac' : '#478a98');
    }
  }
  // güvertedeki balık yığını ve can simidi
  pc.ellipse(27, 36, 8, 3.4, '#6f93b4'); for (const [x, y] of [[21, 35], [25, 33], [29, 34], [32, 36], [24, 36]]) { pc.hline(x, x + 3, y, '#c4dcea'); pc.px(x + 4, y - 1, '#4f7698'); }
  pc.circle(64, 42, 4.4, '#e4634a'); pc.circle(64, 42, 2, '#478a98'); pc.rect(63, 38, 2, 2, '#fff6e2'); pc.rect(63, 45, 2, 2, '#fff6e2'); pc.rect(60, 41, 2, 2, '#fff6e2'); pc.rect(67, 41, 2, 2, '#fff6e2');
  // burundaki kedi başı
  pc.ellipse(8, 32, 5.6, 4.8, '#eda63a'); pc.ellipse(7.2, 31.2, 4.6, 3.8, '#ffd25e'); fillTri(pc, [3, 24], [2.6, 31], [7, 28.6], '#ffd25e'); fillTri(pc, [13, 24], [13.4, 31], [9, 28.6], '#eda63a'); pc.px(5, 31, INK); pc.px(10, 31, INK); pc.px(7, 33, '#c9574c'); pc.px(8, 33, '#c9574c');
  softOutline(pc);
  // sudaki izi
  for (let x = 12; x < 68; x++) { if (hash2(x >> 1, 3, 97) > 0.3) pc.px(x, 55 + (x % 7 < 3 ? 0 : 1), '#e4fbff', 220); if (hash2(x >> 2, 4, 97) > 0.55) pc.px(x, 58, '#c9eef5', 160); }
  return pc;
}

/** Kurumaya asılmış ağ, şamandıralar ve takılı kalmış balık */
function netRack(): PixelCanvas {
  const pc = new PixelCanvas(56, 38);
  for (const x of [3, 50]) { beam(pc, x, 3, 3, 34); pc.rect(x - 1, 34, 5, 3, R.wood[1]); }
  beam(pc, 2, 5, 52, 3);
  for (let y = 8; y < 31; y++) for (let x = 7; x < 50; x++) {
    const drop = 22 + Math.sin(x * 0.28) * 3;
    if (y - 8 > drop) continue;
    if ((x + y) % 5 === 0 || (x - y + 100) % 5 === 0) pc.px(x, y, (x + y) % 5 === 0 ? '#5f8f96' : '#42707c');
    else if (y - 8 > drop - 1.4) pc.px(x, y, '#5f8f96');
  }
  for (const [x, y, c] of [[12, 28, '#e4634a'], [22, 24, '#ffd25e'], [33, 29, '#e4634a'], [44, 25, '#ffd25e']] as const) { pc.circle(x + 0.5, y, 2.6, c); pc.px(x - 1, y - 1, '#fff6e2'); pc.hline(x - 2, x + 2, y + 1, '#f4ece0'); }
  pc.ellipse(29, 17, 4.6, 2.2, '#6f93b4'); pc.hline(26, 31, 16, '#c4dcea'); pc.vline(34, 15, 19, '#6f93b4'); pc.px(26, 17, INK);
  softOutline(pc);
  return pc;
}

/** Rengi soluk sandal: kumda ters çevrilmiş, altı kedi yuvası */
function rowboat(): PixelCanvas {
  const pc = new PixelCanvas(58, 26);
  for (let y = 4; y < 24; y++) for (let x = 0; x < 58; x++) {
    const u = (x + 0.5 - 29) / 27, top = 22 - Math.pow(Math.max(0, 1 - u * u), 0.6) * 17;
    if (Math.abs(u) > 1 || y < top) continue;
    const p = Math.floor((y - top) / 4), l = Math.floor(y - top) % 4;
    pc.px(x, y, l === 3 ? '#7c3636' : p === 0 ? '#f59a78' : p === 1 ? '#e06a52' : p === 2 ? '#c8453f' : '#9c2f38');
  }
  pc.hline(3, 54, 23, '#f3e6cc'); pc.rect(20, 5, 18, 2, '#fff6e2');
  pc.ellipse(20, 23, 7, 8, '#2a2238'); for (let x = 14; x < 26; x++) pc.px(x, 23, '#6bb0a9');
  pc.rect(35, 11, 9, 3, '#f3e6cc'); pc.px(36, 12, '#8a4a42'); pc.hline(38, 42, 12, '#8a4a42');
  softOutline(pc);
  return pc;
}

export function renderProps(): Record<string, PixelCanvas> {
  return {
    tree0: tree(0), tree1: tree(1), tree2: tree(2), bush: bush(), orman: forestEdge(),
    fence_h: fenceH(), fence_v: fenceV(), bench: bench(), lamp: lamp(), mailbox: mailbox(), flowerpot: flowerpot(),
    kemer: gardenArch(), kulube: catHut(), camasir: laundry(), el_arabasi: wheelbarrow(), aycicegi: sunflowers(), isik_ipi: lightRope(),
    bin: bin(), box: box(), crate: crate(), barrel: barrel(), rock: rock(),
    sign_fish: sign('fish'), sign_cat: sign('cat'), sign_vet: sign('vet'),
    fountain: fountain(), yumak: yarnBall(), tirmalama: scratchTower(), pond: pond(),
    boat: boat(), ag: netRack(), sandal: rowboat(),
    stall_fish: stall(['#2f4a72', '#4470a0', '#6b9ac4'], 'fish'),
    stall_fruit: stall(['#a83c48', '#d9544f', '#f07a68'], 'fruit'),
    stall_flower: stall(['#8a4678', '#c0689e', '#e498c0'], 'flower'),
    stall_bread: stall(['#a86a24', '#dc9a3a', '#f6c866'], 'bread'),
    stall_dumpling: stall(['#7e2230', '#b8343a', '#dc5a4c'], 'dumpling'),
    stall_matruska: stall(['#2f4a82', '#4a6cb4', '#7a9cd8'], 'matruska'),
    stall_samovar: stall(['#3f6a4a', '#5a9460', '#8abf80'], 'samovar'),
    ...renderHouses(),
  };
}
