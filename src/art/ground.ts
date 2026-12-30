import { R, type Ramp, StonePattern, type StoneStyle } from './brush';
import { hash2, hexToRgb, mix, valueNoise } from './color';
import { PixelCanvas } from './pixel';
import { T, TILE } from './tiles';

/*
 * Bütün kasabanın zemini tek seferde, dünya koordinatından boyanır.
 * 1) Karo haritası piksel piksel "zemin türü"ne çevrilir; sınırlar burada pürüzlenir.
 * 2) Her tür kendi dokusuyla boyanır, komşusuna göre kenar ışığı ve gölgesi alır.
 * Su hareketli olduğu için saydam bırakılır, üstüne yalnızca derinlik lekeleri konur.
 */

const enum K { Grass, Verge, Path, Earth, Walk, Curb, Road, Alley, Plaza, Turk, Slate, Sand, Pier, Water }

const GRASS: readonly number[] = [T.GRASS, T.GRASS2, T.GRASS3, T.FLOWERS];
const ROAD: readonly number[] = [T.ROAD, T.ROAD_H, T.ROAD_V, T.CROSS_H, T.CROSS_V];
const WATER: readonly number[] = [T.WATER, T.WATER_EDGE];

const S = (cw: number, ch: number, seed: number, ramp: Ramp, joint: string, base = 2, loose = 0.7): StoneStyle => ({ cw, ch, seed, ramp, joint, base, loose });
let patterns: Partial<Record<K, { p: StonePattern; moss: string; ramp: number[]; joint: number }>> | null = null;

/** Rengi canvas belleğindeki 32 bitlik hâline çevirir (küçük uçlu) */
const rgba = (hex: string, a = 255): number => {
  const [r, g, b] = hexToRgb(hex);
  return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

function makePatterns(): NonNullable<typeof patterns> {
  const mk = (s: StoneStyle, nx: number, ny: number, moss: string) => ({ p: new StonePattern(s, nx, ny), moss, ramp: s.ramp.map((c) => rgba(c)), joint: rgba(s.joint) });
  return {
    // bahçe patikası: iri, sıcak kayrak
    [K.Path]: mk(S(8, 6, 5, ['#8a7468', '#ab917c', '#c9ae90', '#dfc8a6', '#f0dfc0'], '#7f7a55'), 12, 16, '#5f9d56'),
    [K.Walk]: mk(S(15, 8, 14, R.stone, '#8a828c', 3), 8, 12, '#74a864'),
    [K.Road]: mk(S(8, 5, 33, ['#6d6c80', '#7b7a8c', '#878796', '#9494a1', '#a5a5ae'], '#6a687e', 2, 0.45), 15, 20, '#6a8270'),
    // ara sokaklar: yuvarlak, nemli dere taşı
    [K.Alley]: mk(S(7, 6, 51, ['#6a6470', '#7e7478', '#948880', '#a99c8e', '#c0b3a0'], '#5f5a66', 2, 0.6), 14, 16, '#66865c'),
    [K.Plaza]: mk(S(12, 7, 62, ['#a99a92', '#bfafa2', '#d3c4b2', '#e2d5c0', '#f0e6d2'], '#a4958c', 2, 0.35), 10, 14, '#9aa878'),
    // Türk mahallesi: bal rengi kireçtaşı
    [K.Turk]: mk(S(9, 6, 73, ['#a98468', '#bf9a78', '#d4b38c', '#e4c9a0', '#f2dfba'], '#a07e68', 2, 0.55), 12, 16, '#93a068'),
    // Çin mahallesi: kırmızı evleri öne çıkaran mavi-gri arduvaz
    [K.Slate]: mk(S(11, 5, 84, ['#56707a', '#658089', '#769298', '#89a4a6', '#a2b9b6'], '#516a76', 2, 0.25), 10, 20, '#5f8f6a'),
  };
}

export interface GroundOptions {
  /** Yol kenarındaki ot şeridinin genişlik çarpanı */
  verge?: number;
  /** Bahçe patikaları: sütunun merkezi, başladığı satır, yarı genişlik, kıvrım ve bittiği satır (piksel) */
  paths?: readonly { x: number; y: number; w: number; sway: number; end?: number }[];
  /** Meydandaki halkalı döşemenin merkezi */
  rings?: { x: number; y: number; r: number };
}

const inPath = (paths: NonNullable<GroundOptions['paths']>, x: number, y: number): boolean => {
  for (const p of paths) {
    const end = p.end ?? 242, bend = end - 28;
    if (y < p.y || y > end) continue;
    const mid = p.x + (y > p.y + 2 && y < bend ? Math.sin(((y - p.y) / (bend - p.y)) * Math.PI * 2) * p.sway : 0);
    const w = p.w + (hash2(y >> 2, p.x, 15) - 0.5) * 3 + (y > end - 18 ? (y - end + 18) * 0.4 : 0);
    if (Math.abs(x + 0.5 - mid) < w) return true;
  }
  return false;
};

function kindMap(tiles: number[][], o: GroundOptions): Uint8Array {
  const rows = tiles.length, cols = tiles[0].length, w = cols * TILE, h = rows * TILE;
  const out = new Uint8Array(w * h);
  const at = (x: number, y: number) => tiles[y < 0 ? 0 : y >= rows ? rows - 1 : y][x < 0 ? 0 : x >= cols ? cols - 1 : x];
  const kindOf = (t: number): K =>
    GRASS.includes(t) ? K.Grass : ROAD.includes(t) ? K.Road : WATER.includes(t) ? K.Water
      : t === T.SIDEWALK ? K.Walk : t === T.COBBLE ? K.Alley : t === T.TURK_PAVE ? K.Turk : t === T.PLAZA ? K.Plaza : t === T.RED_PAVE ? K.Slate
        : t === T.SAND ? K.Sand : t === T.PIER ? K.Pier : K.Earth;
  const kinds = tiles.map((row) => row.map(kindOf));
  const kat = (x: number, y: number) => kinds[y < 0 ? 0 : y >= rows ? rows - 1 : y][x < 0 ? 0 : x >= cols ? cols - 1 : x];
  /** Sınırı pürüzlenmeyen, dümdüz biten türler */
  const straight = (k: K) => k === K.Road || k === K.Pier || k === K.Water;
  const paths = o.paths ?? [], verge = o.verge ?? 1;

  for (let ty = 0; ty < rows; ty++)
    for (let tx = 0; tx < cols; tx++) {
      const k = kinds[ty][tx];
      let plain = true;
      for (let j = -1; j <= 1 && plain; j++) for (let i = -1; i <= 1; i++) if (kat(tx + i, ty + j) !== k) { plain = false; break; }
      const n = kat(tx, ty - 1) === K.Walk, s = kat(tx, ty + 1) === K.Walk, wst = kat(tx - 1, ty) === K.Walk, e = kat(tx + 1, ty) === K.Walk;
      const rs = kat(tx, ty + 1) === K.Road, re = kat(tx + 1, ty) === K.Road;
      for (let j = 0; j < TILE; j++) {
        const y = ty * TILE + j;
        for (let i = 0; i < TILE; i++) {
          const x = tx * TILE + i;
          let v = k;
          if (k === K.Road) {
            // kaldırım dibinde ot, sonra parke taşı
            const g = (a: number, side: number) => (hash2(a >> 1, side, 20) * 4 + valueNoise(a * 0.05, side, 22) * 5) * verge;
            if (s && j >= 14) v = K.Curb;
            else if (e && i >= 14) v = K.Curb;
            else if ((n && j < g(x, 3)) || (s && 14 - j < g(x, 4)) || (wst && i < g(y, 5)) || (e && 14 - i < g(y, 6))) v = K.Verge;
          } else if (k === K.Walk && ((rs && j >= 13) || (re && i >= 13))) v = K.Curb;
          else if (!plain) {
            // sınırı düşük frekanslı gürültüyle kaydır, sonra ikişer piksellik dişlerle pürüzle
            const jx = Math.round((valueNoise(y * 0.14, tx, 31) - 0.5) * 5 + (hash2(y >> 1, x >> 3, 32) - 0.5) * 2);
            const jy = Math.round((valueNoise(x * 0.14, ty, 33) - 0.5) * 5 + (hash2(x >> 1, y >> 3, 34) - 0.5) * 2);
            const q = kat((x + jx) >> 4, (y + jy) >> 4);
            if (!straight(k) && !straight(q)) v = q;
            // kumsal suya biraz taşar
            else if (k === K.Water && q === K.Sand && j < 3) v = q;
          }
          if ((v === K.Grass || v === K.Earth) && paths.length && inPath(paths, x, y)) v = K.Path;
          out[y * w + x] = v;
        }
      }
    }
  return out;
}

/** Karo haritasından zemin resmi üretir */
export function paintGround(tiles: number[][], o: GroundOptions = {}): PixelCanvas {
  patterns ??= makePatterns();
  const kinds = kindMap(tiles, o);
  const w = tiles[0].length * TILE, h = tiles.length * TILE;
  const pc = new PixelCanvas(w, h);
  const px = new Uint32Array(pc.data.buffer);
  // geniş lekeler yarı çözünürlükte hesaplanır: göze aynı, dörtte bir iş
  const hw = (w >> 1) + 1, hh = (h >> 1) + 1;
  const patch = new Float32Array(hw * hh);
  for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) patch[y * hw + x] = valueNoise(x * 0.056, y * 0.072, 61) * 0.65 + valueNoise(x * 0.18, y * 0.22, 62) * 0.35;

  const grass = R.grass.map((c) => rgba(c));
  const earth = ['#a07c58', '#bb966b', '#d0ad7e', '#e2c596'].map((c) => rgba(c));
  const sand = ['#cfae7c', '#e2c794', '#efd9a8', '#f9ebc6'].map((c) => rgba(c));
  const plank = ['#5a3a34', '#84583f', '#a87650', '#c08e62', '#d8ab7c'].map((c) => rgba(c));
  const curb = [rgba(R.stone[4]), rgba(R.stone[1])];
  const deep = rgba('#2f6f9c', 60), shallow = rgba('#b8f0e8', 46), pierShade = rgba('#1e4a68', 100);
  const lineCross = new Map<number, number>();
  const pale = (c: number, k: number): number => {
    const key = c ^ (k << 1);
    let v = lineCross.get(key);
    if (v === undefined) {
      const hex = '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((q) => q.toString(16).padStart(2, '0')).join('');
      lineCross.set(key, (v = rgba(mix(hex, k < 0 ? '#2c2038' : '#fff3dc', Math.abs(k) / 100))));
    }
    return v;
  };
  const cross = crossings(tiles);

  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x, k = kinds[i];
      const up = y ? kinds[i - w] : k, dn = y < h - 1 ? kinds[i + w] : k, lf = x ? kinds[i - 1] : k, rt = x < w - 1 ? kinds[i + 1] : k;
      const n = patch[(y >> 1) * hw + (x >> 1)];
      const pat = patterns[k as K];
      if (pat) {
        let sy = y;
        if (k === K.Road) { const a = ((x % 36) - 18) / 18; sy = y + a * a * 4; }
        let t = pat.p.at(x, sy);
        if (k === K.Plaza && o.rings) t = ringTone(x, y, o.rings) ?? t;
        let c = t === 255 ? (n > 0.6 ? rgba(pat.moss) : pat.joint) : pat.ramp[t];
        if (k === K.Road && cross.some((r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3] && ((r[4] ? x - r[0] : y - r[1]) % 8) < 5)) c = pale(c, hash2(x, y, 25) > 0.9 ? 35 : 72);
        // çimin ve kaldırımın altındaki temas gölgesi
        if ((up === K.Grass || up === K.Verge) && up !== k) c = pale(c, -26);
        px[i] = c;
      } else if (k === K.Grass || k === K.Verge) {
        const v = n + (hash2(x, y, 63) - 0.5) * 0.06;
        let g = v > 0.62 ? 1 : v > 0.36 ? 2 : 3;
        if (k === K.Verge) g = 1 + (hash2(x, y, 23) > 0.6 ? 1 : 0) + (hash2(x >> 1, y >> 1, 24) > 0.8 ? 1 : 0);
        else {
          const cx = Math.floor(x / 4), cy = Math.floor(y / 5);
          if (hash2(cx, cy, 64) < 0.16) {
            const lx = x - cx * 4, ly = y - cy * 5;
            if ((ly === 2 && (lx === 0 || lx === 2)) || (ly === 3 && lx === 1)) g -= 1;
            if (ly === 1 && lx === 2) g += 1;
          }
        }
        const soft = (q: number) => q === K.Grass || q === K.Verge;
        if (!soft(dn) || !soft(rt)) g = 0;
        else if (!soft(up) || !soft(lf)) g = Math.min(g, 1);
        px[i] = grass[g];
      } else if (k === K.Earth) {
        let e = n > 0.58 ? 1 : 2;
        const q = hash2(x, y, 41);
        if (q > 0.965) e += 1;
        else if (q < 0.05) e -= 1;
        // tekerlek izi gibi kısa çizgiler ve çakıllar
        const c2 = hash2(x >> 2, y >> 1, 42);
        if (c2 > 0.95) e = (y & 1) === 0 ? 3 : 0;
        if (up === K.Grass) e = 0;
        px[i] = earth[Math.max(0, Math.min(3, e))];
      } else if (k === K.Sand) {
        let e = n > 0.6 ? 1 : 2;
        const q = hash2(x, y, 43);
        if (q > 0.96) e += 1;
        else if (q < 0.05) e -= 1;
        // rüzgârın bıraktığı dalga izleri
        if (Math.floor(y + Math.sin(x * 0.11 + Math.floor(y / 9)) * 2) % 9 === 0 && hash2(x >> 3, Math.floor(y / 9), 44) > 0.45) e -= 1;
        if (dn === K.Water) e = 0;
        px[i] = sand[Math.max(0, Math.min(3, e))];
      } else if (k === K.Pier) {
        const row = Math.floor(y / 5), ly = y - row * 5;
        const seam = Math.floor(x / 23 + hash2(row, 2, 46)), sx = x - (seam - hash2(row, 2, 46)) * 23;
        let e = hash2(row, seam, 45) < 0.3 ? 2 : 3;
        if (ly === 0) e += 1;
        if (ly === 4 || sx < 1) e = 0;
        else if (sx < 3 && ly === 2) e = 1;
        else if (hash2(x >> 2, y, 47) > 0.93) e -= 1;
        if (lf === K.Water || rt === K.Water) e = 1;
        px[i] = plank[Math.max(0, Math.min(4, e))];
      } else if (k === K.Curb) {
        const horizontal = lf === K.Curb && rt === K.Curb;
        const first = horizontal ? up !== K.Curb : lf !== K.Curb;
        const sideUp = horizontal ? up === K.Walk || (dn === K.Curb && kinds[Math.min(h - 1, y + 2) * w + x] === K.Curb && first) : first;
        px[i] = sideUp ? curb[0] : first && horizontal ? curb[1] : horizontal && dn === K.Walk ? curb[0] : curb[1];
      } else {
        // su: iskelenin gölgesi ve derinlik lekeleri
        let shade = false;
        for (let d = 1; d <= 5 && !shade; d++) shade = y >= d && kinds[i - w * d] === K.Pier;
        if (!shade && x > 1) shade = kinds[i - 1] === K.Pier || kinds[i - 2] === K.Pier;
        if (shade) px[i] = pierShade;
        else if (n + (hash2(x, y, 48) - 0.5) * 0.05 > 0.58) px[i] = deep;
        else if (n + (hash2(x, y, 49) - 0.5) * 0.05 < 0.33) px[i] = shallow;
        if (up === K.Pier) px[i] = plank[0];
        else if (y > 1 && kinds[i - w * 2] === K.Pier) px[i] = plank[1];
      }
    }
  return pc;
}

/** Yaya geçitlerinin dikdörtgenleri: [x0, y0, x1, y1, çizgiler dikey mi] */
function crossings(tiles: number[][]): [number, number, number, number, boolean][] {
  const out: [number, number, number, number, boolean][] = [];
  tiles.forEach((row, y) => row.forEach((t, x) => {
    if (t === T.CROSS_H && tiles[y - 1]?.[x] !== T.CROSS_H) out.push([x * TILE - 13, y * TILE + 5, x * TILE + 14, y * TILE + 42, false]);
    if (t === T.CROSS_V && row[x - 1] !== T.CROSS_V) out.push([x * TILE + 5, y * TILE - 4, x * TILE + 42, y * TILE + 18, true]);
  }));
  return out;
}

/** Çeşmenin çevresinde halka halka dizilen taşlar */
function ringTone(x: number, y: number, r: { x: number; y: number; r: number }): number | null {
  const dx = x + 0.5 - r.x, dy = (y + 0.5 - r.y) * 1.35, d = Math.hypot(dx, dy);
  if (d > r.r) return null;
  const ring = Math.floor(d / 8), inR = d - ring * 8;
  const count = Math.max(6, Math.round((ring + 0.5) * 5));
  const a = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) * count + (ring % 2) * 0.5) % count, seg = Math.floor(a), inA = (a - seg) * ((Math.PI * 2 * d) / count);
  if (inR < 1.1 || inA < 1.1) return 255;
  const h = hash2(ring, seg, 88);
  const base = ring % 4 === 3 ? 0 : h < 0.25 ? 1 : h > 0.8 ? 3 : 2;
  return Math.max(0, Math.min(4, base + (inR > 6.6 && dy < 0 ? 1 : inR < 2.4 && dy > 0 ? 1 : 0)));
}
