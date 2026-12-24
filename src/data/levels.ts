import type { FoodId } from './foods';

export const MAX_LEVEL = 30;

/** Bir sonraki seviyeye geçmek için gereken XP (L → L+1) */
export function xpToNext(level: number): number {
  return 40 + 20 * (level - 1);
}

/** Toplam XP'den seviye ve seviye içindeki ilerleme */
export function levelInfo(totalXp: number): { level: number; into: number; need: number } {
  let level = 1;
  let rest = totalXp;
  while (level < MAX_LEVEL && rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level++;
  }
  return { level, into: rest, need: level >= MAX_LEVEL ? 0 : xpToNext(level) };
}

/** XP ödülleri */
export const XP = {
  feed: 5,
  feedFav: 3,
  seen: 5,
  heal: 15,
  friend: 40,
  bond: 15,
  pet: 3,
};

/** Her sabah kilere gelen mama: seviye arttıkça büyür */
export function dailyRation(level: number): Record<FoodId, number> {
  const l = level - 1;
  return {
    kuru: Math.min(40, 10 + 2 * l),
    yas: 4 + Math.floor(l * 0.75),
    tavuk: 2 + Math.floor(l / 2),
    ton: 1 + Math.floor(l / 3),
  };
}

export type UnlockId = 'canta' | 'pispis' | 'patik' | 'kediotu' | 'bisiklet' | 'ilac' | 'pusula' | 'kedievi'
  | 'duduk' | 'ciftkap' | 'gezgin' | 'motor' | 'fisilti';

/** Adı ve açıklaması: L.unlocks[id] */
export interface UnlockDef {
  id: UnlockId;
  level: number;
}

/** Seviye atladıkça açılan yardımcı eşyalar */
export const UNLOCKS: UnlockDef[] = [
  { id: 'canta', level: 2 },
  { id: 'pispis', level: 3 },
  { id: 'patik', level: 5 },
  { id: 'kediotu', level: 7 },
  { id: 'bisiklet', level: 10 },
  { id: 'ilac', level: 12 },
  { id: 'pusula', level: 15 },
  { id: 'kedievi', level: 20 },
  { id: 'duduk', level: 22 },
  { id: 'ciftkap', level: 24 },
  { id: 'gezgin', level: 26 },
  { id: 'motor', level: 28 },
  { id: 'fisilti', level: 30 },
];

export function hasUnlock(level: number, id: UnlockId): boolean {
  const u = UNLOCKS.find((x) => x.id === id);
  return !!u && level >= u.level;
}

export function unlocksAt(level: number): UnlockDef[] {
  return UNLOCKS.filter((u) => u.level === level);
}
