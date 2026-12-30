import { paintGround } from '../art/ground';
import { drawDecor } from '../art/groundDecor';
import type { PixelCanvas } from '../art/pixel';
import { TILE } from '../art/tiles';
import type { Town } from './town';

/** Zemin parçasının kenarı (piksel): eski ekran kartlarında doku boyutu sınırlı */
const CHUNK = 16 * TILE;

/** Kasabanın süslenmiş zemini; su saydam kalır */
export function groundImage(town: Town): PixelCanvas {
  const pc = paintGround(town.tiles, town.ground);
  drawDecor(pc, town.decor);
  return pc;
}

export interface GroundChunk { x: number; y: number; canvas: HTMLCanvasElement }

/** Sabit zemini büyük parçalara böler: her karede yüzlerce karo yerine birkaç resim çizilir */
export function bakeGround(town: Town): GroundChunk[] {
  const pc = groundImage(town);
  const img = new ImageData(new Uint8ClampedArray(pc.data.buffer as ArrayBuffer), pc.w, pc.h);
  const chunks: GroundChunk[] = [];
  for (let y = 0; y < pc.h; y += CHUNK)
    for (let x = 0; x < pc.w; x += CHUNK) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(CHUNK, pc.w - x);
      canvas.height = Math.min(CHUNK, pc.h - y);
      canvas.getContext('2d')!.putImageData(img, -x, -y);
      chunks.push({ x, y, canvas });
    }
  return chunks;
}
