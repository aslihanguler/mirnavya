import type { CatDef } from '../data/cats';
import { darken, hash2, lighten, luma, mix, valueNoise } from './color';
import { PixelCanvas } from './pixel';

/*
 * Kedi sprite üretici.
 * Kedi parçalardan (gövde, kuyruk, bacaklar, kulak, yüz) bir ızgaraya dizilir.
 * Her hücre "bölge" harfini ve parçaya göre yerel koordinatını taşır; renk ise
 * desen fonksiyonu tarafından bu bilgiden hesaplanır. Böylece 50 tür aynı
 * şablonları paylaşır ama her biri farklı görünür. Sprite'lar sağa bakar.
 *
 * Bölge harfleri: O kontur, B gövde, H kafa, W açık bölge (göğüs/karın/ağız),
 * T kuyruk, L bacak, P pati, I kulak içi, E göz, K göz bebeği, N burun
 */

export const CAT_W = 26;
export const CAT_H = 20;
export const CAT_FRAMES = ['idle', 'idle2', 'walk1', 'walk2', 'eat', 'happy', 'loaf', 'sleep'] as const;
export type CatFrame = (typeof CAT_FRAMES)[number];

type Part = 'head' | 'ears' | 'body' | 'tail' | 'leg' | 'legFar';
interface Cell { ch: string; part: Part; lx: number; ly: number }
interface Metrics { w: number; h: number }

const EARS: Record<string, string[]> = {
  normal: ['O.......O', 'OO.....OO', 'OIO...OIO', 'OIIOOOIIO'],
  big: ['O.......O', 'OO.....OO', 'OIO...OIO', 'OIIO.OIIO', 'OIIIOIIIO'],
  tuft: ['O.......O', 'O.......O', 'OO.....OO', 'OIO...OIO', 'OIIOOOIIO'],
  fold: ['.OO...OO.', 'OHHOOOHHO'],
};
const FACE_SHORT = ['OHHHHHHHO', 'OHEHHHEHO', 'OHKHNHKHO', 'OHHWWWHHO', '.OHHWHHO.', '..OOOOO..'];
const FACE_LONG = ['.OHHHHHHHO.', 'OHHEHHHEHHO', 'OHHKHNHKHHO', 'OHHHWWWHHHO', '.OHHWWWHHO.', '..OHHWHHO..', '...OOOOO...'];

// Kuyruklar: (dx, dy) gövdenin sol üst çapasına göre; son sütun gövde konturunun üstüne biner
const TAILS: Record<string, { rows: string[]; dx: number; dy: number }> = {
  normal: { rows: ['.OO..', 'OTTO.', 'OTO..', 'OTO..', '.OTO.', '..OTT', '...OT'], dx: -4, dy: -5 },
  normal2: { rows: ['OO...', 'OTO..', 'OTO..', 'OTO..', '.OTO.', '..OTT', '...OT'], dx: -4, dy: -5 },
  fluffy: { rows: ['.OOO..', 'OTTTO.', 'OTTTO.', 'OTTO..', 'OTTO..', '.OTTO.', '..OTTT', '...OTT'], dx: -5, dy: -6 },
  fluffy2: { rows: ['OOO...', 'OTTO..', 'OTTTO.', 'OTTTO.', 'OTTO..', '.OTTO.', '..OTTT', '...OTT'], dx: -5, dy: -6 },
  bob: { rows: ['.OO.', 'OTTT', 'OTTT', '.OOT'], dx: -3, dy: -1 },
};
const LOAF_TAIL = ['.OOOO', 'OTTTT', '.OOOO'];
const LOAF_TAIL_FLUFFY = ['.OOOOO', 'OTTTTT', 'OTTTTT', '.OOOOO'];

class Grid {
  cells: (Cell | null)[];
  constructor(readonly w: number, readonly h: number) {
    this.cells = new Array(w * h).fill(null);
  }
  set(x: number, y: number, ch: string, part: Part, lx: number, ly: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.cells[y * this.w + x] = { ch, part, lx, ly };
  }
  stamp(rows: string[], ox: number, oy: number, part: Part, lxOff = 0, lyOff = 0): void {
    for (let r = 0; r < rows.length; r++)
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch !== '.') this.set(ox + c, oy + r, ch, part, c + lxOff, r + lyOff);
      }
  }
}

function drawBody(g: Grid, bx0: number, yt: number, w: number, h: number, long: boolean, curly: boolean): void {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const top = y === 0, bot = y === h - 1, left = x === 0, right = x === w - 1;
      if ((top || bot) && (left || right)) continue;
      let ch = top || bot || left || right ? 'O' : 'B';
      if (ch === 'B' && y === h - 2 && x >= 3) ch = 'W';
      if (ch === 'B' && x >= w - 3 && y >= h - 4) ch = 'W';
      g.set(bx0 + x, yt + y, ch, 'body', x, y);
    }
  if (curly) {
    for (let x = 2; x < w - 3; x += 2) {
      g.set(bx0 + x, yt - 1, 'O', 'body', x, 0);
      g.set(bx0 + x, yt, 'B', 'body', x, 1);
    }
  }
  if (long) {
    // karın altında sarkan tüyler ve göğüste yele
    for (let x = 2; x < w - 1; x += 2) {
      g.set(bx0 + x, yt + h - 1, 'W', 'body', x, h - 2);
      g.set(bx0 + x, yt + h, 'O', 'body', x, h);
    }
    for (let y = h - 4; y <= h - 2; y++) {
      g.set(bx0 + w - 1, yt + y, 'W', 'body', w - 2, y);
      g.set(bx0 + w, yt + y, 'O', 'body', w, y);
    }
  }
}

function drawLeg(g: Grid, x: number, yb: number, legLen: number, far: boolean): void {
  const part: Part = far ? 'legFar' : 'leg';
  let y = yb;
  for (let i = 0; i < legLen; i++, y++) g.stamp(['OLLO'], x, y, part, 0, i);
  g.stamp(['OPPO'], x, y, part, 0, legLen);
  g.stamp(['.OO.'], x, y + 1, part, 0, legLen + 1);
}

function compose(def: CatDef, frame: CatFrame): { g: Grid; m: Metrics; hx: number; hy: number } {
  const s = def.shape ?? {};
  const big = s.size === 'big';
  const w = big ? 14 : 12;
  const h = big ? 7 : 6;
  const legLen = s.legs === 'short' ? 1 : s.legs === 'long' ? 3 : 2;
  const loaf = frame === 'loaf' || frame === 'sleep';
  const yb = loaf ? CAT_H - 1 : CAT_H - 1 - (legLen + 1);
  const yt = yb - h + 1;
  const HX = 16;
  const bx1 = HX + 2;
  const bx0 = bx1 - w + 1;
  const long = s.hair === 'long';
  const g = new Grid(CAT_W, CAT_H);

  drawBody(g, bx0, yt, w, h, long, s.hair === 'curly');

  // kuyruk
  const tailType = s.tail ?? 'normal';
  if (tailType !== 'none') {
    if (loaf) {
      if (tailType === 'bob') g.stamp(['.OO', 'OTT', '.OO'], bx0 - 2, yb - 2, 'tail');
      else if (tailType === 'fluffy') g.stamp(LOAF_TAIL_FLUFFY, bx0 - 5, yb - 3, 'tail');
      else g.stamp(LOAF_TAIL, bx0 - 4, yb - 2, 'tail');
    } else {
      const alt = frame === 'idle2' || frame === 'walk2';
      const key = tailType === 'fluffy' ? (alt ? 'fluffy2' : 'fluffy') : tailType === 'bob' ? 'bob' : alt ? 'normal2' : 'normal';
      const t = TAILS[key];
      g.stamp(t.rows, bx0 + t.dx, yt + 1 + t.dy, 'tail');
    }
  }

  // bacaklar (uzak bacaklar önce, koyu tonla)
  if (!loaf) {
    if (frame === 'walk1' || frame === 'walk2') {
      const a = frame === 'walk1';
      drawLeg(g, a ? bx0 : bx0 + 2, yb, legLen, true);
      drawLeg(g, a ? bx1 - 3 : bx1 - 5, yb, legLen, true);
      drawLeg(g, a ? bx0 + 2 : bx0, yb, legLen, false);
      drawLeg(g, a ? bx1 - 5 : bx1 - 3, yb, legLen, false);
    } else {
      drawLeg(g, bx0 + 1, yb, legLen, false);
      drawLeg(g, bx1 - 4, yb, legLen, false);
    }
  }

  // kafa
  let hx = HX;
  let hy = yt - 1;
  if (frame === 'eat') { hx += 1; hy += 3; }
  const ears = EARS[s.ears ?? 'normal'];
  g.stamp(ears, hx, hy - ears.length, 'ears');
  if (long) g.stamp(FACE_LONG, hx - 1, hy, 'head', -1);
  else g.stamp(FACE_SHORT, hx, hy, 'head');

  const closed = frame === 'eat' || frame === 'happy' || frame === 'sleep';
  for (const c of g.cells) {
    if (!c || c.part !== 'head') continue;
    if (closed && c.ch === 'E') c.ch = 'H';
    else if (closed && c.ch === 'K') c.ch = 'O';
    if (s.flatFace && c.ch === 'W') c.ch = 'H';
  }
  return { g, m: { w, h }, hx, hy };
}

const WHITE = '#f8f5ee';
const PINK = '#f2a2a8';
const PUPIL = '#1c1424';

function furColor(c: Cell, def: CatDef, m: Metrics): string {
  const col = def.colors;
  const base = col.base;
  const dark = col.dark ?? darken(base, 0.4);
  const light = col.light ?? lighten(base, 0.2);
  const point = col.point ?? dark;
  const seed = def.id * 7919;
  const { part, lx, ly, ch } = c;
  const isBody = part === 'body';
  const isHead = part === 'head';
  const isEars = part === 'ears';
  const isTail = part === 'tail';
  const isLeg = part === 'leg' || part === 'legFar';
  const W = ch === 'W';

  const tabbyMark = (): boolean => {
    if (isBody) return ly >= 1 && ly < m.h - 1 && (lx + (ly >> 1)) % 3 === 0;
    if (isHead) return (ly === 0 && (lx === 2 || lx === 4 || lx === 6)) || (ly === 2 && (lx === 1 || lx === 7));
    if (isTail) return ly % 2 === 0;
    if (isLeg) return ch === 'L' && ly % 2 === 1;
    return false;
  };
  const tabby = (): string => (W ? light : tabbyMark() ? dark : isBody && ly === 1 ? mix(base, dark, 0.45) : base);
  const partOff = isHead || isEars ? 31 : isTail ? 57 : isLeg ? 83 : 0;
  const patch = (scale: number, thr: number): boolean => valueNoise((lx + partOff) * scale, ly * scale, seed) > thr;

  let out = base;
  switch (def.pattern) {
    case 'solid':
      out = W ? light : base;
      break;
    case 'tabby':
      out = tabby();
      break;
    case 'classic': {
      if (isBody && !W) {
        const d = Math.hypot((lx - m.w * 0.45) / 2, (ly - m.h * 0.45) / 1.1);
        out = (d > 1.1 && d < 1.9) || d < 0.5 || ly === 1 ? dark : base;
      } else out = tabby();
      break;
    }
    case 'spotted': {
      if (isBody && !W) out = ly % 2 === 1 && (lx + (ly % 4 === 1 ? 0 : 2)) % 4 === 0 ? dark : ly === 1 ? mix(base, dark, 0.25) : base;
      else out = tabby();
      break;
    }
    case 'bengal': {
      if (isBody && !W && ly >= 1) {
        const off = Math.floor((ly - 1) / 2) % 2 === 0 ? 0 : 2;
        const inSpot = (lx + off) % 4 < 2 && (ly - 1) % 2 === 0;
        out = inSpot ? ((lx + off) % 4 === 0 ? dark : mix(base, dark, 0.55)) : base;
      } else out = tabby();
      break;
    }
    case 'ticked': {
      if (W) out = light;
      else if (isBody) out = ly === 1 ? mix(base, dark, 0.4) : hash2(lx, ly, seed) > 0.72 ? mix(base, dark, 0.3) : base;
      else if (isTail) out = ly <= 1 ? dark : base;
      else if (isHead) out = ly === 0 && (lx === 3 || lx === 5) ? mix(base, dark, 0.5) : base;
      else out = base;
      break;
    }
    case 'bicolor':
    case 'tuxedo': {
      const tux = def.pattern === 'tuxedo';
      let white = W || ch === 'P';
      if (!tux) {
        white ||= (isLeg && ch === 'L') || (isBody && ly >= m.h - 2) || (isHead && ly >= 3) || (isHead && ly === 2 && lx >= 3 && lx <= 5);
      } else {
        white ||= isHead && ly === 2 && lx >= 3 && lx <= 5;
      }
      out = white ? WHITE : def.overlay === 'tabby' ? tabby() : base;
      break;
    }
    case 'van': {
      out = WHITE;
      if (isHead && ly === 0 && lx >= 1 && lx <= 7 && lx !== 4) out = dark;
      if (isEars && ch === 'H') out = dark;
      if (isTail) out = ly % 2 === 0 ? darken(dark, 0.2) : dark;
      if (isBody && !W && lx >= 3 && lx <= 4 && ly >= 1 && ly <= 2) out = dark;
      break;
    }
    case 'calico':
    case 'tortie': {
      const calico = def.pattern === 'calico';
      const white = calico && (W || ch === 'P' || (isLeg && ch === 'L') || (isBody && ly >= m.h - 3) || (isHead && ly >= 3) || (isHead && ly === 2 && lx >= 3 && lx <= 5));
      if (white) out = WHITE;
      else {
        const orange = calico ? patch(0.42, 0.5) : patch(0.7, 0.45) !== hash2(lx, ly, seed + 1) > 0.82;
        out = orange ? base : dark;
        if (W) out = mix(out, light, 0.35);
      }
      break;
    }
    case 'point':
    case 'mitted':
    case 'snowshoe': {
      const mitted = def.pattern === 'mitted', snow = def.pattern === 'snowshoe';
      if (isHead) {
        if (ly >= 1 && ly <= 4 && lx >= 2 && lx <= 6) out = point;
        else if (ly >= 1 && ly <= 3 && (lx === 1 || lx === 7)) out = mix(base, point, 0.5);
        else if (ly === 0) out = mix(base, point, 0.22);
        else out = base;
        if (snow && (W || (ly === 2 && lx >= 3 && lx <= 5))) out = WHITE;
      } else if (isEars) out = point;
      else if (isTail) out = ly <= 1 ? point : mix(base, point, 0.75);
      else if (isLeg) out = ch === 'P' ? ((mitted || snow) ? WHITE : point) : mix(base, point, 0.3 + ly * 0.2);
      else if (isBody) out = W ? (mitted ? WHITE : light) : ly === 1 ? mix(base, point, 0.2) : base;
      break;
    }
    case 'hairless': {
      out = W ? light : base;
      if (isHead && ly === 0 && lx % 2 === 1) out = darken(base, 0.1);
      if (isBody && !W && hash2(lx, ly, seed) > 0.84) out = mix(base, dark, 0.35);
      break;
    }
    case 'cow': {
      out = W ? WHITE : patch(0.36, 0.56) ? dark : base;
      break;
    }
    case 'roan': {
      out = hash2(lx, ly, seed) > 0.5 ? dark : base;
      if (isHead && ly >= 1 && ly <= 3 && lx >= 2 && lx <= 6) out = '#4e4044';
      if (isLeg) out = mix(dark, base, 0.25);
      if (W) out = mix(base, '#4e4044', 0.4);
      break;
    }
    case 'panda': {
      // beyaz kedi; kara kulaklar, göz lekeleri, bacaklar ve omuz kuşağı
      out = W ? WHITE : base;
      if (isEars) out = dark;
      if (isHead && ly >= 1 && ly <= 2 && ((lx >= 1 && lx <= 3) || (lx >= 5 && lx <= 7))) out = dark;
      if (isLeg) out = dark;
      if (isBody && !W && lx >= m.w - 6 && lx <= m.w - 4) out = dark;
      if (isTail && ly <= 1) out = dark;
      break;
    }
    case 'shaded': {
      // gümüş uçlu (chinchilla): sırt ve kuyruk uçları koyu, alt kısım açık
      out = W ? WHITE : base;
      if (isBody && !W && ly <= 1) out = mix(base, dark, 0.5);
      else if (isBody && !W && ly === 2 && hash2(lx, ly, seed) > 0.5) out = mix(base, dark, 0.3);
      if (isHead && ly === 0) out = mix(base, dark, 0.4);
      if (isEars && ch === 'H') out = mix(base, dark, 0.5);
      if (isTail) out = mix(base, dark, ly <= 2 ? 0.6 : 0.3);
      break;
    }
    case 'toyger': {
      if (isBody && !W) out = lx % 3 === 0 ? dark : lx % 3 === 1 && ly >= 2 ? mix(base, dark, 0.35) : base;
      else out = tabby();
      break;
    }
  }
  if (part === 'legFar') out = darken(out, 0.18);
  return out;
}

function cellColor(c: Cell, def: CatDef, m: Metrics): string {
  const col = def.colors;
  const pointish = def.pattern === 'point' || def.pattern === 'mitted' || def.pattern === 'snowshoe';
  switch (c.ch) {
    case 'O':
      return col.outline ?? darken(col.base, 0.62);
    case 'I': {
      if (pointish) return mix(col.point ?? col.base, PINK, 0.35);
      if (def.pattern === 'panda') return mix(col.dark ?? '#2f2b35', PINK, 0.2);
      if (luma(col.base) < 70) return '#b06a74';
      return PINK;
    }
    case 'E':
      return c.lx < 4 ? col.eyes : col.eyes2 ?? col.eyes;
    case 'K':
      return PUPIL;
    case 'N':
      return col.nose ?? (luma(col.base) < 70 ? '#5a3a44' : '#ec8c98');
    default:
      return furColor(c, def, m);
  }
}

/** Bir kedinin tüm karelerini tek yatay şeritte çizer; ribbon verilirse kulak arasına kurdele takar */
export function renderCatSheet(def: CatDef, ribbon: string | null = null): PixelCanvas {
  const sheet = new PixelCanvas(CAT_W * CAT_FRAMES.length, CAT_H);
  CAT_FRAMES.forEach((frame, i) => {
    const { g, m, hx, hy } = compose(def, frame);
    for (let y = 0; y < g.h; y++)
      for (let x = 0; x < g.w; x++) {
        const c = g.cells[y * g.w + x];
        if (c) sheet.px(i * CAT_W + x, y, cellColor(c, def, m));
      }
    if (ribbon) {
      const ox = i * CAT_W + hx;
      for (const [x, y] of [[2, -3], [6, -3], [2, -2], [3, -2], [5, -2], [6, -2], [2, -1], [6, -1]]) sheet.px(ox + x, hy + y, ribbon);
      sheet.px(ox + 4, hy - 2, darken(ribbon, 0.35));
    }
  });
  return sheet;
}
