export type AilmentId = 'nezle' | 'pire' | 'pati';
export type RemedyId = 'surup' | 'damla' | 'bandaj';

export interface AilmentDef {
  id: AilmentId;
  name: string;
  remedy: RemedyId;
  /** Albümde/ipucunda görünen belirti */
  symptom: string;
  /** İyileşince gösterilen cümle */
  healed: string;
}

export interface RemedyDef {
  id: RemedyId;
  name: string;
}

export const AILMENTS: Record<AilmentId, AilmentDef> = {
  nezle: { id: 'nezle', name: 'Nezle', remedy: 'surup', symptom: 'Hapşırıyor, burnu akıyor.', healed: 'Nezlesi geçti.' },
  pire: { id: 'pire', name: 'Pire', remedy: 'damla', symptom: 'Durmadan kaşınıyor.', healed: 'Pirelerinden kurtuldu.' },
  pati: { id: 'pati', name: 'Yaralı Pati', remedy: 'bandaj', symptom: 'Topallıyor, patisi acıyor.', healed: 'Patisi sarıldı.' },
};

export const AILMENT_IDS = Object.keys(AILMENTS) as AilmentId[];

export const REMEDIES: Record<RemedyId, RemedyDef> = {
  surup: { id: 'surup', name: 'Kedi Şurubu' },
  damla: { id: 'damla', name: 'Pire Damlası' },
  bandaj: { id: 'bandaj', name: 'Bandaj' },
};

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
