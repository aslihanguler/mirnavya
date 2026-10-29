import { hexToRgb } from './color';

/** Bellekte piksel tamponu. Çizimler bitince toCanvas() ile Phaser dokusuna dönüşür. */
export class PixelCanvas {
  readonly data: Uint8ClampedArray;

  constructor(readonly w: number, readonly h: number) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  px(x: number, y: number, color: string | null | undefined, alpha = 255): void {
    if (!color) return;
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const [r, g, b] = hexToRgb(color);
    const i = (y * this.w + x) * 4;
    this.data[i] = r;
    this.data[i + 1] = g;
    this.data[i + 2] = b;
    this.data[i + 3] = alpha;
  }

  alpha(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.data[(y * this.w + x) * 4 + 3];
  }

  clear(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.data[(y * this.w + x) * 4 + 3] = 0;
  }

  rect(x: number, y: number, w: number, h: number, color: string, alpha = 255): void {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.px(xx, yy, color, alpha);
  }

  hline(x0: number, x1: number, y: number, color: string): void {
    for (let x = x0; x <= x1; x++) this.px(x, y, color);
  }

  vline(x: number, y0: number, y1: number, color: string): void {
    for (let y = y0; y <= y1; y++) this.px(x, y, color);
  }

  /** Dolu elips (merkez + yarıçap, yarım piksel hassasiyetinde) */
  ellipse(cx: number, cy: number, rx: number, ry: number, color: string, alpha = 255): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, color, alpha);
      }
    }
  }

  circle(cx: number, cy: number, r: number, color: string): void {
    this.ellipse(cx, cy, r, r, color);
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string): void {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, color);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** Mevcut piksellerin rengini koşula göre değiştirir (gölgelendirme için) */
  recolor(fn: (x: number, y: number) => string | null): void {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.alpha(x, y) !== 255) continue;
        const c = fn(x, y);
        if (c) this.px(x, y, c);
      }
  }

  /** Opak bölgenin etrafına tek piksel kontur çizer */
  outline(color: string, diagonal = false): void {
    const mark: number[] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.alpha(x, y) === 255) continue;
        let n = this.alpha(x - 1, y) === 255 || this.alpha(x + 1, y) === 255 || this.alpha(x, y - 1) === 255 || this.alpha(x, y + 1) === 255;
        if (!n && diagonal)
          n = this.alpha(x - 1, y - 1) === 255 || this.alpha(x + 1, y - 1) === 255 || this.alpha(x - 1, y + 1) === 255 || this.alpha(x + 1, y + 1) === 255;
        if (n) mark.push(x, y);
      }
    for (let i = 0; i < mark.length; i += 2) this.px(mark[i], mark[i + 1], color);
  }

  blit(src: PixelCanvas, dx: number, dy: number, flipX = false): void {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const si = (y * src.w + (flipX ? src.w - 1 - x : x)) * 4;
        const a = src.data[si + 3];
        if (a === 0) continue;
        const tx = dx + x, ty = dy + y;
        if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) continue;
        const di = (ty * this.w + tx) * 4;
        this.data[di] = src.data[si];
        this.data[di + 1] = src.data[si + 1];
        this.data[di + 2] = src.data[si + 2];
        this.data[di + 3] = a;
      }
  }

  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    this.paintTo(c.getContext('2d')!, 0, 0);
    return c;
  }

  paintTo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const img = new ImageData(new Uint8ClampedArray(this.data), this.w, this.h);
    ctx.putImageData(img, x, y);
  }
}

/** ASCII şablonu + renk haritasıyla küçük sprite çizer */
export function stampAscii(pc: PixelCanvas, rows: string[], ox: number, oy: number, palette: Record<string, string>): void {
  for (let r = 0; r < rows.length; r++)
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === '.' || ch === ' ') continue;
      pc.px(ox + c, oy + r, palette[ch]);
    }
}
