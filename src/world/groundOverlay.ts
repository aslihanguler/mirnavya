import { hash2, valueNoise } from '../art/color';
import { PixelCanvas } from '../art/pixel';
import { COLLIDE_TILES, T, TILE } from '../art/tiles';

/*
 * Karoların üstüne binen ikinci zemin katmanı: çim ve kumun komşu zemine
 * taşması, kaldırım kenarı, iskelenin suya bakan yüzü ve çayırdaki ton
 * farkları. Her karo dünya koordinatından üretildiği için kendini tekrar etmez.
 */

export interface GroundOverlay {
  /** Karolar, COLS sütunlu ızgara hâlinde */
  sheet: PixelCanvas;
  /** Harita boyutunda karo dizinleri (-1: boş) */
  data: number[][];
}

/** Eski ekran kartlarında doku genişliği sınırlı, bu yüzden tek şerit yerine ızgara */
const COLS = 32;

const GRASS: number[] = [T.GRASS, T.GRASS2, T.GRASS3, T.FLOWERS];
const PAVED: number[] = [T.COBBLE, T.PLAZA, T.RED_PAVE];
const ROADS: number[] = [T.ROAD, T.ROAD_H, T.ROAD_V, T.CROSS_H, T.CROSS_V];
const WATERS: number[] = COLLIDE_TILES;

interface Sides { n: boolean; s: boolean; w: boolean; e: boolean; nw: boolean; ne: boolean; sw: boolean; se: boolean }

/** Komşu zeminin bu karoya taşan, kenarı pürüzlü şeridi */
function spill(pc: PixelCanvas, tx: number, ty: number, k: Sides, depth: number, rough: number, fill: string, edge: string, seed: number): void {
  const wx = tx * TILE, wy = ty * TILE;
  const reach = (along: number, side: number) => depth + Math.floor(hash2(along >> 1, side, seed) * (rough + 1));
  // piksel taşan bölgenin ne kadar içinde? (<=0: dışarıda)
  const inside = (x: number, y: number): number => {
    let best = 0;
    if (k.n) best = Math.max(best, reach(wx + x, wy) - y);
    if (k.s) best = Math.max(best, reach(wx + x, wy + 15) - (15 - y));
    if (k.w) best = Math.max(best, reach(wy + y, wx) - x);
    if (k.e) best = Math.max(best, reach(wy + y, wx + 15) - (15 - x));
    // köşeler yuvarlak: iki kenar birleşiyorsa geniş, yalnız çapraz komşuysa küçük
    const corner = (a: boolean, b: boolean, diag: boolean, cx: number, cy: number) => {
      const r = a && b ? depth + 5 : !a && !b && diag ? 0 : -1;
      if (r > 0 && cx < r && cy < r && Math.hypot(r - cx - 0.5, r - cy - 0.5) > r - depth * 0.4) best = Math.max(best, 2);
      if (r === 0 && Math.hypot(cx + 0.5, cy + 0.5) < depth) best = Math.max(best, 1);
    };
    corner(k.n, k.w, k.nw, x, y);
    corner(k.n, k.e, k.ne, 15 - x, y);
    corner(k.s, k.w, k.sw, x, 15 - y);
    corner(k.s, k.e, k.se, 15 - x, 15 - y);
    return best;
  };
  const grid = Array.from({ length: TILE }, (_, y) => Array.from({ length: TILE }, (_v, x) => inside(x, y) > 0));
  const on = (x: number, y: number) => x < 0 || y < 0 || x > 15 || y > 15 || grid[y][x];
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      if (grid[y][x]) pc.px(x, y, on(x, y + 1) && on(x + 1, y) && on(x - 1, y) ? fill : edge);
      // taşan kenarın hemen altında ince gölge
      else if ((y > 0 && grid[y - 1][x]) || (x > 0 && grid[y][x - 1])) pc.px(x, y, '#3a2a20', 48);
    }
}

function curb(pc: PixelCanvas, k: Sides): void {
  if (k.n) { pc.hline(0, 15, 0, '#a89f92'); pc.hline(0, 15, 1, '#8e8579'); pc.hline(0, 15, 2, '#56525e'); }
  if (k.s) { pc.hline(0, 15, 15, '#f0ebe0'); pc.hline(0, 15, 14, '#5a5662'); }
  if (k.w) { pc.vline(0, 0, 15, '#a89f92'); pc.vline(1, 0, 15, '#56525e'); }
  if (k.e) { pc.vline(15, 0, 15, '#a89f92'); pc.vline(14, 0, 15, '#5a5662'); }
}

/** İskelenin suya bakan ön yüzü: kalas, ayaklar ve sudaki gölge */
function pierFace(pc: PixelCanvas, k: Sides): void {
  if (k.n) {
    pc.rect(0, 4, 16, 5, '#1e4a68', 90);
    pc.rect(0, 0, 16, 3, '#7a4e2c');
    pc.hline(0, 15, 0, '#9a6a3e');
    pc.hline(0, 15, 3, '#4a2e1c');
    for (const x of [3, 11]) { pc.rect(x, 3, 2, 6, '#6a4326'); pc.vline(x, 3, 8, '#4a2e1c'); }
  }
  if (k.w) { pc.vline(0, 0, 15, '#5a3a24'); pc.rect(1, 0, 3, 16, '#1e4a68', 70); }
  if (k.e) pc.vline(15, 0, 15, '#5a3a24');
}

/** Çayırda koyu ve açık geniş lekeler */
function meadow(pc: PixelCanvas, tx: number, ty: number): void {
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const px = tx * TILE + x, py = ty * TILE + y;
      const n = valueNoise(px * 0.021, py * 0.027, 71) * 0.75 + valueNoise(px * 0.07, py * 0.08, 72) * 0.25;
      const d = (hash2(px, py, 73) - 0.5) * 0.05;
      if (n + d > 0.6) pc.px(x, y, '#4f9440', 46);
      else if (n + d < 0.36) pc.px(x, y, '#d8f08c', 40);
    }
}

export function buildGroundOverlay(tiles: number[][]): GroundOverlay {
  const h = tiles.length, w = tiles[0].length;
  const at = (x: number, y: number) => tiles[Math.max(0, Math.min(h - 1, y))][Math.max(0, Math.min(w - 1, x))];
  const sides = (x: number, y: number, set: number[]): Sides => {
    const f = (dx: number, dy: number) => set.includes(at(x + dx, y + dy));
    return { n: f(0, -1), s: f(0, 1), w: f(-1, 0), e: f(1, 0), nw: f(-1, -1), ne: f(1, -1), sw: f(-1, 1), se: f(1, 1) };
  };
  const any = (k: Sides) => k.n || k.s || k.w || k.e || k.nw || k.ne || k.sw || k.se;

  const made: PixelCanvas[] = [];
  const data = tiles.map((row, y) =>
    row.map((t, x) => {
      const pc = new PixelCanvas(TILE, TILE);
      if (GRASS.includes(t)) meadow(pc, x, y);
      else if (ROADS.includes(t)) curb(pc, sides(x, y, [T.SIDEWALK]));
      else if (WATERS.includes(t)) pierFace(pc, sides(x, y, [T.PIER]));
      else {
        const sand = sides(x, y, [T.SAND]);
        if (PAVED.includes(t) && any(sand)) spill(pc, x, y, sand, 2, 2, '#efd9a6', '#dcc088', 5);
        const grass = sides(x, y, GRASS);
        if (t === T.SIDEWALK ? any(grass) : t !== T.PIER && any(grass)) {
          // dar şeritleri (tarh, patika, kaldırım) çim yutmasın
          const [depth, rough] = t === T.SIDEWALK || t === T.FLOWERBED ? [1, 1] : t === T.DIRT ? [2, 2] : [3, 2];
          spill(pc, x, y, grass, depth, rough, '#8cc66c', '#6aa64c', 7);
        }
      }
      if (!pc.data.some((v) => v)) return -1;
      made.push(pc);
      return made.length - 1;
    }),
  );
  const sheet = new PixelCanvas(COLS * TILE, Math.max(1, Math.ceil(made.length / COLS)) * TILE);
  made.forEach((pc, i) => sheet.blit(pc, (i % COLS) * TILE, Math.floor(i / COLS) * TILE));
  return { sheet, data };
}

/** Zemin parçasının kenarı (karo) */
const CHUNK = 16;

export interface GroundChunk { x: number; y: number; canvas: HTMLCanvasElement }

/**
 * Sabit zemini (karolar + üst katman) büyük parçalara bir kez çizer. Her karede
 * yüzlerce karo yerine birkaç resim çizilir; su hareketli olduğu için parçalarda saydam kalır.
 */
export function bakeGround(tiles: number[][], tileset: CanvasImageSource): GroundChunk[] {
  const over = buildGroundOverlay(tiles);
  const sheet = over.sheet.toCanvas();
  const chunks: GroundChunk[] = [];
  for (let cy = 0; cy < tiles.length; cy += CHUNK)
    for (let cx = 0; cx < tiles[0].length; cx += CHUNK) {
      const w = Math.min(CHUNK, tiles[0].length - cx), h = Math.min(CHUNK, tiles.length - cy);
      const canvas = document.createElement('canvas');
      canvas.width = w * TILE;
      canvas.height = h * TILE;
      const ctx = canvas.getContext('2d')!;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const t = tiles[cy + y][cx + x], o = over.data[cy + y][cx + x];
          if (!WATERS.includes(t)) ctx.drawImage(tileset, t * TILE, 0, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
          if (o >= 0) ctx.drawImage(sheet, (o % COLS) * TILE, Math.floor(o / COLS) * TILE, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
        }
      chunks.push({ x: cx * TILE, y: cy * TILE, canvas });
    }
  return chunks;
}
