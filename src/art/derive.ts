import { PixelCanvas } from './pixel';

// Dekor çizimlerinden türetilen dokular: yere düşen gölge, yanan pencere, sallanan yapraklar

const NO_SHADOW = ['pond', 'boat', 'rock', 'flowerpot', 'fence_h', 'fence_v', 'isik_ipi', 'orman'];
/** Rüzgârda sallanan dekorlar */
export const SWAYING = ['tree0', 'tree1', 'tree2', 'birch', 'bambu'];
export const SWAY_FRAMES = ['s0', 's1', 's2'] as const;

/** Gölge her piksel yüksekliği için bu kadar sağa ve yukarı uzar (ışık sol üstten gelir) */
const LEAN = 0.42;
const RISE = 0.24;

export function hasShadow(key: string): boolean {
  return !NO_SHADOW.includes(key);
}

/** Dekorun yere yatırılmış silueti; sol alt köşesi dekorunkiyle çakışır */
export function castShadow(src: PixelCanvas): PixelCanvas {
  const out = new PixelCanvas(src.w + Math.ceil(src.h * LEAN) + 1, Math.ceil(src.h * RISE) + 2);
  for (let y = 0; y < src.h; y++) {
    const up = src.h - 1 - y;
    for (let x = 0; x < src.w; x++) if (src.alpha(x, y) === 255) out.px(x + up * LEAN, out.h - 1 - up * RISE, '#1c2a3a', 72);
  }
  return out;
}

const GLASS = [[0x8c, 0xcb, 0xe8], [0x7a, 0xb8, 0xd8], [0xd8, 0xf2, 0xfc], [0xf8, 0xe8, 0xc8]];

/** Evin yalnızca camları, içeriden ışık yanıyormuş gibi */
export function litWindows(src: PixelCanvas): PixelCanvas {
  const out = new PixelCanvas(src.w, src.h);
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4;
      const g = GLASS.findIndex(([r, gr, b]) => src.data[i] === r && src.data[i + 1] === gr && src.data[i + 2] === b);
      if (g >= 0) out.px(x, y, g === 2 ? '#fff4c8' : '#ffd070');
    }
  return out;
}

/** Üst yarısı bir piksel sağa ve sola kayan üç kare */
export function swayFrames(src: PixelCanvas): PixelCanvas {
  const fw = src.w + 2;
  const sheet = new PixelCanvas(fw * 3, src.h);
  const pivot = Math.round(src.h * 0.5);
  [0, 1, -1].forEach((dx, f) => {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const i = (y * src.w + x) * 4;
        const a = src.data[i + 3];
        if (!a) continue;
        const j = (y * sheet.w + f * fw + 1 + x + (y < pivot ? dx : 0)) * 4;
        sheet.data.set(src.data.subarray(i, i + 4), j);
      }
  });
  return sheet;
}
