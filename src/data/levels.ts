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

export interface UnlockDef {
  id: UnlockId;
  level: number;
  name: string;
  desc: string;
  /** Eşya listesinde tek satırlık özet */
  short: string;
}

/** Seviye atladıkça açılan yardımcı eşyalar */
export const UNLOCKS: UnlockDef[] = [
  { id: 'canta', level: 2, name: 'Büyük Çanta', desc: 'Aynı anda 6 mama kabı koyabilirsin.', short: 'Aynı anda 6 mama kabı' },
  { id: 'pispis', level: 3, name: 'Pışpış', desc: 'Seslen: yakındaki kediler merakla sana yaklaşır.', short: 'Kedileri yanına çağır' },
  { id: 'patik', level: 5, name: 'Yumuşak Patik', desc: 'Normal yürürken bile kedileri ürkütmezsin.', short: 'Yürürken kedileri ürkütmez' },
  { id: 'kediotu', level: 7, name: 'Kedi Otu', desc: 'Kedi mamayı uzaktan fark eder, güveni daha hızlı artar.', short: 'Mama uzaktan fark edilir' },
  { id: 'bisiklet', level: 10, name: 'Bisiklet', desc: 'Kasabada iki kat hızlı gez. Kedilerin yanında inmeyi unutma!', short: 'İki kat hızlı gezinti' },
  { id: 'ilac', level: 12, name: 'İlk Yardım Çantası', desc: 'Veteriner 3 ilaç verir, çantaya 8 tane sığar.', short: 'Daha çok ilaç' },
  { id: 'pusula', level: 15, name: 'Kedi Pusulası', desc: 'Her sabah nadir kedilerin hangi mahallede olduğunu söyler.', short: 'Nadir kedilerin yerini söyler' },
  { id: 'kedievi', level: 20, name: 'Kedi Evi', desc: 'Bahçende 8 dost kedi birden dolaşabilir.', short: 'Bahçede 8 dost kedi' },
  { id: 'duduk', level: 22, name: 'Kedi Düdüğü', desc: 'Pışpış daha uzaktan duyulur ve iki kat sık kullanılır.', short: 'Pışpış daha güçlü' },
  { id: 'ciftkap', level: 24, name: 'Bereket Kabı', desc: 'Koyduğun her mama kabı iki öğün çıkarır.', short: 'Her kap iki öğün' },
  { id: 'gezgin', level: 26, name: 'Gezici Veteriner', desc: 'İlaçların her sabah kapına gelir.', short: 'İlaçlar kapına gelir' },
  { id: 'motor', level: 28, name: 'Sessiz Teker', desc: 'Bisiklet artık kedileri ürkütmez.', short: 'Bisiklet ürkütmez' },
  { id: 'fisilti', level: 30, name: 'Kedi Fısıldayanı', desc: 'Bütün kediler seni en az 25 güvenle karşılar.', short: 'Kediler güvenle başlar' },
];

export function hasUnlock(level: number, id: UnlockId): boolean {
  const u = UNLOCKS.find((x) => x.id === id);
  return !!u && level >= u.level;
}

export function unlocksAt(level: number): UnlockDef[] {
  return UNLOCKS.filter((u) => u.level === level);
}
