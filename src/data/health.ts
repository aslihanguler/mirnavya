export type AilmentId = 'nezle' | 'pire' | 'pati';
export type RemedyId = 'surup' | 'damla' | 'bandaj';

/** Hangi hastalığa hangi ilaç iyi gelir */
export const REMEDY_FOR: Record<AilmentId, RemedyId> = { nezle: 'surup', pire: 'damla', pati: 'bandaj' };

export const AILMENT_IDS = Object.keys(REMEDY_FOR) as AilmentId[];

export const REMEDY_ORDER: RemedyId[] = ['surup', 'damla', 'bandaj'];

/** Veterinerin her gün verdiği ilaç ve çantada taşınabilecek en fazla adet */
export const VET_DAILY = 2;
export const MEDKIT_MAX = 5;

/** İlk Yardım Çantası (12. seviye) ile veteriner daha çok verir, çantaya daha çok sığar */
export function medkitLimits(bigKit: boolean): { daily: number; max: number } {
  return bigKit ? { daily: 3, max: 8 } : { daily: VET_DAILY, max: MEDKIT_MAX };
}

/** Hasta kedi iyileşmeden bu güvenin üstüne çıkmaz (yani dost olmaz) */
export const SICK_TRUST_CAP = 70;
export const HEAL_TRUST_BONUS = 25;
/** Tedavi için kediye ne kadar yaklaşmak gerekir (piksel) */
export const HEAL_RANGE = 22;

/** Hastalık şansı: 2. günden itibaren sokak kedileri, 3. günden itibaren bahçedeki dostlar */
export const SICK_CHANCE_WILD = 0.25;
export const SICK_CHANCE_YARD = 0.15;
