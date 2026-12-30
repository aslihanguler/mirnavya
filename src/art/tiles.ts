import { hash2 } from './color';
import { PixelCanvas } from './pixel';

export const TILE = 16;

/** Haritadaki zemin türleri. Zemini ground.ts boyar; karo olarak yalnızca su çizilir. */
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
  GRASS3: 17,
  RED_PAVE: 18,
  TURK_PAVE: 19,
} as const;

export const isWater = (t: number): boolean => t === T.WATER || t === T.WATER_EDGE;

/** Su deseni bu kadar karoda bir tekrar eder */
export const WATER_COLS = 4;
/** Desenin üst satırı kıyı köpüğü, kalanı açık su */
export const WATER_ROWS = 5;
export const WATER_TILES = WATER_COLS * WATER_ROWS;
const W = WATER_COLS * TILE, H = WATER_ROWS * TILE;

/** Haritadaki su karosunun desendeki sırası; su değilse -1 */
export function waterIndex(t: number, x: number, y: number): number {
  if (t === T.WATER_EDGE) return x % WATER_COLS;
  return t === T.WATER ? (1 + (y % (WATER_ROWS - 1))) * WATER_COLS + (x % WATER_COLS) : -1;
}

/** Hareketli su: kayan dalga çizgileri, parıltılar ve kıyıda köpük */
export function drawWater(pc: PixelCanvas, phase: number): void {
  pc.rect(0, 0, W, H, '#5aa7cc');
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  // açık su: her dalga kendi hızıyla kayar
  for (let i = 0; i < 26; i++) {
    const row = TILE + Math.floor(hash2(i, 1, 7) * (H - TILE)), len = 4 + Math.floor(hash2(i, 2, 7) * 7);
    const x0 = Math.floor(hash2(i, 3, 7) * W) + phase * (i % 2 ? 1 : -1) * (i % 3 === 0 ? 2 : 1);
    for (let k = 0; k < len; k++) {
      const x = wrap(x0 + k, W), bow = k > 1 && k < len - 2 ? 0 : 1;
      pc.px(x, TILE + wrap(row - TILE + bow, H - TILE), i % 4 === 0 ? '#9ddcee' : '#77c0dd');
      pc.px(x, TILE + wrap(row - TILE + bow + 1, H - TILE), '#4b95bd');
    }
    if (i % 9 === phase % 9) pc.px(wrap(x0 + (len >> 1), W), TILE + wrap(row - TILE - 1, H - TILE), '#eafaff');
  }
  // kıyı: açık turkuaz sığlık, gelgitle ilerleyen köpük
  const tide = Math.round(Math.sin((phase / 16) * Math.PI * 2) * 1.6);
  for (let x = 0; x < W; x++) {
    const a = 4 + tide + Math.round(Math.sin((x / W) * Math.PI * 4) * 1.4 + Math.sin((x / W) * Math.PI * 10 + 1) * 0.8);
    for (let y = 0; y < TILE; y++) {
      const d = y - a;
      const c = d < 0 ? '#c9a878' : d < 1 ? '#f4fdff' : d < 2 ? '#c9eef5' : d < 6 ? '#8ed3df' : d < 10 ? ((x + y) % 2 ? '#8ed3df' : '#6fbcd4') : '#5aa7cc';
      pc.px(x, y, c);
    }
    if (hash2(x >> 2, phase >> 2, 9) > 0.7) pc.px(x, a + 4, '#f4fdff');
  }
}

export function renderWater(): PixelCanvas {
  const pc = new PixelCanvas(W, H);
  drawWater(pc, 0);
  return pc;
}
