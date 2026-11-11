import { Rng } from '../art/color';
import { T, TILE } from '../art/tiles';
import { MAP_H, MAP_W } from '../config';
import type { Zone } from '../data/cats';

export interface PropPlacement {
  key: string;
  /** Alt-orta noktası (piksel) */
  x: number;
  y: number;
  flip?: boolean;
}

export interface Blocker { x: number; y: number; w: number; h: number }
export interface SpawnPoint { x: number; y: number; zone: Zone }
export interface Rect { x: number; y: number; w: number; h: number }

export interface Town {
  tiles: number[][];
  props: PropPlacement[];
  blockers: Blocker[];
  spawns: SpawnPoint[];
  homeSpots: { x: number; y: number }[];
  door: { x: number; y: number };
  /** Veteriner kliniğinin kapısı */
  vetDoor: { x: number; y: number };
  start: { x: number; y: number };
  zones: { zone: Zone; rect: Rect }[];
}

/** Prop türüne göre çarpışma kutusu: [genişlik, yükseklik, alt kenardan kayma] */
const BLOCKS: Record<string, [number, number, number]> = {
  house: [60, 40, -2],
  tree: [8, 5, -2],
  bush: [14, 6, 0],
  fence_h: [16, 4, -1],
  fence_v: [6, 16, 0],
  lamp: [4, 3, 0],
  bin: [11, 5, 0],
  crate: [14, 6, 0],
  barrel: [11, 5, 0],
  fountain: [46, 20, -6],
  stall: [40, 10, -2],
  pond: [96, 46, -12],
  rock: [12, 4, 0],
  mailbox: [4, 3, 0],
  sign: [4, 3, 0],
  cesme: [30, 10, -2],
  cay_masasi: [20, 5, 0],
  simitci: [26, 7, 0],
  fener_direk: [4, 3, 0],
  bambu: [12, 4, 0],
  birch: [6, 4, -2],
  kuyu: [20, 8, -1],
};

function blockFor(key: string): [number, number, number] | undefined {
  if (BLOCKS[key]) return BLOCKS[key];
  const prefix = key.replace(/[_0-9].*$/, '');
  return BLOCKS[prefix];
}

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

  // ——— ev ve bahçe ———
  fill(7, 8, 8, 14, T.DIRT);
  fill(4, 9, 5, 10, T.FLOWERBED);
  fill(11, 9, 12, 10, T.FLOWERBED);
  // komşu bahçeleri
  fill(17, 8, 18, 14, T.DIRT);
  fill(22, 8, 23, 14, T.DIRT);
  fill(15, 12, 15, 13, T.FLOWERBED);
  fill(25, 12, 26, 13, T.FLOWERBED);

  // ——— park ———
  fill(39, 3, 55, 3, T.DIRT);
  fill(39, 12, 55, 12, T.DIRT);
  fill(39, 3, 39, 12, T.DIRT);
  fill(55, 3, 55, 12, T.DIRT);
  fill(33, 8, 38, 8, T.DIRT);
  fill(47, 13, 47, 14, T.DIRT);
  fill(41, 5, 42, 5, T.FLOWERBED);
  fill(52, 9, 53, 9, T.FLOWERBED);

  // ——— ara sokaklar, pazar, doğu sokağı ———
  fill(0, 20, 18, 31, T.COBBLE);
  fill(19, 20, 40, 31, T.PLAZA);
  fill(41, 25, 59, 25, T.DIRT);
  fill(42, 21, 43, 24, T.DIRT);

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
  fill(61, 2, 77, 14, T.COBBLE);
  // Rus: çimenlik içinde toprak yollar
  fill(80, 9, 95, 9, T.DIRT);
  fill(87, 10, 87, 14, T.DIRT);
  fill(82, 7, 82, 8, T.DIRT);
  fill(89, 7, 89, 8, T.DIRT);
  fill(92, 11, 93, 12, T.FLOWERBED);
  // Çin: kırmızı tuğla döşeme
  fill(61, 20, 95, 31, T.RED_PAVE);

  // ——— dekorlar ———
  const props: PropPlacement[] = [];
  const add = (key: string, x: number, y: number, flip = false) => props.push({ key, x, y, flip });

  // kuzey sınır ağaçları
  for (let x = 14; x < 440; x += 34) add('tree' + (Math.floor(x / 34) % 3), x, 22);
  for (let x = 548; x < MAP_W * TILE - 10; x += 34) add('tree' + (Math.floor(x / 34) % 3), x, 22);
  for (const y of [70, 150, 228]) add('tree1', 948, y);

  // evim
  add('house_home', 128, 130);
  add('tree0', 72, 92);
  add('tree2', 206, 84);
  add('flowerpot', 106, 134);
  add('flowerpot', 150, 134);
  add('bench', 186, 150);
  add('mailbox', 100, 214);
  for (let x = 3; x <= 13; x++) add('fence_h', x * TILE + 8, 44);
  for (let x = 3; x <= 13; x++) if (x !== 7 && x !== 8) add('fence_h', x * TILE + 8, 206);
  for (let y = 3; y <= 12; y++) {
    add('fence_v', 3 * TILE + 3, y * TILE + 14);
    add('fence_v', 14 * TILE - 3, y * TILE + 14);
  }

  // komşular
  add('house_blue', 288, 122);
  add('house_vet', 368, 122);
  add('sign_vet', 396, 160);
  add('bush', 252, 200);
  add('bush', 330, 140);
  add('bush', 412, 206);
  add('tree1', 432, 112);
  add('mailbox', 266, 214);
  add('flowerpot', 352, 128);

  // park
  add('pond', 744, 162);
  add('bench', 714, 186);
  add('bench', 778, 186);
  add('tree0', 560, 62);
  add('tree1', 596, 134);
  add('tree2', 566, 222);
  add('tree0', 912, 92);
  add('tree2', 916, 228);
  add('tree1', 660, 120);
  add('bush', 600, 192);
  add('bush', 832, 70);
  add('bush', 862, 160);
  add('rock', 680, 220);
  add('rock', 820, 40);
  add('lamp', 632, 186);
  add('lamp', 888, 186);
  add('sign_cat', 548, 140);

  // ana cadde lambaları
  for (const x of [40, 200, 380, 600, 760, 920, 1040, 1200, 1360, 1504]) add('lamp', x, 250);
  for (const x of [120, 280, 700, 860, 1150, 1290, 1440]) add('lamp', x, 316);

  // Türk Mahallesi
  add('house_ott_pink', 1008, 110);
  add('house_ott_yellow', 1096, 110);
  add('house_ott_blue', 1192, 110);
  add('cesme', 1050, 200);
  add('cay_masasi', 1150, 196);
  add('cay_masasi', 1198, 216);
  add('simitci', 1000, 210);
  add('kilim_ip', 1110, 168);
  add('flowerpot', 990, 116);
  add('flowerpot', 1120, 116);

  // Rus Mahallesi
  add('house_izba_blue', 1312, 104);
  add('house_izba_green', 1416, 104);
  add('house_izba_blue', 1500, 196);
  add('birch', 1360, 60);
  add('birch', 1462, 76);
  add('birch', 1294, 206);
  add('birch', 1530, 52);
  add('birch', 1340, 236);
  add('kuyu', 1360, 190);
  add('stall_matruska', 1440, 196);
  add('stall_samovar', 1404, 236);
  add('bench', 1290, 150);

  // Çin Mahallesi
  add('paifang', 1056, 372);
  add('house_pagoda_green', 1168, 400);
  add('house_pagoda_blue', 1264, 400);
  add('house_pagoda_green', 1360, 400);
  add('house_pagoda_blue', 1456, 400);
  add('house_pagoda_blue', 1104, 504);
  add('house_pagoda_green', 1296, 504);
  add('house_pagoda_green', 1488, 504);
  for (const x of [1216, 1312, 1408]) add('fener_direk', x, 410);
  add('fener_direk', 1040, 470);
  add('fener_direk', 1200, 470);
  add('fener_direk', 1400, 470);
  add('bambu', 984, 470);
  add('bambu', 1520, 360);
  add('bambu', 1184, 510);
  add('stall_dumpling', 1392, 504);

  // ara sokaklar
  add('house_brown', 48, 392);
  add('house_purple', 136, 392);
  add('house_teal', 224, 392);
  add('house_green', 48, 488);
  add('house_blue', 136, 488);
  add('house_brown', 224, 488);
  add('bin', 92, 410);
  add('bin', 186, 412);
  add('box', 30, 440);
  add('box', 268, 352);
  add('crate', 274, 430);
  add('barrel', 180, 448, true);
  add('box', 96, 470);
  add('crate', 270, 500);

  // pazar meydanı
  add('fountain', 488, 428);
  add('stall_fruit', 360, 372);
  add('stall_flower', 416, 372);
  add('stall_bread', 560, 372);
  add('stall_fish', 616, 372);
  add('stall_fish', 392, 484);
  add('stall_fruit', 584, 484);
  add('bench', 440, 470);
  add('bench', 536, 470);
  add('lamp', 330, 336);
  add('lamp', 646, 336);
  add('flowerpot', 455, 380);
  add('flowerpot', 521, 380);
  add('box', 640, 500);

  // doğu sokağı
  add('house_shop', 720, 392);
  add('house_purple', 808, 392);
  add('house_blue', 904, 392);
  add('house_green', 800, 494);
  add('tree0', 700, 482);
  add('tree2', 900, 470);
  add('tree1', 944, 506);
  add('bush', 860, 504);
  add('flowerpot', 748, 398);

  // liman
  add('boat', 312, 622);
  add('boat', 664, 642, true);
  add('crate', 250, 546);
  add('crate', 266, 548);
  add('barrel', 520, 548);
  add('crate', 708, 544);
  add('barrel', 724, 548);
  add('sign_fish', 430, 530);
  add('lamp', 232, 532);
  add('lamp', 744, 532);
  add('rock', 60, 534);
  add('rock', 900, 530);

  // çarpışma kutuları
  const blockers: Blocker[] = [];
  for (const p of props) {
    // mahalle kapısında yalnızca iki direk engeldir, altından geçilir
    if (p.key === 'paifang') {
      for (const px of [6, 90]) blockers.push({ x: p.x - 52 + px, y: p.y - 6, w: 8, h: 6 });
      continue;
    }
    const b = blockFor(p.key);
    if (!b) continue;
    const [w, h, dy] = b;
    blockers.push({ x: p.x - w / 2, y: p.y + dy - h, w, h });
  }

  const P = (x: number, y: number, zone: Zone): SpawnPoint => ({ x: tc(x), y: tc(y), zone });
  const spawns: SpawnPoint[] = [
    P(15, 11, 'yard'), P(20, 11, 'yard'), P(25, 10, 'yard'), P(26, 5, 'yard'), P(14, 5, 'yard'),
    P(35, 5, 'park'), P(37, 11, 'park'), P(41, 9, 'park'), P(44, 3, 'park'), P(53, 6, 'park'),
    P(53, 11, 'park'), P(57, 8, 'park'), P(47, 13, 'park'), P(34, 13, 'park'),
    P(4, 15, 'street'), P(14, 19, 'street'), P(24, 15, 'street'), P(36, 19, 'street'), P(46, 15, 'street'),
    P(51, 19, 'street'), P(43, 27, 'street'), P(48, 26, 'street'), P(53, 26, 'street'), P(58, 27, 'street'),
    P(45, 30, 'street'), P(55, 30, 'street'),
    P(23, 26, 'market'), P(27, 28, 'market'), P(34, 27, 'market'), P(38, 26, 'market'), P(30, 30, 'market'),
    P(28, 22, 'market'), P(31, 21, 'market'), P(21, 30, 'market'),
    P(6, 26, 'alley'), P(11, 27, 'alley'), P(2, 26, 'alley'), P(17, 23, 'alley'), P(17, 29, 'alley'),
    P(13, 20, 'alley'), P(5, 20, 'alley'), P(11, 31, 'alley'), P(3, 31, 'alley'),
    P(16, 33, 'harbor'), P(26, 33, 'harbor'), P(33, 34, 'harbor'), P(44, 33, 'harbor'), P(22, 40, 'harbor'),
    P(38, 39, 'harbor'), P(8, 32, 'harbor'), P(52, 32, 'harbor'), P(23, 37, 'harbor'),
    P(66, 15, 'street'), P(82, 19, 'street'), P(92, 15, 'street'), P(70, 33, 'harbor'), P(86, 32, 'harbor'),
    P(62, 8, 'turk'), P(66, 9, 'turk'), P(71, 8, 'turk'), P(76, 9, 'turk'), P(64, 13, 'turk'),
    P(69, 12, 'turk'), P(74, 12, 'turk'), P(65, 5, 'turk'), P(71, 5, 'turk'),
    P(82, 8, 'rus'), P(86, 10, 'rus'), P(91, 8, 'rus'), P(89, 13, 'rus'), P(93, 13, 'rus'),
    P(84, 12, 'rus'), P(85, 4, 'rus'), P(94, 5, 'rus'),
    P(62, 24, 'cin'), P(66, 28, 'cin'), P(72, 28, 'cin'), P(78, 28, 'cin'), P(84, 28, 'cin'),
    P(90, 28, 'cin'), P(94, 24, 'cin'), P(62, 30, 'cin'), P(70, 24, 'cin'),
  ];

  const homeSpots = [
    { x: tc(5), y: tc(6) }, { x: tc(11), y: tc(6) }, { x: tc(5), y: tc(11) },
    { x: tc(11), y: tc(11) }, { x: tc(10), y: tc(4) }, { x: tc(4), y: tc(4) },
    { x: tc(6), y: tc(3) }, { x: tc(12), y: tc(3) },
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
    props,
    blockers,
    spawns,
    homeSpots,
    door: { x: 128, y: 132 },
    vetDoor: { x: 368, y: 124 },
    start: { x: 128, y: 146 },
    zones,
  };
}
