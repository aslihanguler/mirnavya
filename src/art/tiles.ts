import { Rng } from './color';
import { PixelCanvas } from './pixel';

export const TILE = 16;

export const T = {
  GRASS: 0,
  GRASS2: 1,
  FLOWERS: 2,
  DIRT: 3,
  PLAZA: 4,
  SIDEWALK: 5,
  ROAD: 6,
  ROAD_H: 7,
  ROAD_V: 8,
  CROSS_H: 9,
  CROSS_V: 10,
  WATER: 11,
  WATER_EDGE: 12,
  SAND: 13,
  PIER: 14,
  COBBLE: 15,
  FLOWERBED: 16,
  GRASS3: 17,
  RED_PAVE: 18,
} as const;

export const TILE_COUNT = 19;
export const COLLIDE_TILES = [T.WATER, T.WATER_EDGE];

function speckle(pc: PixelCanvas, ox: number, rng: Rng, n: number, colors: string[]): void {
  for (let i = 0; i < n; i++) pc.px(ox + rng.int(0, 15), rng.int(0, 15), rng.pick(colors));
}

function grass(pc: PixelCanvas, ox: number, seed: number): void {
  const rng = new Rng(seed);
  pc.rect(ox, 0, TILE, TILE, '#8cc66c');
  speckle(pc, ox, rng, 12, ['#7db75e']);
  speckle(pc, ox, rng, 5, ['#9ed37e']);
}

function road(pc: PixelCanvas, ox: number, seed: number): void {
  const rng = new Rng(seed);
  pc.rect(ox, 0, TILE, TILE, '#6e6b76');
  speckle(pc, ox, rng, 14, ['#64616c', '#787580']);
}

export function drawWaterTile(pc: PixelCanvas, ox: number, phase: number, edge: boolean): void {
  pc.rect(ox, 0, TILE, TILE, '#68b0d6');
  for (let y = 10; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 3 === 0) pc.px(ox + x, y, '#5fa6cd');
  const waves = [
    [2, 4], [10, 7], [5, 12], [13, 13],
  ];
  for (const [wx, wy] of waves) {
    const x = (wx + phase) % 16;
    for (let i = 0; i < 3; i++) pc.px(ox + ((x + i) % 16), wy, '#9fd8f0');
    pc.px(ox + ((x + 1) % 16), wy - 1, '#c4ecf8');
  }
  if (edge) {
    pc.rect(ox, 0, TILE, 2, '#4f93ba');
    for (let x = 0; x < 16; x++) {
      const up = (x + phase) % 4 < 2;
      pc.px(ox + x, up ? 2 : 3, '#e6f6fb');
      pc.px(ox + x, up ? 3 : 4, '#b6e2f2');
    }
  }
}

export function renderTileset(): PixelCanvas {
  const pc = new PixelCanvas(TILE * TILE_COUNT, TILE);
  const o = (t: number) => t * TILE;

  grass(pc, o(T.GRASS), 11);
  grass(pc, o(T.GRASS2), 23);
  {
    const rng = new Rng(5);
    for (let i = 0; i < 3; i++) {
      const x = o(T.GRASS2) + rng.int(1, 12), y = rng.int(2, 13);
      pc.px(x, y, '#6aa64c');
      pc.px(x + 2, y, '#6aa64c');
      pc.px(x + 1, y + 1, '#6aa64c');
    }
  }
  grass(pc, o(T.GRASS3), 37);
  grass(pc, o(T.FLOWERS), 41);
  {
    const rng = new Rng(9);
    const petals = ['#ffffff', '#f6a6c4', '#f8e27a'];
    for (let i = 0; i < 3; i++) {
      const x = o(T.FLOWERS) + rng.int(2, 13), y = rng.int(2, 13);
      const p = petals[i % 3];
      pc.px(x - 1, y, p); pc.px(x + 1, y, p); pc.px(x, y - 1, p); pc.px(x, y + 1, p);
      pc.px(x, y, '#f0b030');
    }
  }

  // toprak yol
  {
    const rng = new Rng(77);
    pc.rect(o(T.DIRT), 0, TILE, TILE, '#dcbc8c');
    speckle(pc, o(T.DIRT), rng, 14, ['#caa777']);
    speckle(pc, o(T.DIRT), rng, 4, ['#ebd2a8']);
  }

  // meydan taşı (şaşırtmalı)
  {
    const ox = o(T.PLAZA);
    pc.rect(ox, 0, TILE, TILE, '#d6cebf');
    for (let y = 0; y < 16; y++) {
      const shift = y < 8 ? 0 : 4;
      pc.px(ox + shift, y, '#bcb2a2');
      pc.px(ox + shift + 8, y, '#bcb2a2');
    }
    pc.hline(ox, ox + 15, 0, '#bcb2a2');
    pc.hline(ox, ox + 15, 8, '#bcb2a2');
    for (const [sx, sy] of [[1, 1], [9, 1], [5, 9], [13, 9]]) {
      pc.px(ox + sx, sy, '#e6dfd2');
      pc.px(ox + sx + 1, sy, '#e6dfd2');
    }
  }

  // kaldırım
  {
    const ox = o(T.SIDEWALK);
    pc.rect(ox, 0, TILE, TILE, '#dad4c8');
    pc.hline(ox, ox + 15, 0, '#c0b9ab');
    pc.vline(ox, 0, 15, '#c0b9ab');
    pc.px(ox + 9, 6, '#c8c1b4');
    pc.px(ox + 10, 7, '#c8c1b4');
  }

  road(pc, o(T.ROAD), 3);
  road(pc, o(T.ROAD_H), 4);
  pc.rect(o(T.ROAD_H) + 3, 7, 10, 2, '#efe6c4');
  road(pc, o(T.ROAD_V), 6);
  pc.rect(o(T.ROAD_V) + 7, 3, 2, 10, '#efe6c4');
  road(pc, o(T.CROSS_H), 8);
  for (let y = 1; y < 16; y += 5) pc.rect(o(T.CROSS_H) + 1, y, 14, 3, '#ece6d6');
  road(pc, o(T.CROSS_V), 9);
  for (let x = 1; x < 16; x += 5) pc.rect(o(T.CROSS_V) + x, 1, 3, 14, '#ece6d6');

  drawWaterTile(pc, o(T.WATER), 0, false);
  drawWaterTile(pc, o(T.WATER_EDGE), 0, true);

  // kum
  {
    const rng = new Rng(55);
    pc.rect(o(T.SAND), 0, TILE, TILE, '#efd9a6');
    speckle(pc, o(T.SAND), rng, 12, ['#e0c58e']);
    speckle(pc, o(T.SAND), rng, 5, ['#f8e8c4']);
  }

  // iskele tahtaları
  {
    const ox = o(T.PIER);
    pc.rect(ox, 0, TILE, TILE, '#b98552');
    for (const y of [3, 7, 11, 15]) pc.hline(ox, ox + 15, y, '#8a5a34');
    for (const [x, y] of [[5, 0], [12, 4], [3, 8], [10, 12]]) {
      pc.vline(ox + x, y, y + 2, '#8a5a34');
      pc.px(ox + x + 1, y + 1, '#d09a64');
    }
    for (let y = 0; y < 16; y += 4) pc.hline(ox, ox + 15, y, '#c8925e');
  }

  // arnavut kaldırımı
  {
    const ox = o(T.COBBLE);
    pc.rect(ox, 0, TILE, TILE, '#857a6e');
    const stones = [[0, 0], [5, 0], [10, 0], [2, 5], [7, 5], [12, 5], [0, 10], [5, 10], [10, 10]];
    for (const [sx, sy] of stones) {
      pc.rect(ox + sx + 1, sy + 1, 3, 3, '#b0a496');
      pc.px(ox + sx + 1, sy + 1, '#c6baac');
      pc.px(ox + sx + 3, sy + 3, '#9a8e82');
    }
    // kenara taşan taşları sar
    pc.rect(ox + 15, 6, 1, 3, '#b0a496');
  }

  // çiçek tarhı
  {
    const ox = o(T.FLOWERBED);
    const rng = new Rng(19);
    pc.rect(ox, 0, TILE, TILE, '#8a5a3a');
    speckle(pc, ox, rng, 12, ['#6e4630', '#9a6a48']);
    const cols = ['#f05a6a', '#f8d050', '#f0f0f0', '#b47ae0'];
    for (let i = 0; i < 4; i++) {
      const x = ox + 2 + (i % 2) * 8 + rng.int(0, 2), y = 2 + Math.floor(i / 2) * 8 + rng.int(0, 2);
      pc.px(x + 1, y + 3, '#4f8a3e');
      pc.px(x + 1, y + 4, '#4f8a3e');
      pc.px(x, y + 4, '#5fa04c');
      pc.px(x + 2, y + 3, '#5fa04c');
      const c = cols[i];
      pc.px(x + 1, y, c); pc.px(x, y + 1, c); pc.px(x + 2, y + 1, c); pc.px(x + 1, y + 2, c);
      pc.px(x + 1, y + 1, '#fff4a0');
    }
  }

  // Çin mahallesi: kırmızımsı tuğla döşeme
  {
    const ox = o(T.RED_PAVE);
    pc.rect(ox, 0, TILE, TILE, '#b8705a');
    for (let y = 0; y < 16; y += 4) {
      pc.hline(ox, ox + 15, y, '#94523e');
      const shift = (y / 4) % 2 === 0 ? 0 : 4;
      for (let x = shift; x < 16; x += 8) pc.vline(ox + x, y, y + 3, '#94523e');
    }
    for (const [x, y] of [[2, 1], [10, 5], [6, 9], [13, 13]]) pc.px(ox + x, y, '#cc8a72');
  }
  return pc;
}
