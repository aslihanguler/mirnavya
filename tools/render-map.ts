/*
 * Kasaba haritasını (karolar + dekorlar + doğma noktaları) tek bir PNG'ye çizer.
 * Yerleşimi oyunu açmadan kontrol etmek için: npm run map -- <çıktı.png>
 */
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { PixelCanvas } from '../src/art/pixel';
import { renderProps } from '../src/art/props';
import { renderQuarterProps } from '../src/art/quarters';
import { renderTileset, TILE } from '../src/art/tiles';
import { MAP_H, MAP_W } from '../src/config';
import { castShadow, hasShadow } from '../src/art/derive';
import { buildGroundOverlay } from '../src/world/groundOverlay';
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
const tiles = renderTileset();
const props: Record<string, PixelCanvas> = { ...renderProps(), ...renderQuarterProps() };
const map = new PixelCanvas(MAP_W * TILE, MAP_H * TILE);
for (let ty = 0; ty < MAP_H; ty++)
  for (let tx = 0; tx < MAP_W; tx++) {
    const t = town.tiles[ty][tx];
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const si = (y * tiles.w + t * TILE + x) * 4, di = ((ty * TILE + y) * map.w + tx * TILE + x) * 4;
        for (let k = 0; k < 4; k++) map.data[di + k] = tiles.data[si + k];
      }
  }
const ground = buildGroundOverlay(town.tiles);
const cols = ground.sheet.w / TILE;
ground.data.forEach((row, ty) => row.forEach((i, tx) => {
  if (i < 0) return;
  const t = new PixelCanvas(TILE, TILE);
  t.blit(ground.sheet, -(i % cols) * TILE, -Math.floor(i / cols) * TILE);
  over(map, t, tx * TILE, ty * TILE);
}));
for (const p of town.props) if (hasShadow(p.key)) {
  const sh = castShadow(props[p.key]);
  over(map, sh, Math.round(p.x - props[p.key].w / 2), p.y - sh.h);
}
const sorted = [...town.props].sort((a, b) => (a.key === 'pond' ? -1 : b.key === 'pond' ? 1 : a.y - b.y));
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
for (const s of town.spawns) map.rect(s.x - 2, s.y - 2, 5, 5, ZC[s.zone] ?? '#000000');
const out = process.argv[2] ?? 'map.png';
writeFileSync(out, encodePng(map));
console.log(`${map.w}x${map.h} → ${out}`);
