/*
 * Android uygulama ikonlarını ve açılış ekranını oyunun kendi kedi sprite'ından üretir.
 * Çalıştırma: npm run icons   (android/ klasörü oluşturulduktan sonra)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { CAT_FRAMES, CAT_H, CAT_W, renderCatSheet } from '../src/art/catSprite';
import { PixelCanvas, stampAscii } from '../src/art/pixel';
import { CAT_BY_KEY } from '../src/data/cats';

const RES = join(process.cwd(), 'android', 'app', 'src', 'main', 'res');
const BG = '#8cc66c';
const BG_DARK = '#7ab35a';
const SPLASH_BG = '#2a1f2e';
const HEART = ['.OO.OO.', 'OppOrrO', 'OprrrrO', 'OrrrrrO', '.OrrrO.', '..OrO..', '...O...'];
const HEART_PAL = { O: '#3a2a3a', r: '#e8506a', p: '#ffb0c0' };

function encodePng(pc: PixelCanvas): Buffer {
  const raw = Buffer.alloc((pc.w * 4 + 1) * pc.h);
  for (let y = 0; y < pc.h; y++) {
    raw[y * (pc.w * 4 + 1)] = 0;
    Buffer.from(pc.data.buffer, y * pc.w * 4, pc.w * 4).copy(raw, y * (pc.w * 4 + 1) + 1);
  }
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(pc.w, 0);
  ihdr.writeUInt32BE(pc.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function pngSize(file: string): { w: number; h: number } {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

const sheet = renderCatSheet(CAT_BY_KEY.tekir);
function catFrame(name: (typeof CAT_FRAMES)[number]): PixelCanvas {
  const i = CAT_FRAMES.indexOf(name);
  const pc = new PixelCanvas(CAT_W, CAT_H);
  for (let y = 0; y < CAT_H; y++)
    for (let x = 0; x < CAT_W; x++) {
      const si = (y * sheet.w + i * CAT_W + x) * 4;
      const di = (y * CAT_W + x) * 4;
      for (let k = 0; k < 4; k++) pc.data[di + k] = sheet.data[si + k];
    }
  return pc;
}

/** Kedi + kalp, boş kenarları kırpılmış hâlde */
const MASCOT = (() => {
  const full = new PixelCanvas(CAT_W + 4, CAT_H + 6);
  full.ellipse(13, CAT_H + 4, 9, 1.6, '#1a1020', 60);
  full.blit(catFrame('idle'), 0, 5);
  stampAscii(full, HEART, 19, 2, HEART_PAL);
  let x0 = full.w, y0 = full.h, x1 = 0, y1 = 0;
  for (let y = 0; y < full.h; y++)
    for (let x = 0; x < full.w; x++)
      if (full.alpha(x, y)) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
  const out = new PixelCanvas(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < out.h; y++)
    for (let x = 0; x < out.w; x++) {
      const si = ((y + y0) * full.w + x + x0) * 4, di = (y * out.w + x) * 4;
      for (let k = 0; k < 4; k++) out.data[di + k] = full.data[si + k];
    }
  return out;
})();

/** Maskotu tam sayı ölçekle hedef tuvale ortalayarak çizer */
function drawMascot(dst: PixelCanvas, scale: number, cy: number): void {
  const art = MASCOT;
  const ox = Math.round((dst.w - art.w * scale) / 2);
  const oy = Math.round(cy - (art.h * scale) / 2);
  for (let y = 0; y < art.h; y++)
    for (let x = 0; x < art.w; x++) {
      const i = (y * art.w + x) * 4;
      const a = art.data[i + 3];
      if (!a) continue;
      for (let yy = 0; yy < scale; yy++)
        for (let xx = 0; xx < scale; xx++) {
          const tx = ox + x * scale + xx, ty = oy + y * scale + yy;
          if (tx < 0 || ty < 0 || tx >= dst.w || ty >= dst.h) continue;
          const di = (ty * dst.w + tx) * 4;
          const t = a / 255;
          for (let k = 0; k < 3; k++) dst.data[di + k] = Math.round(dst.data[di + k] * (1 - t) + art.data[i + k] * t);
          dst.data[di + 3] = Math.max(dst.data[di + 3], a);
        }
    }
}

function background(pc: PixelCanvas, shape: 'square' | 'round'): void {
  const s = pc.w;
  const r = shape === 'round' ? s / 2 : s * 0.18;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const cx = Math.min(Math.max(x + 0.5, r), s - r), cy = Math.min(Math.max(y + 0.5, r), s - r);
      if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue;
      pc.px(x, y, (x * 7 + y * 13) % 23 === 0 ? BG_DARK : BG);
    }
}

if (!existsSync(RES)) {
  console.error('android/ klasörü yok. Önce: npx cap add android');
  process.exit(1);
}

const LEGACY: Record<string, number> = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [d, s] of Object.entries(LEGACY)) {
  const k = Math.max(1, Math.floor((s * 0.74) / MASCOT.w));
  for (const shape of ['square', 'round'] as const) {
    const pc = new PixelCanvas(s, s);
    background(pc, shape);
    drawMascot(pc, k, s * 0.52);
    writeFileSync(join(RES, `mipmap-${d}`, shape === 'round' ? 'ic_launcher_round.png' : 'ic_launcher.png'), encodePng(pc));
  }
  // uyarlanabilir ikon ön planı: 108dp tuval, içerik ortadaki 72dp'lik güvenli alanda
  const fs = Math.round((s * 108) / 48);
  const fk = Math.max(1, Math.floor((fs * 0.6) / MASCOT.w));
  const fg = new PixelCanvas(fs, fs);
  drawMascot(fg, fk, fs * 0.52);
  writeFileSync(join(RES, `mipmap-${d}`, 'ic_launcher_foreground.png'), encodePng(fg));
}
writeFileSync(
  join(RES, 'values', 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG.toUpperCase()}</color>\n</resources>\n`,
);

// açılış ekranları: mevcut dosyaların boyutunu koruyarak yeniden çiz
const splashDirs = readdirSync(RES).filter((d) => d.startsWith('drawable') && existsSync(join(RES, d, 'splash.png')));
for (const d of splashDirs) {
  const file = join(RES, d, 'splash.png');
  const { w, h } = pngSize(file);
  const pc = new PixelCanvas(w, h);
  pc.rect(0, 0, w, h, SPLASH_BG);
  const k = Math.max(2, Math.floor((Math.min(w, h) * 0.42) / MASCOT.w));
  drawMascot(pc, k, h / 2);
  writeFileSync(file, encodePng(pc));
}
console.log(`İkonlar (${Object.keys(LEGACY).length} yoğunluk) ve ${splashDirs.length} açılış ekranı yazıldı.`);
