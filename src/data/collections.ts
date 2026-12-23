import { CATS, type CatDef } from './cats';

export type SetId = 'yaygin' | 'azgorulen' | 'nadir' | 'efsane' | 'turk' | 'cin' | 'rus' | 'tum';

export interface SetDef {
  id: SetId;
  name: string;
  /** Hangi kediler (albümde görünür) */
  who: string;
  cats: string[];
  reward: string;
  /** Ödülün kalıcı etkisi */
  effect: string;
}

const keys = (f: (c: CatDef) => boolean): string[] => CATS.filter(f).map((c) => c.key);
const QUARTERS = ['turk', 'cin', 'rus'];
const inTown = (c: CatDef): boolean => !c.zones.some((z) => QUARTERS.includes(z));

/** Tamamlanınca kalıcı ödül veren koleksiyonlar */
export const SETS: SetDef[] = [
  { id: 'yaygin', name: 'Sokağın Dostu', who: 'Kasabanın yaygın kedileri', cats: keys((c) => inTown(c) && c.rarity === 1),
    reward: 'Sokak Sofrası', effect: 'Her sabah +2 tavuk ve +1 ton balığı gelir.' },
  { id: 'azgorulen', name: 'Meraklı Kaşif', who: 'Kasabanın az görülen kedileri', cats: keys((c) => inTown(c) && c.rarity === 2),
    reward: 'Büyük Kiler', effect: 'Artan mama ertesi güne birikir.' },
  { id: 'nadir', name: 'Nadir Avcısı', who: 'Kasabanın nadir kedileri', cats: keys((c) => inTown(c) && c.rarity === 3),
    reward: 'Gözlem Defteri', effect: 'Kazandığın XP %25 artar.' },
  { id: 'efsane', name: 'Efsanelerin Dostu', who: 'Çok nadir ve efsanevi kediler', cats: keys((c) => inTown(c) && c.rarity >= 4),
    reward: 'Kedi Hafızası', effect: 'Kediler güveni ertesi gün unutmaz.' },
  { id: 'turk', name: 'Mahallenin Gülü', who: 'Türk Mahallesi', cats: keys((c) => c.zones.includes('turk')),
    reward: 'Nazar Boncuğu', effect: 'Ürküp kaçan kedi güven kaybetmez.' },
  { id: 'cin', name: 'Fener Alayı', who: 'Çin Mahallesi', cats: keys((c) => c.zones.includes('cin')),
    reward: 'Uğur Feneri', effect: 'Nadir kediler daha sık görünür.' },
  { id: 'rus', name: 'Kütük Evlerin Dostu', who: 'Rus Mahallesi', cats: keys((c) => c.zones.includes('rus')),
    reward: 'Sıcak Semaver', effect: 'Günler %20 daha uzun sürer.' },
  { id: 'tum', name: 'Kedi Kasabası', who: 'Albümdeki bütün kediler', cats: CATS.map((c) => c.key),
    reward: 'Altın Pati', effect: 'Kedilerin güveni %50 daha hızlı artar.' },
];

export const SET_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s])) as Record<SetId, SetDef>;
