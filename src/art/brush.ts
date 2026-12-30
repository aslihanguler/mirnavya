import { hash2 } from './color';
import { PixelCanvas } from './pixel';

// Dekor ve zemin çizimlerinin ortak fırçaları: ton basamakları, yaprak kümeleri, taş örgüsü, yumuşak kontur

/** Koyudan açığa renk basamakları; gölgeler soğuğa, ışıklar sıcağa kayar */
export type Ramp = readonly string[];

export const R = {
  grass: ['#4c8751', '#5f9d56', '#74b05c', '#8bc267', '#a8d67c'],
  leaf: ['#274f46', '#35694c', '#4d8852', '#73ab59', '#a3cf6d'],
  leafWarm: ['#33573d', '#4a7743', '#6b984a', '#95b955', '#c6d873'],
  blossom: ['#8a4670', '#b8648a', '#dd8ca6', '#f3b3c0', '#fcdcdc'],
  ivy: ['#2c5a48', '#3f7a4e', '#5f9c55', '#8cbf63'],
  tile: ['#7c3636', '#a94c3a', '#cd6a3e', '#e68b4a', '#f5b064'],
  plaster: ['#b89584', '#d9bd9c', '#efdcb9', '#faf0d6'],
  wood: ['#4c2f33', '#6e4438', '#936043', '#b98253', '#d9a66c'],
  teal: ['#264a5c', '#336775', '#478a8f', '#6bb0a9'],
  stone: ['#6b6474', '#8a828c', '#aaa2a2', '#c8c0b6', '#e2dccd'],
  soil: ['#4a3036', '#6a4640', '#8a604c', '#a87c5c'],
  iron: ['#262844', '#46506e', '#6f7da0'],
  red: ['#6e2233', '#9c2f38', '#c8453f', '#e06a52', '#f59a78'],
  gold: ['#8a5a2c', '#c98a34', '#eab648', '#ffdc7a'],
  brick: ['#8a4640', '#ac5b4a', '#c87558', '#dc936c'],
} satisfies Record<string, Ramp>;

/** Dekorların kontur rengi */
export const INK = '#38243a';
export const INK_SOFT = '#5a4050';
/** Cam tonları: derive.ts gece ışığını bu renklerden tanır */
export const GLASS = { mid: '#8ccbe8', dark: '#7ab8d8', light: '#d8f2fc', paper: '#f8e8c8' } as const;
export const PETALS = ['#f2667a', '#ffd25e', '#fff3e0', '#b58be0', '#f58f5a'] as const;

export const tone = (r: Ramp, i: number): string => r[Math.max(0, Math.min(r.length - 1, Math.floor(i)))];

/** Piksel üçgenin içinde mi? */
export function inTri(px: number, py: number, a: readonly number[], b: readonly number[], c: readonly number[]): boolean {
  const s = (p: readonly number[], q: readonly number[]) => (px + 0.5 - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (py + 0.5 - q[1]);
  const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

export function fillTri(pc: PixelCanvas, a: readonly number[], b: readonly number[], c: readonly number[], color: string | ((x: number, y: number) => string)): void {
  const x0 = Math.floor(Math.min(a[0], b[0], c[0])), x1 = Math.ceil(Math.max(a[0], b[0], c[0]));
  const y0 = Math.floor(Math.min(a[1], b[1], c[1])), y1 = Math.ceil(Math.max(a[1], b[1], c[1]));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inTri(x, y, a, b, c)) pc.px(x, y, typeof color === 'string' ? color : color(x, y));
}

/** Işığı sol üstten alan yaprak kümesi: [merkez x, y, yarıçap x, y] */
export function leaves(pc: PixelCanvas, blobs: readonly (readonly number[])[], ramp: Ramp, seed: number): void {
  blobs.forEach(([cx, cy, rx, ry], b) => {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++)
      for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1 + (hash2(x >> 1, y >> 1, seed + b) - 0.5) * 0.42) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        let l = -0.45 * nx - 0.7 * ny + 0.5 * nz;
        // yapraklar 3×2'lik, satır satır kaymış öbekler
        const row = Math.floor(y / 2), col = Math.floor((x + (row % 2) * 1.5) / 3);
        l += (hash2(col, row, seed * 7 + b) - 0.5) * 0.55;
        pc.px(x, y, tone(ramp, ((l + 0.45) / 1.35) * ramp.length));
      }
  });
}

/** Alt ve sağ kenarı koyu, üst solu daha yumuşak kontur */
export function softOutline(pc: PixelCanvas, dark: string = INK, soft: string = INK_SOFT): void {
  const m: number[] = [], s: boolean[] = [];
  for (let y = 0; y < pc.h; y++)
    for (let x = 0; x < pc.w; x++) {
      if (pc.alpha(x, y) === 255) continue;
      const r = pc.alpha(x + 1, y) === 255, d = pc.alpha(x, y + 1) === 255, l = pc.alpha(x - 1, y) === 255, u = pc.alpha(x, y - 1) === 255;
      if (l || u || r || d) { m.push(x, y); s.push((r || d) && !l && !u); }
    }
  s.forEach((soften, i) => pc.px(m[i * 2], m[i * 2 + 1], soften ? soft : dark));
}

/** Düzensiz taş örgüsü: pikselin ait olduğu taşın kimliği. nx/ny verilirse örgü o kadar taşta bir başa sarar. */
export function stoneId(x: number, y: number, cw: number, ch: number, seed: number, loose: number, nx = 0, ny = 0): number {
  const gy = Math.floor(y / ch);
  let best = 1e9, id = 0;
  for (let j = gy - 1; j <= gy + 1; j++) {
    const wj = ny ? ((j % ny) + ny) % ny : j;
    const shift = (((j % 2) + 2) % 2) * 0.5;
    const gx = Math.floor(x / cw - shift);
    for (let i = gx - 1; i <= gx + 1; i++) {
      const wi = nx ? ((i % nx) + nx) % nx : i;
      const dx = (x + 0.5) / cw - (i + shift + 0.5 + (hash2(wi, wj, seed) - 0.5) * loose);
      const dy = (y + 0.5) / ch - (j + 0.5 + (hash2(wi, wj, seed + 1) - 0.5) * loose);
      const d = dx * dx + dy * dy;
      if (d < best) { best = d; id = Math.imul(wi + 1, 73856093) ^ Math.imul(wj + 1, 19349663); }
    }
  }
  return id;
}

export interface StoneStyle {
  /** Ortalama taş boyu */
  cw: number;
  ch: number;
  seed: number;
  ramp: Ramp;
  joint: string;
  /** Rampadaki orta ton */
  base?: number;
  /** 0: düzgün sıralar, 1: dağınık */
  loose?: number;
}

/** Komşu kimliklerden taş pikselinin tonu; -1 derz */
function stoneTone(at: (dx: number, dy: number) => number, h: number, s: StoneStyle): number {
  const id = at(0, 0);
  if (at(1, 0) !== id || at(0, 1) !== id) return -1;
  let i = (s.base ?? 2) + (hash2(id, 3, s.seed) < 0.28 ? -1 : hash2(id, 4, s.seed) > 0.82 ? 1 : 0);
  if (at(-1, 0) !== id || at(0, -1) !== id) i += 1;
  else if (at(2, 0) !== id || at(0, 2) !== id) i -= 1;
  else if (h > 0.95) i -= 1;
  return Math.max(0, Math.min(s.ramp.length - 1, i));
}

/** Küçük yüzeyler (duvar, baca) için tek pikselin taş rengi */
export function stoneColor(x: number, y: number, s: StoneStyle): string {
  const t = stoneTone((dx, dy) => stoneId(x + dx, y + dy, s.cw, s.ch, s.seed, s.loose ?? 0.7), hash2(x, y, s.seed + 5), s);
  return t < 0 ? s.joint : s.ramp[t];
}

/** Geniş zeminler için bir kez üretilen, başa saran taş dokusu */
export class StonePattern {
  readonly w: number;
  readonly h: number;
  /** Ton dizini; 255 derz */
  readonly tones: Uint8Array;

  constructor(readonly style: StoneStyle, nx: number, ny: number) {
    const w = (this.w = Math.round(nx * style.cw)), h = (this.h = Math.round(ny * style.ch));
    const ids = new Int32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ids[y * w + x] = stoneId(x, y, style.cw, style.ch, style.seed, style.loose ?? 0.7, nx, ny);
    this.tones = new Uint8Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const t = stoneTone((dx, dy) => ids[((y + dy + h) % h) * w + ((x + dx + w) % w)], hash2(x, y, style.seed + 5), style);
        this.tones[y * w + x] = t < 0 ? 255 : t;
      }
  }

  at(x: number, y: number): number {
    const u = ((x % this.w) + this.w) % this.w, v = ((Math.floor(y) % this.h) + this.h) % this.h;
    return this.tones[v * this.w + u];
  }
}

/** Kedi patisi (merkezi sol üst pikselin) */
export function paw(pc: PixelCanvas, x: number, y: number, c: string): void {
  pc.rect(x, y + 1, 2, 2, c);
  pc.px(x - 1, y, c); pc.px(x + 2, y, c); pc.px(x, y - 1, c); pc.px(x + 1, y - 1, c);
}

/** Yere basan nesnenin dibindeki yumuşak gölge */
export function groundShadow(pc: PixelCanvas, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && pc.alpha(x, y) === 0) pc.px(x, y, '#1c3a3a', 80);
    }
}
