import type { CatDef } from '../data/cats';
import { darken, hash2, lighten, luma, mix, valueNoise } from './color';
import { PixelCanvas } from './pixel';

/*
 * Kedi sprite üretici.
 * Kedi parçalardan (gövde, kuyruk, bacaklar, kulak, yüz) bir ızgaraya dizilir.
 * Her hücre "bölge" harfini ve parçaya göre yerel koordinatını taşır; renk ise
 * desen fonksiyonu tarafından bu bilgiden hesaplanır. Böylece 80 tür aynı
 * şablonları paylaşır ama her biri farklı görünür. Sprite'lar sağa bakar.
 *
 * Bölge harfleri: O kontur, B gövde, H kafa, W açık bölge (göğüs/karın/ağız),
 * M yele, T kuyruk, L bacak, P pati, I kulak içi, E göz, K göz bebeği, N burun
 */

export const CAT_W = 26;
export const CAT_H = 20;
export const CAT_FRAMES = [
  'idle', 'idle2', 'walk1', 'walk2', 'walk3', 'walk4', 'eat', 'happy', 'loaf', 'sleep',
  'sit', 'blink', 'groom1', 'groom2', 'stretch', 'play',
] as const;
export type CatFrame = (typeof CAT_FRAMES)[number];

type Part = 'head' | 'ears' | 'body' | 'tail' | 'leg' | 'legFar' | 'mane';
interface Cell { ch: string; part: Part; lx: number; ly: number }
interface Metrics { w: number; h: number }
type Shape = NonNullable<CatDef['shape']>;

// Kulaklar ortadan sivrilir; dx: yüzün sol kenarına göre kayma
const EARS: Record<string, { rows: string[]; dx: number }> = {
  normal: { rows: ['.O.....O.', 'OIO...OIO', 'OIIOOOIIO'], dx: 0 },
  big: { rows: ['.O.......O.', 'OIO.....OIO', 'OIIO...OIIO', '.OIIOOOIIO.'], dx: -1 },
  tuft: { rows: ['.O.....O.', '.O.....O.', 'OIO...OIO', 'OIIOOOIIO'], dx: 0 },
  fold: { rows: ['.OO...OO.', 'OHHOOOHHO'], dx: 0 },
};
const FACES: Record<string, { rows: string[]; dx: number }> = {
  short: { rows: ['OHHHHHHHO', 'OHEHHHEHO', 'OHKHNHKHO', 'OHHWWWHHO', '.OHHWHHO.', '..OOOOO..'], dx: 0 },
  long: { rows: ['.OHHHHHHHO.', 'OHHEHHHEHHO', 'OHHKHNHKHHO', 'OHHHWWWHHHO', '.OHHWWWHHO.', '..OHHWHHO..', '...OOOOO...'], dx: -1 },
  // tombul yanaklar
  chubby: { rows: ['.OHHHHHHHO.', 'OHHEHHHEHHO', 'OHHKHNHKHHO', 'OHHHWWWHHHO', '.OHHHWHHHO.', '..OOOOOOO..'], dx: -1 },
};
// Aslan yelesi: yüzün arkasında, çenenin altına sarkar
const MANE = ['..OMMMMMMMMO.', '.OMMMMMMMMMMO', 'OMMMMMMMMMMMO', 'OMMMMMMMMMMMO', 'OMMMMMMMMMMMO', '.OMMMMMMMMMO.', '..OMMMMMMMO..', '...OMMOMMO...', '....OO.OO....'];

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

// Oturan gövde: sırt soldan aşağı iner, göğüs dik, ön patiler yan yana
const SIT = [
  '...OBBBBBBO...',
  '..OBBBBBBWWO..',
  '..OBBBBBBWWO..',
  '.OBBBBBBBWWWO.',
  '.OBBBBBBBWWWO.',
  'OBBBBBBBBWWWO.',
  'OBBBBBBOLLOLLO',
  'OBBBBBBOLLOLLO',
  'OBBBPPPOPPOPPO',
  '.OOOOOOOOOOOO.',
];

// 4 karelik adım: bacakların öne kayması [yakın arka, uzak arka, yakın ön, uzak ön] ve havadaki çift
const WALK: Record<string, { off: [number, number, number, number]; lift?: 'near' | 'far' }> = {
  walk1: { off: [2, 0, 0, 2] },
  walk2: { off: [1, 1, 1, 1], lift: 'far' },
  walk3: { off: [0, 2, 2, 0] },
  walk4: { off: [1, 1, 1, 1], lift: 'near' },
};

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

/** slant: gövdenin önü bu kadar piksel aşağı eğilir (gerinme) */
function drawBody(g: Grid, bx0: number, yt: number, w: number, h: number, long: boolean, curly: boolean, slant = 0): void {
  const dip = (x: number) => Math.round((slant * x) / (w - 1));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const top = y === 0, bot = y === h - 1, left = x === 0, right = x === w - 1;
      if ((top || bot) && (left || right)) continue;
      let ch = top || bot || left || right ? 'O' : 'B';
      if (ch === 'B' && y === h - 2 && x >= 3) ch = 'W';
      if (ch === 'B' && x >= w - 3 && y >= h - 4) ch = 'W';
      g.set(bx0 + x, yt + y + dip(x), ch, 'body', x, y);
    }
  if (curly) {
    for (let x = 2; x < w - 3; x += 2) {
      g.set(bx0 + x, yt - 1 + dip(x), 'O', 'body', x, 0);
      g.set(bx0 + x, yt + dip(x), 'B', 'body', x, 1);
    }
  }
  if (long && !slant) {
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

function drawHead(g: Grid, s: Shape, hx: number, hy: number): void {
  if (s.mane) g.stamp(MANE, hx - 3, hy + 1, 'mane');
  const ears = EARS[s.ears ?? 'normal'];
  g.stamp(ears.rows, hx + ears.dx, hy - ears.rows.length, 'ears');
  const face = FACES[s.hair === 'long' ? 'long' : s.build === 'chubby' ? 'chubby' : 'short'];
  g.stamp(face.rows, hx + face.dx, hy, 'head', face.dx);
}

/** Oturma, yalanma ve pati atma pozları */
function composeSit(g: Grid, s: Shape, frame: CatFrame, m: Metrics): { hx: number; hy: number } {
  const X = 6, Y = CAT_H - SIT.length;
  // gövdenin yerel satırları ayakta duran gövdeye ölçeklenir, desenler aynı kalır
  SIT.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      if (ch === 'L') g.set(X + c, Y + r, ch, 'leg', c, r - 6);
      else if (ch === 'P') g.set(X + c, Y + r, ch, 'leg', c, 2);
      else g.set(X + c, Y + r, ch, 'body', c, 1 + Math.round((r / (SIT.length - 1)) * (m.h - 3)));
    }
  });
  if (s.hair === 'long') for (let r = 2; r <= 5; r += 2) g.set(X + (r < 3 ? 1 : 0), Y + r, 'B', 'body', 0, r);
  if (s.tail === 'bob') g.stamp(['.OO', 'OTT', '.OO'], X - 2, CAT_H - 4, 'tail');
  else if (s.tail === 'fluffy') g.stamp(LOAF_TAIL_FLUFFY, X - 5, CAT_H - 4, 'tail');
  else if (s.tail !== 'none') g.stamp(LOAF_TAIL, X - 4, CAT_H - 3, 'tail');

  let hx = X + 4, hy = s.hair === 'long' || s.mane ? 5 : 6;
  if (frame === 'groom1' || frame === 'groom2') { hx += 1; hy += frame === 'groom1' ? 2 : 1; }
  drawHead(g, s, hx, hy);
  // yalanırken ağza, oynarken ileri uzanan pati
  if (frame === 'groom1') g.stamp(['.OO.', 'OPPO', 'OLLO', 'OLLO'], hx + 4, hy + 4, 'leg');
  if (frame === 'groom2') g.stamp(['.OO.', 'OPPO', 'OLLO', 'OLLO', 'OLLO', 'OLLO'], hx + 5, hy + 1, 'leg');
  if (frame === 'play') g.stamp(['.OOOO.', 'LLLPPO', 'LLLPPO', 'OOOOO.'], X + 11, 10, 'leg');
  return { hx, hy };
}

function compose(def: CatDef, frame: CatFrame): { g: Grid; m: Metrics; hx: number; hy: number } {
  const s = def.shape ?? {};
  const w = s.size === 'big' ? 14 : 12;
  const h = (s.size === 'big' ? 7 : 6) + (s.build === 'chubby' ? 1 : s.build === 'slim' ? -1 : 0);
  const baseLeg = s.legs === 'short' ? 1 : s.legs === 'long' ? 3 : 2;
  const legLen = s.build === 'slim' ? Math.min(3, baseLeg + 1) : baseLeg;
  const m = { w, h };
  const g = new Grid(CAT_W, CAT_H);
  let hx = 16;
  let hy: number;

  if (['sit', 'blink', 'groom1', 'groom2', 'play'].includes(frame)) ({ hx, hy } = composeSit(g, s, frame, m));
  else {
    const loaf = frame === 'loaf' || frame === 'sleep';
    const stretch = frame === 'stretch';
    const step = WALK[frame];
    // adımın ortasında gövde bir piksel yükselir
    const bob = step?.lift ? 1 : 0;
    const yb = loaf ? CAT_H - 1 : CAT_H - 2 - legLen - bob;
    const yt = yb - h + 1;
    const bx1 = hx + 2;
    const bx0 = bx1 - w + 1;
    const long = s.hair === 'long';
    drawBody(g, bx0, yt, w, h, long, s.hair === 'curly', stretch ? legLen + 1 : 0);

    // kuyruk
    const tail = s.tail ?? 'normal';
    if (tail !== 'none') {
      if (loaf) {
        if (tail === 'bob') g.stamp(['.OO', 'OTT', '.OO'], bx0 - 2, yb - 2, 'tail');
        else if (tail === 'fluffy') g.stamp(LOAF_TAIL_FLUFFY, bx0 - 5, yb - 3, 'tail');
        else g.stamp(LOAF_TAIL, bx0 - 4, yb - 2, 'tail');
      } else {
        const alt = frame === 'idle2' || frame === 'walk2' || frame === 'walk3';
        const t = TAILS[tail === 'bob' ? 'bob' : tail + (alt ? '2' : '')];
        g.stamp(t.rows, bx0 + t.dx, yt + 1 + t.dy, 'tail');
      }
    }

    // bacaklar (uzak bacaklar önce, koyu tonla)
    if (step) {
      const [nb, fb, nf, ff] = step.off;
      const len = (far: boolean) => legLen + (step.lift && step.lift !== (far ? 'far' : 'near') ? bob : 0);
      drawLeg(g, bx0 + fb, yb, len(true), true);
      drawLeg(g, bx1 - 5 + ff, yb, len(true), true);
      drawLeg(g, bx0 + nb, yb, len(false), false);
      drawLeg(g, bx1 - 5 + nf, yb, len(false), false);
    } else if (stretch) {
      drawLeg(g, bx0 + 1, yb, legLen, false);
      g.stamp(['OOOOO.', 'LLLPPO', 'OOOOO.'], bx1 + 1, CAT_H - 3, 'leg');
    } else if (!loaf) {
      drawLeg(g, bx0 + 1, yb, legLen, false);
      drawLeg(g, bx1 - 4, yb, legLen, false);
    }

    // kafa
    hy = yt - 1;
    if (frame === 'eat') { hx += 1; hy += 3; }
    if (stretch) { hx -= 1; hy += legLen + 1; }
    drawHead(g, s, hx, hy);
  }

  const closed = ['eat', 'happy', 'sleep', 'blink', 'groom1', 'groom2', 'stretch'].includes(frame);
  for (const c of g.cells) {
    if (!c || c.part !== 'head') continue;
    if (closed && c.ch === 'E') c.ch = 'H';
    else if (closed && c.ch === 'K') c.ch = 'O';
    if (s.flatFace && c.ch === 'W') c.ch = 'H';
  }
  return { g, m, hx, hy };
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
  // susam: sırtta ve kuyruk ucunda birkaç koyu benek
  if (def.shape?.sesame && ((isBody && ly === 2 && (lx === 3 || lx === 6)) || (isBody && ly === 3 && lx === 5) || (isTail && ly === 1))) out = '#4a3e44';
  if (part === 'legFar') return darken(out, 0.18);
  // ışık yukarıdan: sırt ve alın açık, karnın altı koyu
  if (isBody) return ly <= 1 ? lighten(out, 0.14) : ly >= m.h - 2 ? darken(out, 0.08) : out;
  if (isHead) return ly === 0 ? lighten(out, 0.1) : ly >= 4 ? darken(out, 0.05) : out;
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
    case 'M': {
      const tone = col.mane ?? col.light ?? lighten(col.base, 0.2);
      return (c.lx + c.ly) % 4 === 0 ? darken(tone, 0.12) : tone;
    }
    case 'N':
      return col.nose ?? (luma(col.base) < 70 ? '#5a3a44' : '#ec8c98');
    default:
      return furColor(c, def, m);
  }
}

/** Bir kedinin tüm karelerini tek yatay şeritte çizer; ribbon verilirse kulağına kurdele takar */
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
      for (const [x, y] of [[4, -2], [8, -2], [4, -1], [5, -1], [7, -1], [8, -1], [4, 0], [8, 0]]) sheet.px(ox + x, hy + y, ribbon);
      sheet.px(ox + 6, hy - 1, darken(ribbon, 0.35));
    }
  });
  return sheet;
}
