import { GLASS, INK, INK_SOFT, inTri, leaves, PETALS, R, type Ramp, softOutline, stoneColor, type StoneStyle, tone } from './brush';
import { hash2, valueNoise } from './color';
import { PixelCanvas } from './pixel';

// Bütün evlerin ortak parçaları: çatı örtüsü, kulak, göz pencere, kapı, pencere, baca, tente

export interface Roof {
  ramp: Ramp;
  /** Çatının ortası ve gölgelendirmenin esas aldığı yarı genişlik */
  cx: number;
  half: number;
  cover?: 'scale' | 'slate' | 'straw' | 'tube';
  /** Tekir çizgisi gibi bir ton koyu bölgeler */
  mark?: (x: number, y: number) => boolean;
  /** Bu satırdan aşağıda kenarlarda yosun */
  moss?: number;
}

/** Çatı örtüsünün verilen pikseldeki rengi */
export function roofColor(x: number, y: number, r: Roof): string {
  const k = (x + 0.5 - r.cx) / r.half, kind = r.cover ?? 'scale';
  const top = r.ramp.length - 1;
  let i = 2;
  if (r.mark?.(x, y)) i -= 1;
  if (k > 0.55) i -= 1;
  if (kind === 'straw') {
    const s = hash2(x, Math.floor((y + (x % 3) * 2) / 5), 32), row = Math.floor((y + k * k * 4) / 9), ly = Math.floor(y + k * k * 4) - row * 9;
    i += s < 0.3 ? -1 : s > 0.75 ? 1 : 0;
    if (ly === 8) i = Math.min(i, 1) - (s > 0.5 ? 1 : 0);
    if (ly === 0) i += 1;
    return tone(r.ramp, Math.min(top, Math.max(0, i)));
  }
  if (kind === 'tube') {
    // oluklu kiremit: dikey yarım borular
    const lx = (((x - r.cx) % 5) + 5) % 5, ly = (((y + (Math.floor((x - r.cx) / 5) % 2 ? 2 : 0)) % 6) + 6) % 6;
    i += lx === 1 ? 1 : lx === 4 ? -2 : lx === 3 ? -1 : 0;
    if (ly === 5) i -= 1;
    if (hash2(Math.floor((x - r.cx) / 5), Math.floor(y / 6), 36) < 0.16) i -= 1;
    return tone(r.ramp, Math.max(0, Math.min(top, i)));
  }
  const yy = y + k * k * 3 + 40;
  const row = Math.floor(yy / 4), ly = Math.floor(yy) - row * 4;
  const xx = x + (row % 2) * 3 + 60;
  const col = Math.floor(xx / 6), lx = xx - col * 6;
  const h = hash2(col, row, 31);
  i += h < 0.22 ? -1 : h > 0.7 ? 1 : 0;
  if (k < -0.2 && ly === 1 && lx > 0 && lx < 4) i += 1;
  if (kind === 'slate') {
    if (ly === 3 || lx === 5) return tone(r.ramp, Math.min(1, i - 1));
    if (ly === 0) i += 1;
  } else {
    if (ly === 3 && lx >= 1 && lx <= 4) return tone(r.ramp, Math.min(1, i - 1));
    if (ly === 2 && (lx === 0 || lx === 5)) return tone(r.ramp, Math.min(1, i - 1));
    if (ly === 3) i -= 1;
  }
  if (r.moss !== undefined && y > r.moss && Math.abs(k) > 0.55 && valueNoise(x * 0.13, y * 0.2, 12) + (y - r.moss) * 0.012 > 0.68) return tone(R.ivy, 1 + (h > 0.5 ? 1 : 0) + (ly === 0 ? 1 : 0));
  return tone(r.ramp, Math.max(0, i));
}

/** Kediye benzeten iki kulak. `out` ve `inn`: kulağın dış ve iç kenarının merkeze uzaklığı */
export function ears(pc: PixelCanvas, cx: number, top: number, base: number, out: number, inn: number, paint: (x: number, y: number) => string, skin = true): void {
  for (const s of [-1, 1]) {
    const m = (x: number) => cx + s * x, h = base - top;
    const tip = [m(out - 1), top], a = [m(out), base], b = [m(inn), base - h * 0.28];
    const itip = [m(out - 3), top + h * 0.26], ia = [m(out - 2.6), base - h * 0.2], ib = [m(inn + (out - inn) * 0.32), base - h * 0.33];
    for (let y = Math.floor(top); y <= base; y++)
      for (let x = Math.floor(cx - out - 2); x <= cx + out + 2; x++) {
        if (inTri(x, y, tip, a, b)) pc.px(x, y, paint(x, y));
        if (skin && inTri(x, y, itip, ia, ib)) pc.px(x, y, x * s < (ib[0] * 0.4 + ia[0] * 0.6) * s ? '#c9707a' : '#f4b0a8');
      }
  }
}

/** Merkezden iki yana açılan yarı genişlikle çatı gövdesi; saçağın altına koyu şerit çeker */
export function roofBody(pc: PixelCanvas, r: Roof, y0: number, y1: number, half: (y: number) => number, crown = 2): void {
  for (let y = y0; y <= y1; y++)
    for (let x = 0; x < pc.w; x++) {
      const d = Math.abs(x + 0.5 - r.cx), h0 = half(y0);
      const lift = crown * (1 - Math.min(1, (d / Math.max(1, h0 * 0.9)) ** 2));
      if (y >= y0 + crown - lift && d <= half(y)) pc.px(x, y, roofColor(x, y, r));
    }
  const h = half(y1);
  for (let x = Math.ceil(r.cx - h); x < r.cx + h; x++) {
    if (pc.alpha(x, y1) !== 255) continue;
    pc.px(x, y1 + 1, r.ramp[0]);
    if (x % 6 !== 0) pc.px(x, y1 + 2, R.wood[0]);
  }
}

/** Dikey gözbebekli yuvarlak pencere: evin gözü */
export function eyeWindow(pc: PixelCanvas, cx: number, cy: number, r: number, shade: string, frame: Ramp = R.wood): void {
  const x0 = Math.floor(cx), n = Math.ceil(r);
  pc.circle(cx, cy + 1.5, r + 2.7, shade);
  pc.circle(cx, cy, r + 2.2, frame[1]);
  pc.circle(cx, cy, r + 1.2, frame[frame.length - 1]);
  pc.circle(cx, cy, r, GLASS.mid);
  for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (Math.hypot(x, y) < r - 0.4 && y - x < -r * 0.8) pc.px(x0 + x, cy + y, GLASS.dark);
  pc.rect(x0 - Math.round(r * 0.55), cy - Math.round(r * 0.55), 2, 2, GLASS.light);
  pc.px(x0 + 2, cy + 2, GLASS.light);
  pc.vline(x0, Math.ceil(cy - r), Math.floor(cy + r) - 1, frame[1]);
}

/** Uyuyan göz: kapalı kepenk ve altında kirpik çizgisi */
export function sleepyEye(pc: PixelCanvas, cx: number, cy: number, r: number, line: string): void {
  for (let i = -r; i <= r; i++) {
    const y = Math.round(cy + Math.sqrt(Math.max(0, 1 - (i / (r + 0.5)) ** 2)) * r * 0.62);
    pc.px(cx + i, y, line);
    pc.px(cx + i, y + 1, line);
  }
  for (const i of [-r, 0, r]) pc.px(cx + i + (i ? Math.sign(i) : 0), Math.round(cy + (i ? 0 : r * 0.62)) + 2, line);
}

export function nose(pc: PixelCanvas, cx: number, y: number, line: string): void {
  pc.hline(cx - 3, cx + 2, y, '#f7b9b4');
  pc.hline(cx - 2, cx + 1, y + 1, '#e58a92');
  pc.hline(cx - 1, cx, y + 2, '#e58a92');
  pc.vline(cx - 1, y + 3, y + 4, line);
  pc.vline(cx, y + 3, y + 4, line);
}

/** Sıva duvar: taş kaide, dökülen sıvanın altından tuğla, saçak gölgesi */
export function plasterWall(pc: PixelCanvas, x0: number, x1: number, y0: number, y1: number, o: { ramp?: Ramp; plinth?: number; chips?: readonly (readonly [number, number, number])[]; eave?: number; seed?: number } = {}): void {
  const ramp = o.ramp ?? R.plaster, plinth = o.plinth ?? 7, seed = o.seed ?? 50;
  const st: StoneStyle = { cw: 7, ch: 4, seed: 40, ramp: R.stone, joint: '#5b5264' };
  for (let y = y0; y < y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (y >= y1 - plinth + (hash2(x >> 2, 1, 6) > 0.5 ? 1 : 0)) { pc.px(x, y, stoneColor(x, y, st)); continue; }
      const n = valueNoise(x * 0.16, y * 0.2, seed);
      let c = tone(ramp, n > 0.78 ? 1 : n < 0.3 ? 3 : 2);
      const chip = o.chips?.some(([cx, cy, r]) => Math.hypot((x - cx) / r, ((y - cy) / r) * 1.25) + n * 0.5 < 1.1);
      if (chip) c = y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? ramp[0] : hash2(x >> 2, y >> 1, 3) > 0.5 ? '#cd7a58' : '#b9624a';
      if (o.eave !== undefined && y < o.eave + 5) c = y < o.eave + 3 ? '#8f6b74' : ramp[0];
      else if (x > x1 - 4 && !chip) c = ramp[1];
      pc.px(x, y, c);
    }
}

/** Yatay bindirme tahta duvar */
export function plankWall(pc: PixelCanvas, inside: (x: number, y: number) => boolean, ramp: Ramp, step = 4): void {
  for (let y = 0; y < pc.h; y++)
    for (let x = 0; x < pc.w; x++) {
      if (!inside(x, y)) continue;
      const row = Math.floor(y / step), ly = y - row * step;
      const seam = (x + Math.floor(hash2(row, 3, 48) * 19)) % 19 === 0;
      pc.px(x, y, tone(ramp, ly === step - 1 ? 0 : (hash2(row, Math.floor((x + hash2(row, 3, 48) * 19) / 19), 49) < 0.25 ? 1 : 2) + (ly === 0 ? 1 : 0) - (seam ? 1 : 0)));
    }
}

export function beam(pc: PixelCanvas, x: number, y: number, w: number, h: number, ramp: Ramp = R.wood): void {
  pc.rect(x, y, w, h, ramp[2]);
  if (h > w) { pc.vline(x, y, y + h - 1, ramp[3]); pc.vline(x + w - 1, y, y + h - 1, ramp[1]); }
  else { pc.hline(x, x + w - 1, y, ramp[3]); pc.hline(x, x + w - 1, y + h - 1, ramp[1]); }
}

export function glass(pc: PixelCanvas, x: number, y: number, w: number, h: number): void {
  pc.rect(x, y, w, h, GLASS.mid);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j) % 9 < 2 && j < h - 2) pc.px(x + i, y + j, GLASS.light);
  pc.hline(x, x + w - 1, y, GLASS.dark);
}

export function flowerBox(pc: PixelCanvas, x: number, y: number, w: number, seed: number): void {
  beam(pc, x, y, w, 4);
  pc.hline(x, x + w - 1, y + 3, R.wood[1]);
  for (let i = -1; i <= w; i++) {
    const h = hash2(i, seed, 8);
    pc.px(x + i, y - 1, R.ivy[1 + Math.floor(h * 3)]);
    if (h > 0.35) pc.px(x + i, y - 2, R.ivy[2]);
    if (h > 0.72) pc.px(x + i, y + 1, R.ivy[2]);
    if (h > 0.8) pc.px(x + i, y + 2, R.ivy[1]);
    if (i % 2 === 0) { const c = PETALS[Math.floor(hash2(i, seed, 9) * 5)]; pc.px(x + i, y - 2 - (h > 0.5 ? 1 : 0), c); pc.px(x + i + 1, y - 2, c); }
  }
}

export interface WindowStyle { shutter?: Ramp; box?: number; curtain?: boolean; cat?: string; frame?: string; border?: string; bars?: boolean }

/** Pencere: x, y camın çerçevesinin sol üstü */
export function windowAt(pc: PixelCanvas, x: number, y: number, w: number, h: number, o: WindowStyle = {}): void {
  const frame = o.frame ?? '#fff3dc';
  if (o.shutter) for (const sx of [x - 5, x + w + 1]) {
    pc.rect(sx, y, 4, h, o.shutter[2]); pc.vline(sx + 3, y, y + h - 1, o.shutter[1]); pc.vline(sx, y, y + h - 1, o.shutter[3] ?? o.shutter[2]);
    for (let j = y + 2; j < y + h - 1; j += 2) pc.hline(sx + 1, sx + 2, j, o.shutter[1]);
  }
  pc.rect(x - 1, y - 1, w + 2, h + 2, o.border ?? R.wood[1]);
  pc.rect(x, y, w, h, frame);
  glass(pc, x + 1, y + 1, w - 2, h - 2);
  if (o.curtain !== false) for (let j = 0; j < Math.min(6, h - 4); j++) {
    const len = Math.max(0, Math.round((w - 5) / 2) - j), c = j % 2 ? '#f7dcd2' : '#ffeee2';
    pc.hline(x + 1, x + 1 + len, y + 1 + j, c); pc.hline(x + w - 2 - len, x + w - 2, y + 1 + j, c);
  }
  if (o.cat) windowCat(pc, x + 2, y + h - 1, o.cat);
  const mx = x + (w >> 1);
  if (o.bars !== false) { pc.vline(mx, y + 1, y + h - 2, frame); pc.hline(x + 1, x + w - 2, y + (h >> 1), frame); }
  if (o.box !== undefined) flowerBox(pc, x - 1, y + h + 1, w + 2, o.box);
}

/** Camın arkasından bakan kedi silueti (sol alt köşe) */
export function windowCat(pc: PixelCanvas, x: number, y: number, c: string): void {
  pc.px(x, y - 6, c); pc.px(x + 3, y - 6, c);
  pc.hline(x, x + 3, y - 5, c);
  for (let j = 4; j >= 1; j--) pc.hline(x - 1, x + 4 + (j === 1 ? 1 : 0), y - j, c);
  pc.px(x, y - 4, '#ffd25e'); pc.px(x + 3, y - 4, '#ffd25e');
}

export type DoorSign = 'heart' | 'fish' | 'cross' | 'round' | 'none';

/** Taş kemerli kapı, altında kedi geçidi. `base`: eşiğin üstü */
export function arcDoor(pc: PixelCanvas, cx: number, base: number, o: { w?: number; h?: number; ramp?: Ramp; sign?: DoorSign; stone?: boolean; lamp?: 1 | -1; flap?: boolean } = {}): void {
  const hw = (o.w ?? 16) / 2, h = o.h ?? 28, ramp = o.ramp ?? R.teal, spring = base - h + hw;
  for (let y = base - h - 2; y < base; y++)
    for (let x = Math.floor(cx - hw - 2); x < cx + hw + 2; x++) {
      const dy = Math.min(0, y + 0.5 - spring), d = Math.hypot(x + 0.5 - cx, dy);
      if (d > hw + 2) continue;
      if (d > hw) {
        if (o.stone === false) pc.px(x, y, R.wood[x < cx ? 3 : 1]);
        else pc.px(x, y, y % 4 === 0 ? R.stone[1] : (Math.floor(y / 4) + (x < cx ? 0 : 1)) % 2 ? R.stone[3] : R.stone[2]);
        continue;
      }
      const p = (((x - Math.floor(cx - hw)) % 4) + 4) % 4;
      pc.px(x, y, d > hw - 1.1 && y < spring + 2 ? ramp[0] : p === 0 ? ramp[0] : p === 1 ? ramp[2] : ramp[1]);
    }
  const sy = base - h + 5, x0 = Math.round(cx);
  if (o.sign === 'cross') { pc.rect(x0 - 1, sy, 2, 6, '#ffffff'); pc.rect(x0 - 3, sy + 2, 6, 2, '#ffffff'); }
  else if (o.sign === 'fish') { pc.hline(x0 - 3, x0 + 1, sy + 1, GLASS.mid); pc.hline(x0 - 4, x0 + 2, sy + 2, GLASS.mid); pc.hline(x0 - 3, x0 + 1, sy + 3, GLASS.mid); for (const j of [0, 1, 3, 4]) pc.px(x0 + 3, sy + j, GLASS.mid); }
  else if (o.sign === 'round') { pc.circle(x0, sy + 3, 3.4, ramp[0]); pc.circle(x0, sy + 3, 2.5, GLASS.mid); pc.px(x0 - 1, sy + 2, GLASS.light); }
  else if (o.sign !== 'none') {
    for (const [dy, a, b] of [[0, -2, -2], [0, 1, 1], [1, -3, 2], [2, -2, 1], [3, -1, 0]]) pc.hline(x0 + a, x0 + b, sy + dy, GLASS.mid);
    pc.px(x0 - 2, sy + 1, GLASS.light);
  }
  for (const y of [base - 17, base - 8]) pc.hline(Math.floor(cx - hw), Math.floor(cx - hw) + 4, y, '#3a3248');
  pc.px(Math.floor(cx + hw) - 3, base - 15, '#ffd25e'); pc.px(Math.floor(cx + hw) - 3, base - 14, '#c98a34');
  if (o.flap !== false) {
    pc.rect(x0 - 4, base - 11, 8, 11, R.wood[0]); pc.rect(x0 - 3, base - 10, 6, 10, R.wood[3]); pc.hline(x0 - 3, x0 + 2, base - 10, R.wood[1]);
    pc.rect(x0 - 1, base - 5, 2, 2, INK);
    for (const x of [-2, -1, 0, 1]) pc.px(x0 + x, base - (x === -2 || x === 1 ? 6 : 7), INK);
  }
  doorstep(pc, cx, base, hw + 3);
  if (o.lamp) wallLamp(pc, x0 + o.lamp * (hw + 4) - (o.lamp < 0 ? 1 : 0), base - h + 5);
}

export function doorstep(pc: PixelCanvas, cx: number, y: number, hw: number): void {
  const a = Math.round(cx - hw), b = Math.round(cx + hw) - 1;
  pc.rect(a, y, b - a + 1, 3, R.stone[3]);
  pc.hline(a, b, y, R.stone[4]); pc.hline(a - 1, b + 1, y + 2, R.stone[2]); pc.hline(a - 1, b + 1, y + 3, R.stone[1]);
}

export function wallLamp(pc: PixelCanvas, x: number, y: number): void {
  pc.hline(x - 1, x + 1, y, INK); pc.rect(x - 1, y + 1, 3, 4, '#ffd98a'); pc.px(x, y + 2, '#fff6d6'); pc.hline(x - 1, x + 1, y + 5, INK);
}

/** Tepesinde toprak künk olan taş ya da tuğla baca */
export function chimney(pc: PixelCanvas, cx: number, top: number, bottom: number, hw: number, o: { brick?: boolean; foot?: number } = {}): void {
  const st: StoneStyle = o.brick ? { cw: 5, ch: 3, seed: 23, ramp: ['#7c3a3c', '#9c4e44', '#b9654f', '#d0805f', '#e39c78'], joint: '#7a4848', loose: 0.2 } : { cw: 6, ch: 4, seed: 21, ramp: R.stone, joint: '#5b5264' };
  const dark = (c: string) => st.ramp[Math.max(0, st.ramp.indexOf(c) - 1)] ?? c;
  for (let y = top + 7; y < bottom; y++) {
    const w = hw + (o.foot && y > o.foot - 6 ? Math.min(3, Math.floor((y - o.foot + 6) / 2)) : 0);
    for (let x = cx - w; x < cx + w; x++) { const c = stoneColor(x, y, st); pc.px(x, y, x > cx + w - 3 ? dark(c) : c); }
  }
  pc.rect(cx - hw - 2, top + 5, hw * 2 + 4, 3, st.ramp[3]); pc.hline(cx - hw - 2, cx + hw + 1, top + 7, st.ramp[1]);
  pc.rect(cx - 3, top, 6, 5, R.tile[2]); pc.vline(cx - 3, top, top + 4, R.tile[3]); pc.vline(cx + 2, top, top + 4, R.tile[1]); pc.hline(cx - 4, cx + 3, top, R.tile[3]);
}

/** Dalgalı kenarlı çizgili tente */
export function awning(pc: PixelCanvas, x0: number, x1: number, y: number, h: number, a: Ramp, b: Ramp = ['#c9b49a', '#efe0c4', '#fff6e2'], stripe = 6): void {
  for (let x = x0; x <= x1; x++) {
    const n = Math.floor((x - x0) / stripe), lx = (x - x0) % stripe, c = n % 2 ? b : a, hi = c.length - 1;
    const drop = lx === 0 || lx === stripe - 1 ? 0 : 2;
    for (let j = 0; j < h + drop; j++) pc.px(x, y + j, j === 0 ? c[hi] : j >= h - 1 ? c[0] : lx === stripe - 1 ? c[Math.max(0, hi - 2)] : c[Math.max(0, hi - 1)]);
  }
  for (let x = x0 + 1; x <= x1 - 1; x++) for (let j = 0; j < 2; j++) if (pc.alpha(x, y + h + 2 + j) === 255) pc.px(x, y + h + 2 + j, INK_SOFT);
}

export function ivyOn(pc: PixelCanvas, blobs: readonly (readonly number[])[], seed: number, bloom = '#fff3e0'): void {
  leaves(pc, blobs, R.ivy, seed);
  blobs.forEach(([cx, cy, rx, ry], b) => {
    for (let i = 0; i < 2; i++) {
      const x = Math.round(cx + (hash2(i, b, 70 + seed) - 0.5) * rx * 1.4), y = Math.round(cy + (hash2(i, b, 71 + seed) - 0.5) * ry * 1.4);
      if (pc.alpha(x, y) === 255) { pc.px(x, y, bloom); pc.px(x + 1, y, '#f7b9d0'); }
    }
  });
}

/** Ayrı tuvale çizilen çatıyı kendi konturuyla evin üstüne oturtur */
export function layer(pc: PixelCanvas, outline: string, soft: string, draw: (l: PixelCanvas) => void): void {
  const l = new PixelCanvas(pc.w, pc.h);
  draw(l);
  softOutline(l, outline, soft);
  pc.blit(l, 0, 0);
}
