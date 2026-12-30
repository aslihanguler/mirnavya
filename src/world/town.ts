import { Rng } from '../art/color';
import type { GroundOptions } from '../art/ground';
import type { Decor } from '../art/groundDecor';
import { T, TILE } from '../art/tiles';
import { MAP_H, MAP_W } from '../config';
import type { Zone } from '../data/cats';

export interface PropPlacement {
  key: string;
  /** Alt-orta noktası (piksel) */
  x: number;
  y: number;
  flip?: boolean;
  /** Verilmezse y; havada asılı dekorlar için */
  depth?: number;
}

export interface Blocker { x: number; y: number; w: number; h: number }
export interface SpawnPoint { x: number; y: number; zone: Zone }
export interface Rect { x: number; y: number; w: number; h: number }

export interface Town {
  tiles: number[][];
  /** Zemin boyamasının ayrıntıları: patikalar, meydan halkaları */
  ground: GroundOptions;
  /** Zemine işlenen süsler */
  decor: Decor[];
  props: PropPlacement[];
  blockers: Blocker[];
  spawns: SpawnPoint[];
  homeSpots: { x: number; y: number }[];
  door: { x: number; y: number };
  /** Veteriner kliniğinin kapısı */
  vetDoor: { x: number; y: number };
  start: { x: number; y: number };
  /** Evin damında kestiren dostun yeri */
  roofSpot: { x: number; y: number; depth: number };
  zones: { zone: Zone; rect: Rect }[];
}

/** Dekor türüne göre çarpışma kutusu: [genişlik, yükseklik, alt kenardan kayma, ortadan yana kayma] */
const BLOCKS: Record<string, [number, number, number, number?]> = {
  house: [70, 46, -2],
  house_home: [94, 44, -2],
  tree: [9, 6, -2],
  birch: [9, 5, -2],
  bush: [22, 7, 0],
  orman: [36, 24, 0],
  fence_h: [16, 4, -1],
  fence_v: [6, 16, 0],
  lamp: [5, 3, 0, -5],
  sign: [5, 3, 0, -10],
  mailbox: [5, 3, 0],
  bin: [14, 6, 0],
  crate: [20, 8, 0],
  barrel: [16, 6, 0],
  rock: [20, 6, 0],
  fountain: [72, 22, -5],
  stall: [50, 12, -2],
  pond: [98, 48, -12],
  kulube: [28, 10, -1],
  el_arabasi: [24, 6, 0],
  tirmalama: [42, 10, -1],
  yumak: [24, 8, 0],
  ag: [50, 5, 0],
  sandal: [50, 8, 0],
  cesme: [42, 10, -2],
  cay_masasi: [36, 8, 0],
  simitci: [38, 9, 0],
  fener_direk: [8, 4, 0],
  maneki: [20, 7, 0],
  bambu: [30, 7, 0],
  kuyu: [32, 12, 0],
  odun: [38, 9, 0],
};
/** Altından geçilen dekorların yalnızca direkleri engeldir: [ortadan kayma, genişlik] */
const LEGS: Record<string, [number, number][]> = {
  kemer: [[-23, 6], [17, 6]],
  camasir: [[-24, 5], [20, 5]],
  kilim_ip: [[-35, 5], [30, 5]],
  paifang: [[-51, 18], [33, 18]],
};

function blockFor(key: string): [number, number, number, number?] | undefined {
  if (BLOCKS[key]) return BLOCKS[key];
  const prefix = key.replace(/[_0-9].*$/, '');
  return BLOCKS[prefix];
}

/** Kapılardan kaldırıma inen taş patikalar ve çeşmenin çevresindeki halkalar */
const GROUND: GroundOptions = {
  paths: [{ x: 128, y: 131, w: 10, sway: 5 }, { x: 284, y: 122, w: 8, sway: 3 }, { x: 372, y: 122, w: 8, sway: -3 }],
  rings: { x: 488, y: 418, r: 66 },
};

const DECOR: Decor[] = [
  // bahçeler
  { kind: 'bed', x: 78, y: 151, rx: 20, ry: 11, plant: 'flowers' },
  { kind: 'bed', x: 188, y: 170, rx: 19, ry: 12, plant: 'veg' },
  { kind: 'bed', x: 236, y: 196, rx: 13, ry: 8, plant: 'flowers' },
  { kind: 'bed', x: 416, y: 214, rx: 16, ry: 8, plant: 'flowers' },
  ...([[106, 176], [97, 183], [88, 189], [150, 178], [160, 176], [170, 184]] as const).map(([x, y]): Decor => ({ kind: 'step', x, y })),
  // park
  { kind: 'bed', x: 664, y: 84, rx: 22, ry: 9, plant: 'flowers' },
  { kind: 'bed', x: 846, y: 156, rx: 18, ry: 8, plant: 'flowers' },
  // Rus mahallesi bostanı
  { kind: 'bed', x: 1498, y: 228, rx: 22, ry: 8, plant: 'veg' },
  { kind: 'bed', x: 1330, y: 226, rx: 17, ry: 8, plant: 'flowers' },
  // kır çiçekleri: gelişigüzel değil, öbek öbek
  ...([[56, 118, 0], [164, 196, 1], [210, 128, 0], [92, 226, 2], [172, 228, 1], [62, 232, 0], [206, 218, 2], [118, 46, 1], [190, 60, 0], [256, 160, 1], [320, 210, 2], [404, 120, 0], [20, 170, 1], [28, 90, 2], [340, 60, 0],
    [544, 180, 0], [580, 40, 1], [604, 160, 2], [650, 150, 0], [700, 90, 1], [790, 80, 0], [830, 200, 2], [866, 100, 0], [660, 210, 1], [900, 140, 2], [930, 190, 0], [720, 226, 0], [800, 226, 1],
    [1290, 60, 0], [1366, 40, 2], [1330, 170, 1], [1460, 130, 0], [1510, 100, 2], [1400, 214, 0], [1300, 228, 1], [1520, 226, 0],
    [680, 440, 0], [740, 500, 2], [860, 460, 1], [930, 440, 0], [690, 340, 1], [860, 350, 2]] as const).map(([x, y, c]): Decor => ({ kind: 'clump', x, y, c })),
  ...([[60, 98], [64, 101], [214, 96], [556, 96], [900, 100], [1346, 70], [1476, 84], [712, 488]] as const).map(([x, y]): Decor => ({ kind: 'shroom', x, y })),
  // sokağın yaşanmışlığı
  ...([[82, 284, 15, 6], [236, 270, 11, 4.5], [356, 288, 14, 5], [648, 272, 13, 5], [820, 290, 15, 5.5], [1010, 268, 12, 4.5], [1250, 288, 14, 5], [1480, 270, 12, 5], [290, 380, 9, 4], [116, 414, 9, 4], [1240, 456, 12, 5]] as const).map(([x, y, rx, ry]): Decor => ({ kind: 'puddle', x, y, rx, ry })),
  ...([[178, 281], [420, 276], [700, 286], [960, 272], [1330, 280], [160, 420]] as const).map(([x, y]): Decor => ({ kind: 'manhole', x, y })),
  { kind: 'paws', x: 150, y: 247, n: 6, dx: 8, dy: 0 }, { kind: 'paws', x: 520, y: 311, n: 7, dx: 8, dy: 0 }, { kind: 'paws', x: 890, y: 247, n: 6, dx: -8, dy: 0 }, { kind: 'paws', x: 1210, y: 311, n: 7, dx: 8, dy: 0 },
  { kind: 'paws', x: 330, y: 524, n: 8, dx: 9, dy: 0 }, { kind: 'paws', x: 800, y: 526, n: 7, dx: 9, dy: 0 },
  { kind: 'litter', x: 0, y: 244, w: 1536, h: 74, n: 150 },
  { kind: 'litter', x: 0, y: 324, w: 650, h: 180, n: 40 },
  // tebeşir: çocuklar buradan geçmiş
  { kind: 'chalkCat', x: 356, y: 416 }, { kind: 'chalkFish', x: 384, y: 422 }, { kind: 'chalkGame', x: 604, y: 398 },
  { kind: 'bone', x: 200, y: 412 }, { kind: 'bone', x: 40, y: 414 }, { kind: 'bone', x: 470, y: 520 },
  // kumsal
  ...([[30, 524], [120, 536], [176, 520], [780, 538], [860, 522], [1010, 534], [1130, 522], [1290, 538], [1420, 524]] as const).map(([x, y], i): Decor => ({ kind: i % 3 === 2 ? 'star' : 'shell', x, y })),
  // mahalle meydanlarının mozaikleri
  { kind: 'nazar', x: 1096, y: 212 },
  { kind: 'catYinYang', x: 1056, y: 436 },
];

const tc = (t: number) => t * TILE + TILE / 2;

export function buildTown(): Town {
  const rng = new Rng(1234);
  const tiles: number[][] = [];
  for (let y = 0; y < MAP_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < MAP_W; x++) {
      const r = rng.next();
      row.push(r < 0.68 ? T.GRASS : r < 0.82 ? T.GRASS2 : r < 0.95 ? T.GRASS3 : T.FLOWERS);
    }
    tiles.push(row);
  }
  const set = (x: number, y: number, t: number) => {
    if (x >= 0 && y >= 0 && x < MAP_W && y < MAP_H) tiles[y][x] = t;
  };
  const fill = (x0: number, y0: number, x1: number, y1: number, t: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t);
  };

  // ——— yollar ———
  fill(0, 15, MAP_W - 1, 15, T.SIDEWALK);
  fill(0, 19, MAP_W - 1, 19, T.SIDEWALK);
  fill(0, 16, MAP_W - 1, 18, T.ROAD);
  fill(0, 17, MAP_W - 1, 17, T.ROAD_H);
  fill(28, 0, 28, 14, T.SIDEWALK);
  fill(32, 0, 32, 14, T.SIDEWALK);
  fill(29, 0, 31, 15, T.ROAD);
  fill(30, 0, 30, 14, T.ROAD_V);
  fill(29, 16, 31, 18, T.ROAD);
  fill(29, 12, 31, 12, T.CROSS_V);
  for (const cx of [8, 25, 36, 50, 70, 88]) fill(cx, 16, cx, 18, T.CROSS_H);

  // ——— park ———
  fill(39, 3, 55, 3, T.DIRT);
  fill(39, 12, 55, 12, T.DIRT);
  fill(39, 3, 39, 12, T.DIRT);
  fill(55, 3, 55, 12, T.DIRT);
  fill(33, 8, 38, 8, T.DIRT);
  fill(47, 13, 47, 14, T.DIRT);

  // ——— ara sokaklar, pazar, doğu sokağı ———
  fill(0, 20, 18, 31, T.COBBLE);
  fill(19, 20, 40, 31, T.PLAZA);
  fill(41, 25, 59, 25, T.DIRT);
  fill(41, 20, 42, 24, T.DIRT);

  // ——— liman ———
  fill(0, 32, MAP_W - 1, 33, T.SAND);
  fill(0, 34, MAP_W - 1, 34, T.WATER_EDGE);
  fill(0, 35, MAP_W - 1, MAP_H - 1, T.WATER);
  fill(14, 33, 46, 34, T.PIER);
  fill(22, 35, 23, 41, T.PIER);
  fill(21, 40, 24, 41, T.PIER);
  fill(37, 35, 38, 41, T.PIER);
  fill(36, 40, 39, 41, T.PIER);

  // ——— yeni mahalleler ———
  // Türk: arnavut kaldırımlı sokak
  fill(61, 2, 77, 14, T.TURK_PAVE);
  // Rus: çimenlik içinde toprak yollar
  fill(80, 9, 91, 9, T.DIRT);
  fill(87, 10, 87, 14, T.DIRT);
  fill(82, 7, 82, 8, T.DIRT);
  fill(88, 7, 88, 8, T.DIRT);
  // Çin: kırmızı tuğla döşeme
  fill(61, 20, 95, 31, T.RED_PAVE);

  // ——— dekorlar ———
  const props: PropPlacement[] = [];
  const add = (key: string, x: number, y: number, o: { flip?: boolean; depth?: number } = {}) => props.push({ key, x, y, ...o });

  // kuzey sınır ağaçları
  for (let x = 18; x < 448; x += 36) add('orman', x, 26);
  for (let x = 546; x < MAP_W * TILE + 18; x += 36) add('orman', x, 26);
  for (const y of [70, 150, 228]) add('tree1', 948, y);

  // evim
  add('house_home', 128, 130);
  add('tree0', 62, 96);
  add('tree2', 207, 88);
  add('isik_ipi', 183, 86, { depth: 131 });
  add('flowerpot', 109, 136);
  add('flowerpot', 147, 136);
  add('bench', 190, 152);
  add('camasir', 198, 128);
  add('aycicegi', 64, 141);
  add('kulube', 74, 193);
  add('el_arabasi', 170, 201);
  add('kemer', 128, 209);
  add('mailbox', 100, 217);
  for (let x = 3; x <= 13; x++) add('fence_h', x * TILE + 8, 44);
  for (let x = 3; x <= 13; x++) if (x !== 7 && x !== 8) add('fence_h', x * TILE + 8, 206);
  for (let y = 3; y <= 12; y++) {
    add('fence_v', 3 * TILE + 3, y * TILE + 14);
    add('fence_v', 14 * TILE - 3, y * TILE + 14);
  }

  // komşular
  add('house_blue', 284, 122);
  add('house_vet', 372, 122);
  add('sign_vet', 410, 162);
  add('bush', 328, 168);
  add('bush', 436, 196);
  add('tree1', 436, 122);
  add('mailbox', 262, 216);
  add('flowerpot', 256, 126);
  add('flowerpot', 312, 126);
  add('flowerpot', 344, 126);
  add('flowerpot', 400, 126);

  // park
  add('pond', 744, 164);
  add('bench', 714, 190);
  add('bench', 778, 190);
  add('tirmalama', 838, 128);
  add('yumak', 672, 136);
  add('tree0', 560, 70);
  add('tree1', 596, 140);
  add('tree2', 562, 230);
  add('tree0', 916, 100);
  add('tree2', 920, 232);
  add('tree1', 676, 238);
  add('bush', 602, 190);
  add('bush', 862, 184);
  add('rock', 716, 232);
  add('rock', 780, 78);
  add('lamp', 632, 186);
  add('lamp', 888, 186);
  add('sign_cat', 548, 140);

  // ana cadde lambaları
  for (const x of [40, 200, 380, 600, 760, 920, 1040, 1200, 1360, 1504]) add('lamp', x, 250);
  for (const x of [120, 280, 700, 860, 1150, 1290, 1440]) add('lamp', x, 316);

  // Türk Mahallesi
  add('house_ott_pink', 1012, 118);
  add('house_ott_yellow', 1100, 118);
  add('house_ott_blue', 1192, 118);
  add('flowerpot', 1056, 122);
  add('flowerpot', 1146, 122);
  add('kilim_ip', 1016, 172);
  add('simitci', 1006, 230);
  add('cesme', 1096, 184);
  add('cay_masasi', 1166, 176);
  add('cay_masasi', 1212, 198);
  add('cay_masasi', 1160, 226);

  // Rus Mahallesi
  add('house_izba_blue', 1312, 114);
  add('house_izba_green', 1412, 114);
  add('house_izba_blue', 1498, 206);
  add('birch', 1362, 62);
  add('birch', 1470, 82);
  add('birch', 1526, 66);
  add('birch', 1288, 232);
  add('odun', 1366, 134);
  add('kuyu', 1352, 202);
  add('stall_matruska', 1444, 182);
  add('stall_samovar', 1440, 240);
  add('bench', 1296, 180);

  // Çin Mahallesi
  add('paifang', 1056, 372);
  add('maneki', 1118, 384);
  add('house_pagoda_green', 1172, 408);
  add('house_pagoda_blue', 1268, 408);
  add('house_pagoda_green', 1364, 408);
  add('house_pagoda_blue', 1460, 408);
  add('house_pagoda_blue', 1126, 510);
  add('house_pagoda_green', 1300, 510);
  add('house_pagoda_green', 1484, 510);
  for (const x of [1220, 1316, 1412]) add('fener_direk', x, 414);
  add('fener_direk', 1024, 484);
  add('fener_direk', 1212, 480);
  add('bambu', 994, 440);
  add('bambu', 1522, 372);
  add('bambu', 1198, 510);
  add('stall_dumpling', 1396, 504);

  // ara sokaklar
  add('house_brown', 48, 400);
  add('house_purple', 138, 400);
  add('house_teal', 228, 400);
  add('house_green', 48, 506);
  add('house_blue', 138, 506);
  add('house_brown', 228, 506);
  add('bin', 94, 410);
  add('bin', 186, 408);
  add('box', 14, 424);
  add('box', 288, 344);
  add('crate', 286, 420);
  add('barrel', 282, 500);
  add('box', 94, 508);
  add('crate', 184, 508);

  // pazar meydanı
  add('fountain', 488, 440);
  add('stall_fruit', 356, 376);
  add('stall_flower', 418, 376);
  add('stall_bread', 558, 376);
  add('stall_fish', 620, 376);
  add('stall_fish', 384, 496);
  add('stall_fruit', 590, 496);
  add('bench', 436, 478);
  add('bench', 540, 478);
  add('lamp', 330, 336);
  add('lamp', 646, 336);
  add('flowerpot', 456, 372);
  add('flowerpot', 520, 372);
  add('box', 634, 506);

  // doğu sokağı
  add('house_shop', 728, 400);
  add('house_purple', 820, 400);
  add('house_blue', 910, 400);
  add('house_green', 800, 508);
  add('tree0', 696, 488);
  add('tree2', 894, 484);
  add('tree1', 942, 510);
  add('bush', 858, 510);
  add('flowerpot', 774, 404);

  // liman
  add('boat', 312, 630);
  add('boat', 664, 650, { flip: true });
  add('ag', 94, 542);
  add('sandal', 812, 540);
  add('crate', 250, 546);
  add('crate', 274, 549);
  add('barrel', 520, 548);
  add('crate', 704, 544);
  add('barrel', 726, 548);
  add('sign_fish', 440, 530);
  add('lamp', 232, 532);
  add('lamp', 744, 532);
  add('rock', 50, 534);
  add('rock', 900, 532);
  add('ag', 1050, 536);
  add('rock', 1180, 534);
  add('sandal', 1340, 540);

  // çarpışma kutuları
  const blockers: Blocker[] = [];
  for (const p of props) {
    for (const [dx, w] of LEGS[p.key] ?? []) blockers.push({ x: p.x + dx, y: p.y - 6, w, h: 6 });
    const b = blockFor(p.key);
    if (!b) continue;
    const [w, h, dy, dx = 0] = b;
    blockers.push({ x: p.x + (p.flip ? -dx : dx) - w / 2, y: p.y + dy - h, w, h });
  }

  // karo ortası (P) ya da piksel (Q) olarak; dekor eklenince `npm run check-town` ile denetle
  const P = (x: number, y: number, zone: Zone): SpawnPoint => ({ x: tc(x), y: tc(y), zone });
  const Q = (x: number, y: number, zone: Zone): SpawnPoint => ({ x, y, zone });
  const spawns: SpawnPoint[] = [
    P(15, 11, 'yard'), P(20, 11, 'yard'), P(25, 10, 'yard'), Q(424, 136, 'yard'), P(14, 5, 'yard'),
    P(35, 5, 'park'), Q(612, 208, 'park'), P(41, 9, 'park'), P(44, 3, 'park'), Q(872, 124, 'park'),
    Q(836, 194, 'park'), P(57, 8, 'park'), P(47, 13, 'park'), Q(534, 216, 'park'),
    P(4, 15, 'street'), P(14, 19, 'street'), P(24, 15, 'street'), P(36, 19, 'street'), P(46, 15, 'street'),
    P(51, 19, 'street'), Q(668, 424, 'street'), P(48, 26, 'street'), P(53, 26, 'street'), P(58, 27, 'street'),
    P(45, 30, 'street'), P(55, 30, 'street'),
    P(23, 26, 'market'), P(27, 28, 'market'), P(34, 27, 'market'), P(38, 26, 'market'), P(30, 30, 'market'),
    Q(488, 340, 'market'), Q(560, 330, 'market'), P(21, 30, 'market'),
    P(6, 26, 'alley'), P(11, 27, 'alley'), P(2, 26, 'alley'), P(17, 23, 'alley'), Q(280, 468, 'alley'),
    Q(182, 326, 'alley'), P(5, 20, 'alley'), Q(204, 512, 'alley'), Q(66, 512, 'alley'),
    Q(300, 540, 'harbor'), P(26, 33, 'harbor'), P(33, 34, 'harbor'), Q(680, 552, 'harbor'), P(22, 40, 'harbor'),
    P(38, 39, 'harbor'), P(8, 32, 'harbor'), P(52, 32, 'harbor'), P(23, 37, 'harbor'),
    P(66, 15, 'street'), P(82, 19, 'street'), P(92, 15, 'street'), P(70, 33, 'harbor'), P(86, 32, 'harbor'),
    P(62, 8, 'turk'), P(66, 9, 'turk'), P(71, 8, 'turk'), P(76, 9, 'turk'), Q(1048, 206, 'turk'),
    P(69, 12, 'turk'), Q(1212, 226, 'turk'), Q(1060, 140, 'turk'), P(71, 5, 'turk'),
    P(82, 8, 'rus'), P(86, 10, 'rus'), P(91, 8, 'rus'), Q(1474, 218, 'rus'), P(93, 13, 'rus'),
    Q(1322, 206, 'rus'), P(85, 4, 'rus'), P(94, 5, 'rus'),
    Q(1002, 384, 'cin'), P(66, 28, 'cin'), P(72, 28, 'cin'), P(78, 28, 'cin'), P(84, 28, 'cin'),
    P(90, 28, 'cin'), P(94, 24, 'cin'), P(62, 30, 'cin'), P(70, 24, 'cin'),
  ];

  const homeSpots = [
    { x: 106, y: 158 }, { x: 158, y: 160 }, { x: 122, y: 197 }, { x: 206, y: 192 },
    { x: 72, y: 102 }, { x: 212, y: 162 }, { x: 180, y: 78 }, { x: 98, y: 168 },
  ];

  const zones: Town['zones'] = [
    { zone: 'turk', rect: { x: 60 * TILE, y: 0, w: 19 * TILE, h: 15 * TILE } },
    { zone: 'rus', rect: { x: 79 * TILE, y: 0, w: 17 * TILE, h: 15 * TILE } },
    { zone: 'cin', rect: { x: 60 * TILE, y: 20 * TILE, w: 36 * TILE, h: 12 * TILE } },
    { zone: 'yard', rect: { x: 0, y: 0, w: 28 * TILE, h: 15 * TILE } },
    { zone: 'park', rect: { x: 33 * TILE, y: 0, w: 27 * TILE, h: 15 * TILE } },
    { zone: 'alley', rect: { x: 0, y: 20 * TILE, w: 19 * TILE, h: 12 * TILE } },
    { zone: 'market', rect: { x: 19 * TILE, y: 20 * TILE, w: 22 * TILE, h: 12 * TILE } },
    { zone: 'harbor', rect: { x: 0, y: 32 * TILE, w: MAP_W * TILE, h: 12 * TILE } },
    { zone: 'street', rect: { x: 0, y: 0, w: MAP_W * TILE, h: MAP_H * TILE } },
  ];

  return {
    tiles,
    ground: GROUND,
    decor: DECOR,
    props,
    blockers,
    spawns,
    homeSpots,
    door: { x: 128, y: 132 },
    vetDoor: { x: 372, y: 124 },
    roofSpot: { x: 142, y: 84, depth: 131 },
    start: { x: 128, y: 146 },
    zones,
  };
}
