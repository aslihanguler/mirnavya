export const FONT = '"Pixelify Sans", monospace';

export const MAP_W = 60;
export const MAP_H = 44;

/** Günün dakika cinsinden başlangıç/bitiş saatleri */
export const DAY_START = 7 * 60;
export const DUSK = 19 * 60;
export const DAY_END = 20 * 60;
export const DAY_FORCE_END = 20 * 60 + 45;
/** Gerçek saniye başına oyun dakikası (~6 dakikalık bir gün) */
export const GAME_MIN_PER_SEC = 2.2;

export const SPEED = { sneak: 26, walk: 56 };
/** Bu hızın üstünde hareket eden oyuncu, çekingen kedileri ürkütür */
export const NOISY_SPEED = 36;

export const MAX_BOWLS = 4;

export const C = {
  ink: '#3a2a3a',
  inkSoft: '#6a5a6a',
  cream: '#fff8ec',
  pink: '#e8506a',
  gold: '#e0a030',
  green: '#5a9c48',
};

/** Ekran boyutuna göre tam sayı piksel ölçeği */
export function calcZoom(w: number, h: number): number {
  return Math.max(2, Math.floor(Math.min(w, h) / 170));
}

export function formatClock(minutes: number): string {
  const m = Math.floor(minutes);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
