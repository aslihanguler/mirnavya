/*
 * Kasaba haritasını (karolar + dekorlar + doğma noktaları) tek bir PNG'ye çizer.
 * Yerleşimi oyunu açmadan kontrol etmek için: npm run map -- <çıktı.png> [x y en boy büyütme]
 * ZEMIN=1 yalnızca zemini, NOKTA=1 doğma noktalarını da çizer.
 */
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { PixelCanvas } from '../src/art/pixel';
import { renderProps } from '../src/art/props';
import { renderQuarterProps } from '../src/art/quarters';
import { renderWater, TILE, waterIndex, WATER_COLS } from '../src/art/tiles';
import { MAP_H, MAP_W } from '../src/config';
import { castShadow, hasShadow } from '../src/art/derive';
import { groundImage } from '../src/world/groundBake';
import { buildTown } from '../src/world/town';

function encodePng(pc: PixelCanvas): Buffer {
  const raw = Buffer.alloc((pc.w * 4 + 1) * pc.h);
  for (let y = 0; y < pc.h; y++) Buffer.from(pc.data.buffer, y * pc.w * 4, pc.w * 4).copy(raw, y * (pc.w * 4 + 1) + 1);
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
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** Saydamlığı hesaba katarak üstüne çizer */
function over(dst: PixelCanvas, src: PixelCanvas, dx: number, dy: number, flip = false): void {
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + (flip ? src.w - 1 - x : x)) * 4;
      const a = src.data[si + 3] / 255;
      if (!a) continue;
      const tx = dx + x, ty = dy + y;
      if (tx < 0 || ty < 0 || tx >= dst.w || ty >= dst.h) continue;
      const di = (ty * dst.w + tx) * 4;
      for (let k = 0; k < 3; k++) dst.data[di + k] = Math.round(dst.data[di + k] * (1 - a) + src.data[si + k] * a);
      dst.data[di + 3] = 255;
    }
}

const town = buildTown();
const water = renderWater();
const props: Record<string, PixelCanvas> = { ...renderProps(), ...renderQuarterProps() };
const map = new PixelCanvas(MAP_W * TILE, MAP_H * TILE);
town.tiles.forEach((row, ty) => row.forEach((t, tx) => {
  const i = waterIndex(t, tx, ty);
  if (i < 0) return;
  const tile = new PixelCanvas(TILE, TILE);
  tile.blit(water, -(i % WATER_COLS) * TILE, -Math.floor(i / WATER_COLS) * TILE);
  map.blit(tile, tx * TILE, ty * TILE);
}));
const t0 = performance.now();
const ground = groundImage(town);
console.log('zemin', Math.round(performance.now() - t0), 'ms');
over(map, ground, 0, 0);
const placed = process.env.ZEMIN ? [] : town.props;
for (const p of placed) if (hasShadow(p.key)) {
  const sh = castShadow(props[p.key]);
  over(map, sh, Math.round(p.x - props[p.key].w / 2), p.y - sh.h);
}
const sorted = [...placed].sort((a, b) => (a.key === 'pond' ? -1 : b.key === 'pond' ? 1 : (a.depth ?? a.y) - (b.depth ?? b.y)));
for (const p of sorted) {
  const img = props[p.key];
  if (!img) {
    console.warn('Eksik doku:', p.key);
    continue;
  }
  over(map, img, Math.round(p.x - img.w / 2), Math.round(p.y - img.h), p.flip);
}
// doğma noktaları: mahalleye göre renkli noktalar
const ZC: Record<string, string> = { turk: '#e8304a', cin: '#f0c020', rus: '#3a6ae8', yard: '#ffffff', park: '#30c060', street: '#a0a0a0', market: '#e070e0', alley: '#804020', harbor: '#20c0e0' };
if (process.env.NOKTA) for (const s of town.spawns) map.rect(s.x - 2, s.y - 2, 5, 5, ZC[s.zone] ?? '#000000');
const out = process.argv[2] ?? 'map.png';
const [cx = 0, cy = 0, cw = map.w, ch = map.h, k = 1] = process.argv.slice(3).map(Number);
const view = new PixelCanvas(cw * k, ch * k);
for (let y = 0; y < view.h; y++)
  for (let x = 0; x < view.w; x++) {
    const i = ((cy + Math.floor(y / k)) * map.w + cx + Math.floor(x / k)) * 4;
    view.data.set(map.data.subarray(i, i + 4), (y * view.w + x) * 4);
  }
writeFileSync(out, encodePng(view));
console.log(`${view.w}x${view.h} → ${out}`);
